// Local preview of README.md at GitHub's width, light and dark side by side or one at a time.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const port = Number(process.env.PORT ?? 4173);

async function page(only) {
  const readme = await readFile(new URL('README.md', root), 'utf8');
  const column = (mode) => {
    const body = readme.replace(
      /<picture><source[^>]*><img src="([^"]+)-light\.svg[^"]*"([^>]*)><\/picture>/g,
      (_, path, rest) => `<img src="/${path}-${mode}.svg"${rest}>`,
    );
    return `<section class="${mode}"><article>${body}</article></section>`;
  };
  const modes = only ? [only] : ['light', 'dark'];
  return `<!doctype html><meta charset="utf-8"><title>Profile README preview</title>
<style>
body{margin:0;display:flex;flex-wrap:wrap;font:14px system-ui;background:#888}
nav{width:100%;padding:8px 16px;background:#222}nav a{color:#fff;margin-right:16px}
section{flex:1 0 894px;padding:24px 0}section.light{background:#fff}section.dark{background:#0d1117}
article{width:846px;margin:0 auto}article p{margin:0 0 16px}article img{max-width:100%;height:auto;vertical-align:top}
</style>
<nav><a href="/">both</a><a href="/?theme=light">light</a><a href="/?theme=dark">dark</a></nav>
${modes.map(column).join('')}`;
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/') {
      const theme = url.searchParams.get('theme');
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end(await page(['light', 'dark'].includes(theme) ? theme : null));
    }
    if (!/^\/profile\/cards\/[\w-]+\.svg$/.test(url.pathname)) throw new Error('not found');
    const svg = await readFile(fileURLToPath(new URL(`.${url.pathname}`, root)));
    res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' });
    res.end(svg);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}`));
