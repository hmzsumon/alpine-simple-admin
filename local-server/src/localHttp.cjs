/* ────────── loopback readiness uses direct HTTP, independent of Windows proxy settings ────────── */
const http=require('node:http');
function localResponse(address,{headers={},timeout=2000,maxBytes=1024*1024}={}){
 const url=new URL(address);if(url.protocol!=='http:'||url.hostname!=='127.0.0.1'||url.username||url.password)throw Error('Only the local server can be checked.');
 return new Promise((resolve,reject)=>{
  let settled=false,request;const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(deadline);error?reject(error):resolve(value);};
  // An idle timeout alone never finishes when a stalled response keeps trickling.
  // Bound the complete probe so readiness, status and watchdog retries can recover.
  const deadline=setTimeout(()=>{const error=Error('Local server check timed out.');finish(error);request?.destroy(error);},timeout);deadline.unref();
  try{request=http.get(url,{headers:{...headers,Connection:'close'},agent:false},response=>{let size=0;const chunks=[];response.on('data',chunk=>{size+=chunk.length;if(size>maxBytes){const error=Error('Local response is too large.');finish(error);response.destroy(error);return;}chunks.push(chunk);});response.once('aborted',()=>finish(Error('Local server check was interrupted.')));response.once('error',error=>finish(error));response.once('end',()=>{const body=Buffer.concat(chunks).toString();finish(null,{ok:response.statusCode>=200&&response.statusCode<300,status:response.statusCode,body,json(){return JSON.parse(body);}});});});}catch(error){finish(error);return;}
  request.setTimeout(timeout,()=>{const error=Error('Local server is still starting.');finish(error);request.destroy(error);});request.once('error',error=>finish(error));
 });
}
module.exports={localResponse};
