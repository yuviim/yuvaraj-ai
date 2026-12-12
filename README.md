# yuvarajai.com

The source for my personal site: a portfolio, project write-ups and a content hub that pulls my YouTube videos, Medium articles and LinkedIn posts into one searchable library.

Live: https://yuvarajai.com

## What's in it
- Project pages for NexusRetail, NexusIQ, Convoy and my other independent projects
- A content hub that syncs YouTube, Medium and LinkedIn into Postgres and groups it by topic
- Radar, a daily feed of AI and data platform news, refreshed by a scheduled sync job
- An admin content studio behind password authentication

## Stack
Next.js 14 (App Router), TypeScript, Prisma with PostgreSQL, and file storage on Vercel Blob or Amazon S3. Currently deployed on Vercel.

## Run it locally
```bash
npm install
cp .env.example .env   # fill in the values
npx prisma db push
npm run dev
```

Built with Claude Code as a pair programmer.
