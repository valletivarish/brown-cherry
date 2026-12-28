// Reads the public dine-in menu only. A new, anonymous session is used on each refresh.
const categories={
 'Non-Veg Starter':'Non-veg starters','Veg Starter':'Veg starters',
 'Veg Main Course':'Veg mains','Non-Veg Main Course':'Non-veg mains',
 'Veg Currys':'Veg curries','Non-Veg Currys':'Non-veg curries',
 'Ice-Creams':'Ice creams','Special Ice-Creams':'Special ice creams',
 'Milkshakes / Thick Shakes':'Milkshakes & thick shakes',
 'Home Made Sweets':'Homemade sweets','Home Made Sweets [bc]':'Homemade sweets',Add_on:'Extras'
};
function plain(text){
 return text.replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/g,'&').replace(/&#0?39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
}
export function parseMenu(html) {
 const sections=html.split(/<p class="category-main-text">/i).slice(1);
 const items=[];
 let total=0;
 for(const section of sections){
  const heading=plain(section.split('</p>',1)[0]).replace(/\s*\(\d+\)$/,'').trim();
  const category=categories[heading]||heading;
  const entries=section.split(/<p class="item-name">/i).slice(1);
  for(const row of entries){
   total++;
   if(/next-avail-pill|out of stock|sold out/i.test(row)||!/<button[^>]*\bproduct-add\b/i.test(row))continue;
   const name=plain(row.split('</p>',1)[0]).replace(/_/g,' ').replace(/\s+/g,' ');
   const priceMatch=row.match(/<p class="item-price[^"]*">([\s\S]*?)<\/p>/i);
   if(!priceMatch)throw Error('Missing price');
   const prices=plain(priceMatch[1].replace(/<!--[\s\S]*?-->/g,'')).replace(/,/g,'').match(/[\d.]+/g);
   const price=Number(prices?.at(-1));
   if(!name||!category||!Number.isFinite(price)||price<0)throw Error('Invalid menu');
   items.push({name,price,category});
  }
 }
 if(!sections.length||!total||!html.includes('menu-container'))throw Error('Menu not found');
 return items;
}
export async function pull(source,request=fetch){
 if(!source||!source.startsWith('https://dinein.petpooja.com/orders/category/'))throw Error('Menu source required');
 const abort=new AbortController();
 const limit=setTimeout(()=>abort.abort(),18000);
 try{
  const opts={redirect:'error',signal:abort.signal};
  const landing=await request(source,opts);
  if(!landing.ok)throw Error('Menu unavailable');
  const cookie=landing.headers.get('set-cookie')?.match(/(?:^|,\s*)(DINEINCOOKIE=[^;,]+)/i)?.[1];
  if(!cookie||!/Brown\s*cherry/i.test(await landing.text()))throw Error('Source not confirmed');
  const result=await request('https://dinein.petpooja.com/orders/getMenu',{
   ...opts,method:'POST',headers:{Cookie:cookie,Referer:source,'X-Requested-With':'XMLHttpRequest','Content-Type':'application/x-www-form-urlencoded'},
   body:'search=&attributes_filter=&category_id_params=&group_category_id=0&parent_category_id=0'
  });
  if(!result.ok)throw Error('Menu unavailable');
  return {items:parseMenu(await result.text()),checked:new Date().toISOString()};
 }finally{clearTimeout(limit)}
}
