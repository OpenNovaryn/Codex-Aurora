import {test} from 'node:test';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {createAuroraServer} from '../scripts/serve.mjs';
test('serves only approved static assets, bound to loopback', async () => {
  const server=createAuroraServer().listen(0,'127.0.0.1');
  try {
    await once(server,'listening');
    const url='http://127.0.0.1:'+server.address().port;
    const home=await fetch(url); assert.equal(home.status,200);
    assert.match(home.headers.get('content-security-policy'), /script-src 'self'/);
    assert.match(await home.text(), /Codex Aurora/i);
    assert.equal((await fetch(url+'/schema.mjs',{method:'HEAD'})).status,200);
    assert.equal((await fetch(url+'/.git/config')).status,404);
    assert.equal((await fetch(url+'/%2e%2e%2fLICENSE')).status,404);
    assert.equal((await fetch(url,{method:'POST'})).status,405);
    await new Promise((resolve,reject)=>request(url,{headers:{Host:'external.invalid'}}, res => {
      try{ assert.equal(res.statusCode,403); res.resume(); resolve(); } catch(err){ reject(err); }
    }).on('error',reject).end());
  } finally { server.close(); }
});
