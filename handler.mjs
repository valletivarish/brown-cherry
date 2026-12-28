import {pull} from './menu-source.mjs';
// Share concurrent page loads only. A later reload reads a fresh menu.
let pending;
async function serveMenu(env){
 const options={headers:{'Cache-Control':'no-store'}};
 try{
  pending??=pull(env.MENU_SOURCE).finally(()=>{pending=null});
  const {items}=await pending;
  return Response.json({items},options);
 }catch{
  return Response.json({error:'Menu currently unavailable'},{...options,status:503});
 }
}
export default {
 async fetch(req,env){
  if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405});
  const path=new URL(req.url).pathname;
  if(path==='/api/menu')return req.method==='HEAD'?new Response(null):serveMenu(env);
  const asset=assets[path==='/'?'/index.html':path];
  if(!asset||!Array.isArray(asset))return new Response('Not found',{status:404});
  const [mime,encoded]=asset;
  const headers={'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'};
  if(req.method==='HEAD')return new Response(null,{headers});
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  // A single deployment-wide event flag. Never read an override from the visitor.
  const event=env.SITE_EVENT;
  if(mime.startsWith('text/html')&&typeof event==='string'&&/^[a-z-]{1,32}$/.test(event)){
   const html=new TextDecoder().decode(bytes);
   return new Response(html.replace('data-event="off"','data-event="'+event+'"'),{headers});
  }
  return new Response(bytes,{headers});
 }
};
