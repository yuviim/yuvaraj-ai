#!/usr/bin/env node
// Copy every Vercel Blob file referenced by ContentItem (coverImage and body)
// into S3, then rewrite those URLs in the database to point at S3.
//
// Dry run (default) only reads and reports. --apply copies and updates.
// Safe to re-run: files already in S3 are skipped, and URLs that were already
// rewritten no longer match.
//
//   AWS_PROFILE=yuvarajai AWS_REGION=eu-central-1 \
//   S3_BUCKET=<bucket> S3_PUBLIC_BASE_URL=https://<bucket>.s3.eu-central-1.amazonaws.com \
//   DATABASE_URL=<target db> \
//   node scripts/migrate-blob-to-s3.mjs [--apply]
//
// A JSON file mapping old URL -> new URL is written for every run, so a
// rollback is a straight reverse replace.

import { PrismaClient } from "@prisma/client";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { writeFile } from "node:fs/promises";

const APPLY = process.argv.includes("--apply");
const BLOB_URL = /https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[^\s"'()<>\[\]]+/gi;

const bucket = process.env.S3_BUCKET;
const baseUrl = process.env.S3_PUBLIC_BASE_URL?.replace(/\/$/, "");
if (!bucket || !baseUrl || !process.env.DATABASE_URL) {
  console.error("Set S3_BUCKET, S3_PUBLIC_BASE_URL and DATABASE_URL (see header).");
  process.exit(1);
}

const prisma = new PrismaClient();
const s3 = new S3Client({});

// Trailing sentence punctuation is never part of a Blob file name.
const clean = (url) => url.replace(/[.,;:!?]+$/, "");
const pathOf = (url) => new URL(url).pathname.slice(1); // e.g. images/foo-abc.png

async function existsInS3(key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (err) {
    if (err?.name === "NotFound" || err?.$metadata?.httpStatusCode === 404) return false;
    throw err;
  }
}

async function main() {
  console.log(`${APPLY ? "APPLY" : "DRY RUN"} -> s3://${bucket} (${baseUrl})\n`);

  const items = await prisma.contentItem.findMany({
    where: {
      OR: [
        { coverImage: { contains: "blob.vercel-storage.com" } },
        { body: { contains: "blob.vercel-storage.com" } },
      ],
    },
    select: { id: true, slug: true, coverImage: true, body: true },
  });

  const urls = new Set();
  for (const item of items) {
    for (const field of [item.coverImage, item.body]) {
      if (!field) continue;
      for (const match of field.matchAll(BLOB_URL)) urls.add(clean(match[0]));
    }
  }
  console.log(`${items.length} content items reference ${urls.size} Blob files\n`);

  // 1. Copy files. Only URLs that are safely in S3 go into the mapping.
  const mapping = {};
  const failed = [];
  for (const url of urls) {
    const path = pathOf(url);
    const key = decodeURIComponent(path);
    const newUrl = `${baseUrl}/${path}`;

    if (!APPLY) {
      console.log(`would copy  ${url}\n         -> ${newUrl}`);
      mapping[url] = newUrl;
      continue;
    }
    try {
      if (await existsInS3(key)) {
        console.log(`exists      ${key}`);
      } else {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = Buffer.from(await res.arrayBuffer());
        await s3.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: body,
            ContentType: res.headers.get("content-type") || undefined,
            CacheControl: "public, max-age=31536000, immutable",
          })
        );
        console.log(`copied      ${key} (${body.length} bytes)`);
      }
      mapping[url] = newUrl;
    } catch (err) {
      failed.push({ url, error: String(err?.message || err) });
      console.log(`FAILED      ${url}: ${err?.message || err}`);
    }
  }

  // 2. Rewrite URLs in the database.
  let updated = 0;
  for (const item of items) {
    const data = {};
    for (const field of ["coverImage", "body"]) {
      const value = item[field];
      if (!value) continue;
      let next = value;
      for (const [from, to] of Object.entries(mapping)) next = next.split(from).join(to);
      if (next !== value) data[field] = next;
    }
    if (Object.keys(data).length === 0) continue;
    updated++;
    if (APPLY) await prisma.contentItem.update({ where: { id: item.id }, data });
    console.log(`${APPLY ? "updated    " : "would update"} ${item.slug} [${Object.keys(data).join(", ")}]`);
  }

  const outFile = `blob-migration-${APPLY ? "apply" : "dryrun"}-${Date.now()}.json`;
  await writeFile(outFile, JSON.stringify({ bucket, baseUrl, mapping, failed }, null, 2));

  console.log(`\n${Object.keys(mapping).length} files ${APPLY ? "in S3" : "to copy"}, ` +
    `${updated} items ${APPLY ? "updated" : "to update"}, ${failed.length} failed`);
  console.log(`Mapping written to ${outFile}`);
  if (failed.length) process.exitCode = 1;
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
