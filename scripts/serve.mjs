import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const content = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ...['app','engine','schema','codex-adapter','nature-ocean','space','cyberpunk','ambient'].map(x => ['/'+x+'.mjs',[x+'.mjs','text/javascript; charset=utf-8']]),
  ['/logo.svg', ['logo.svg','image/svg+xml']],
]);
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control':'no-store',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
export function createAuroraServer() {
  return createServer(async (req,res) => {
    const end=(status)=>res.writeHead(status,headers).end();
    if (!/^(?:127\.0\.0\.1|localhost)(?::[0-9]{1,5})?$/u.test(req.headers.host??'')) return end(403);
    if (!['GET','HEAD'].includes(req.method)) return end(405);
    const item = content.get(req.url?.split('?')[0]);
    if (!item) return end(404);
    try {
      const body=await readFile(new URL('../web/'+item[0], import.meta.url));
      res.writeHead(200,{...headers,'Content-Type':item[1],'Content-Length':body.length});
      res.end(req.method==='HEAD' ? undefined : body);
    } catch { end(500); }
  });
}
if (process.argv[1] && (await import('node:url')).pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args=process.argv.slice(2);
  const dry=args.length===1 && args[0]==='--dry-run';
  if (dry) {
    await Promise.all([...content.values()].map(([name])=>readFile(new URL('../web/'+name,import.meta.url))));
    console.log('Portable preview is ready; no files were changed and no network listener was started.');
  } else if (args.length) {
    console.error('Usage: node scripts/serve.mjs [--dry-run]');
    process.exitCode=2;
  } else {
    const server=createAuroraServer();
    server.on('error',(error)=>{ console.error('Cannot start loopback preview: '+error.code); process.exitCode=1; });
    server.listen(4173,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+server.address().port+' (Ctrl+C to stop).'));
  }
}
