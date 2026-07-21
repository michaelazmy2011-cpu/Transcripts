# transcript-viewer

Tiny Vercel serverless function that makes Bolt MM's ticket transcripts openable in a browser.

## Why this exists

Ticket transcripts are HTML files uploaded to Vercel Blob storage by the bot
(`utils/ticketClose.js` in `auto-crypto-mm-updated`). Vercel Blob serves
`.html` files with `Content-Disposition: attachment` by default, which
forces a download instead of opening the page. `api/transcript.js` fetches
the raw transcript HTML server-side and re-serves it inline so the
"View Transcript" button actually opens it.

## Deploy

1. Push this repo to GitHub.
2. Import it on [vercel.com](https://vercel.com) → New Project → pick this repo. No environment variables or build config needed — it's zero-config.
3. Note the deployed domain (e.g. `https://transcript-viewer-xxxx.vercel.app`).
4. In `auto-crypto-mm-updated/utils/ticketClose.js`, update the `viewerUrl` line to use that domain:
   ```js
   viewerUrl = `https://YOUR-DOMAIN.vercel.app/api/transcript?url=${encodeURIComponent(transcriptUrl)}`;
   ```

## How it's used

`GET /api/transcript?url=<vercel-blob-url>` — only accepts URLs on
`*.public.blob.vercel-storage.com` (hardcoded allowlist, so this can't be
used as an open proxy for arbitrary URLs).
