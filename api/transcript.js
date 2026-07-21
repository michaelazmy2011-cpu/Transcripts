// Vercel serverless function — no framework needed, Vercel auto-detects
// anything under /api as its own endpoint.
//
// Why this exists: Vercel Blob serves .html files with
// `Content-Disposition: attachment` by design (so their storage domain
// can't be used to host arbitrary live web pages) — that forces a browser
// to download the file instead of opening it. This fetches the transcript
// HTML server-side and re-serves it inline so "View Transcript" actually
// opens in the browser.
module.exports = async (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== 'string') {
    res.status(400).send('Missing url parameter.');
    return;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    res.status(400).send('Invalid url parameter.');
    return;
  }

  // Only ever fetch from Vercel Blob storage — never act as an open proxy
  // for arbitrary URLs, which would be an SSRF hole.
  if (!parsed.hostname.endsWith('.public.blob.vercel-storage.com')) {
    res.status(403).send('URL not allowed.');
    return;
  }

  let upstream;
  try {
    upstream = await fetch(parsed.toString());
  } catch {
    res.status(502).send('Could not reach transcript storage.');
    return;
  }

  if (!upstream.ok) {
    res.status(upstream.status).send('Could not load transcript.');
    return;
  }

  const html = await upstream.text();

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.status(200).send(html);
};
