/// <reference path="./.sst/platform/config.d.ts" />

// AWS deployment for yuvarajai.com: Next.js on Lambda + CloudFront via OpenNext.
//
//   npx sst deploy --stage staging      -> staging (dev Neon branch)
//   npx sst deploy --stage production   -> production (prod Neon branch)
//
// Secrets are per stage and never live in git:
//   npx sst secret set DatabaseUrl "<pooled url>"            --stage staging
//   npx sst secret set DatabaseUrlUnpooled "<direct url>"    --stage staging
//   npx sst secret set AdminPassword "<password>"            --stage staging

export default $config({
  app(input) {
    return {
      name: "yuvarajai",
      home: "aws",
      // Keep production resources if the stack is ever removed; clean up others.
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: input?.stage === "production",
      providers: {
        aws: {
          // Same region as the Neon database, so every query stays in Frankfurt.
          region: "eu-central-1",
          // Local deploys use the SSO profile; CI will use OIDC credentials instead.
          ...(process.env.GITHUB_ACTIONS ? {} : { profile: "yuvarajai" }),
        },
      },
    };
  },

  async run() {
    const databaseUrl = new sst.Secret("DatabaseUrl");
    const databaseUrlUnpooled = new sst.Secret("DatabaseUrlUnpooled");
    const adminPassword = new sst.Secret("AdminPassword");

    // Content Studio uploads. Public read, because article images are public.
    const uploads = new sst.aws.Bucket("Uploads", { access: "public" });

    const site = new sst.aws.Nextjs("Site", {
      link: [uploads], // grants the server function write access to the bucket
      // Loaded at build time too: next build pre-renders pages from the database.
      environment: {
        DATABASE_URL: databaseUrl.value,
        DATABASE_URL_UNPOOLED: databaseUrlUnpooled.value,
        ADMIN_PASSWORD: adminPassword.value,
        S3_BUCKET: uploads.name,
        // Regional address: the global one (<bucket>.s3.amazonaws.com) can answer
        // with a 307 redirect, and this URL is saved into article content.
        S3_PUBLIC_BASE_URL: $interpolate`https://${uploads.nodes.bucket.bucketRegionalDomainName}`,
      },
      server: {
        // x86_64 matches the rhel-openssl-3.0.x Prisma engine in schema.prisma.
        architecture: "x86_64",
        runtime: "nodejs22.x",
        // Installs sharp's Linux binary for Lambda instead of bundling the Mac one.
        install: ["sharp"],
      },
      // One warm instance so the first visitor doesn't wait for a cold start.
      warm: 1,
    });

    // Radar feed sync, daily at 01:30 UTC (same schedule as the old Vercel cron).
    // Prisma's Lambda engine is copied in next to the bundle and pointed to
    // explicitly, because esbuild bundles the client JS but not the .so.node file.
    const prismaEngine = "libquery_engine-rhel-openssl-3.0.x.so.node";
    new sst.aws.Cron("SignalSync", {
      schedule: "cron(30 1 * * ? *)",
      function: {
        handler: "src/cron/signalSync.handler",
        runtime: "nodejs22.x",
        architecture: "x86_64",
        timeout: "2 minutes",
        environment: {
          DATABASE_URL: databaseUrl.value,
          PRISMA_QUERY_ENGINE_LIBRARY: `/var/task/${prismaEngine}`,
        },
        copyFiles: [
          { from: `node_modules/.prisma/client/${prismaEngine}`, to: prismaEngine },
          { from: "prisma/schema.prisma", to: "schema.prisma" },
        ],
      },
    });

    return {
      url: site.url,
      uploadsBucket: uploads.name,
    };
  },
});
