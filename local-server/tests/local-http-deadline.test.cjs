/* Broken loopback replies must never pin the manager's readiness/watchdog gate. */
const test=require('node:test'),assert=require('node:assert/strict'),http=require('node:http');
const {localResponse}=require('../src/localHttp.cjs');
async function serve(handler){const server=http.createServer(handler);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));return server;}
async function close(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
const address=server=>'http://127.0.0.1:'+server.address().port+'/health';

test('an absolute deadline stops a partial reply even while bytes keep arriving',{timeout:3000},async()=>{
 let ticks=0;const server=await serve((_q,r)=>{r.writeHead(200);r.write('{');const timer=setInterval(()=>{ticks++;r.write(' ');},15);r.once('close',()=>clearInterval(timer));});
 try{const started=Date.now();await assert.rejects(localResponse(address(server),{timeout:150}),/timed out|still starting/);assert(ticks>1);assert(Date.now()-started<1000);}finally{await close(server);}
});

test('a server that never sends headers cannot pin subsequent status reads',{timeout:3000},async()=>{
 let silent=true;const server=await serve((_q,r)=>{if(!silent)r.end('{"capture":"ready"}');});
 try{await assert.rejects(localResponse(address(server),{timeout:100}),/timed out|still starting/);silent=false;assert.equal((await localResponse(address(server),{timeout:500})).json().capture,'ready');}finally{await close(server);}
});

test('oversized and interrupted responses reject cleanly; later healthy probes still work',{timeout:3000},async()=>{
 let mode='large';const server=await serve((_q,r)=>{if(mode==='large')r.end('x'.repeat(64));else if(mode==='abort'){r.writeHead(200,{'content-length':'500'});r.write('short');setTimeout(()=>r.destroy(),10);}else r.end('ok');});
 try{await assert.rejects(localResponse(address(server),{maxBytes:16}),/too large/);mode='abort';await assert.rejects(localResponse(address(server)),/interrupted|aborted|reset/i);mode='good';assert.equal((await localResponse(address(server))).body,'ok');}finally{await close(server);}
});
