import {pull} from './menu-source.mjs';
let last,pending,retryAfter=0;
async function serveMenu(env){
 if(!last||Date.now()-Date.parse(last.checked)>60000){
  if(!pending&&Date.now()>retryAfter){
   pending=pull(env.MENU_SOURCE).then(data=>{last=data}).catch(()=>{retryAfter=Date.now()+30000}).finally(()=>{pending=null});
  }
  await pending;
 }
 const options={headers:{'Cache-Control':'no-store'}};
 if(!last)return Response.json({error:'Menu currently unavailable'},{...options,status:503});
 return Response.json({...last,live:Date.now()-Date.parse(last.checked)<90000&&retryAfter<Date.now()},options);
}
export default {
 async fetch(req,env){
  if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405});
  const path=new URL(req.url).pathname;
  if(path==='/api/menu')return serveMenu(env);
  const asset=assets[path==='/'?'/index.html':path];
  if(!asset||!Array.isArray(asset))return new Response('Not found',{status:404});
  const [mime,encoded]=asset;
  const headers={'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'};
  return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),{headers});
 }
};
