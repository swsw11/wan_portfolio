import { createServer } from 'node:http';
import { readFile, stat, watch } from 'node:fs/promises';
import { resolve, extname, join, sep } from 'node:path';
import { build, root } from './build.mjs';

const production = process.argv.includes('--production');
const portIndex = process.argv.indexOf('--port');
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
await build();
const output = join(root, 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let filename = resolve(output, '.' + pathname);
    if (filename !== output && !filename.startsWith(output + sep)) { response.writeHead(403).end(); return; }
    let found;
    try { found = await stat(filename); } catch { found = null; }
    if (found?.isDirectory()) filename = join(filename, 'index.html');
    let data;
    let status = 200;
    try { data = await readFile(filename); } catch { filename = join(output,'404.html'); data = await readFile(filename); status = 404; }
    response.writeHead(status, { 'Content-Type': types[extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch { response.writeHead(400).end('Bad request'); }
});
server.listen(port, '127.0.0.1', () => console.log(`Portfolio: http://localhost:${port} (${production ? 'production preview' : 'development; refresh after edits'})`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
if (!production) {
  let debounce;
  let building = false;
  let queued = false;
  async function rebuild() {
    if (building) { queued = true; return; }
    building = true;
    try { await build(); } catch (error) { console.error(error.message); }
    building = false;
    if (queued) { queued = false; await rebuild(); }
  }
  for (const directory of ['content','src','public']) {
    (async () => {
      try {
        for await (const event of watch(join(root,directory), { recursive: true })) {
          // config/artwork modules are imported at startup; restart for these edits.
          if (event.filename?.endsWith('.mjs')) { console.log('Restart npm run dev to load module changes.'); continue; }
          clearTimeout(debounce);
          debounce = setTimeout(rebuild, 150);
        }
      } catch (error) { console.error(`Watcher: ${error.message}`); }
    })();
  }
}
