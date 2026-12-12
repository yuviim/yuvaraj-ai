// Public file storage behind one function, so the host can change without
// touching the upload route. Backend is chosen by environment:
//
//   S3_BUCKET set             -> Amazon S3 (AWS deployment)
//   BLOB_READ_WRITE_TOKEN set -> Vercel Blob (current production)
//   neither, not on Vercel    -> public/images on local disk (dev)
//
// S3 needs S3_BUCKET and S3_PUBLIC_BASE_URL (the CloudFront or bucket URL that
// serves the files, no trailing slash). AWS credentials and region come from
// the Lambda role and AWS_REGION, as the AWS SDK expects.

import { writeFile, mkdir } from "fs/promises";
import path from "path";

export interface StoredFile {
  url: string;
  key: string;
}

export class StorageNotConfiguredError extends Error {}

export async function putPublicFile(
  key: string,
  body: Buffer,
  contentType: string
): Promise<StoredFile> {
  if (process.env.S3_BUCKET) {
    const baseUrl = process.env.S3_PUBLIC_BASE_URL;
    if (!baseUrl) {
      throw new StorageNotConfiguredError("S3_BUCKET is set but S3_PUBLIC_BASE_URL is not.");
    }
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({});
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
        // Keys carry a timestamp and never change, so caches can keep them forever.
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return { url: baseUrl.replace(/\/$/, "") + "/" + key, key };
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(key, body, { access: "public", contentType });
    return { url: blob.url, key };
  }

  if (process.env.VERCEL) {
    throw new StorageNotConfiguredError(
      "No storage configured. Set S3_BUCKET + S3_PUBLIC_BASE_URL, or connect Vercel Blob so BLOB_READ_WRITE_TOKEN is available."
    );
  }

  // Local dev: write under public/ so next dev serves it at the same path.
  const filePath = path.join(process.cwd(), "public", key);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, body);
  return { url: "/" + key, key };
}
