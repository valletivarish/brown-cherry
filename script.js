const $=s=>document.querySelector(s);
document.querySelectorAll('.swig').forEach(a=>a.href='https://www.swiggy.com/city/manipal/brown-cherry-restaurant-surabhi-pride-vidyaratna-nagar-6th-cross-manipal-rest92120');
document.querySelectorAll('.zom').forEach(a=>a.href='https://www.zomato.com/manipal/brown-cherry-eshwar-nagar/order');
const board=$('#boardItems'),cat=$('#category'),search=$('#query');
let menu=[],items=[],selection='featured',page=0,loading=false,ready=false;
const picks=[
 ['Tiffins',['Podi Dosa','Masala Dosa','Karam Dosa','Pesarattu']],
 ['Non-veg mains',['Chicken Dum Biryani Full','Parota With Chicken Curry','Chicken Dindigul Biryani','White Rice With Chicken Curry']],
 ['Desserts',['Truffle Pastry','Choco Lava','Tiramisu Cake','Gulab Jamun']],
 ['Beverages',['Ginger Tea','Coffee','Fresh Lime Juice','Jaggery Coffee']]
];
const chunk=12;
const simplify=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const element=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
function group(name,rows,shortcut){
 const section=document.createElement('section');
 const title=element('h3',name);
 if(shortcut){
  const link=element('button','See all');
  link.setAttribute('aria-label','See all '+name);
  link.onclick=()=>browse(name);
  title.append(link);
 }
 const list=document.createElement('ul');
 for(const item of rows){
  const row=document.createElement('li');
  const dots=element('span','');dots.className='leader';dots.setAttribute('aria-hidden','true');
  row.append(element('span',item.name),dots,element('b','₹'+item.price.toLocaleString('en-IN')));
  list.append(row);
 }
 section.append(title,list);
 return section;
}
function render(){
 const words=search.value.trim().split(/\s+/).map(simplify).filter(Boolean);
 const featured=selection==='featured'&&!words.length;
 const results=items.filter(i=>(selection==='featured'||!selection||i.category===selection)&&words.every(w=>simplify(i.name+i.category).includes(w)));
 const pages=Math.ceil(results.length/chunk);
 page=Math.max(0,Math.min(page,pages-1));
 const content=document.createDocumentFragment();
 if(featured){
  for(const [category,preferred] of picks){
   const options=items.filter(i=>i.category===category);
   const priority=preferred.map(name=>options.find(i=>i.name===name)).filter(Boolean);
   const rows=[...new Set([...priority,...options])].slice(0,4);
   if(rows.length)content.append(group(category,rows,true));
  }
 }
 const overview=featured&&content.childElementCount>0;
 if(!overview){
  const rows=results.slice(page*chunk,(page+1)*chunk);
  const groups=new Map();
  for(const item of rows){
   if(!groups.has(item.category))groups.set(item.category,[]);
   groups.get(item.category).push(item);
  }
  for(const [category,entries] of groups)content.append(group(category,entries,false));
  if(!rows.length)content.append(element('p',items.length?'No dishes found.':ready?'No dishes available right now.':loading?'Loading menu…':'Menu temporarily unavailable.'));
 }
 board.classList.toggle('single',content.childElementCount===1);
 board.replaceChildren(content);
 $('#showAll').hidden=!overview;
 $('#reset').hidden=!ready||featured;
 $('#pages').hidden=overview||pages<=1;
 $('#page').textContent=(page+1)+' / '+pages;
 $('#older').disabled=page===0;$('#newer').disabled=page+1>=pages;
}
function focusBoard(){
 $('#boardTitle').focus({preventScroll:true});
 $('#menu').scrollIntoView({block:'start'});
}
function browse(category='featured'){
 selection=category;search.value='';page=0;
 closeCategories();updateCategory();render();focusBoard()
}
document.querySelectorAll('[data-browse]').forEach(el=>el.addEventListener('click',e=>{
 e.preventDefault();browse(el.dataset.filter||'featured');
}));
// Keep focus on the combobox while its list is open. Only a confirmed choice
// changes the board, so Escape can always return to the previous category.
const listbox=$('#categories'),picker=$('.chooseSection');
let activeOption=0,prefix='',typeTimer;
function updateCategory(){
 $('#chosen').textContent=selection==='featured'?'House picks':selection||'All dishes';
 for(const opt of listbox.children)opt.setAttribute('aria-selected',String(opt.dataset.value===selection));
}
function closeCategories(){
 listbox.hidden=true;
 cat.setAttribute('aria-expanded','false');
 cat.removeAttribute('aria-activedescendant');
 prefix='';clearTimeout(typeTimer);
}
function pointTo(index){
 const rows=listbox.children;
 activeOption=Math.min(rows.length-1,Math.max(0,index));
 const row=rows[activeOption];if(!row)return;
 for(const opt of rows)opt.classList.toggle('highlight',opt===row);
 cat.setAttribute('aria-activedescendant',row.id);
 const top=row.offsetTop,bottom=top+row.offsetHeight;
 if(top<listbox.scrollTop+7)listbox.scrollTop=top-7;
 else if(bottom>listbox.scrollTop+listbox.clientHeight-7)listbox.scrollTop=bottom-listbox.clientHeight+7;
}
function placeCategories(){
 if(listbox.hidden)return;
 const rect=cat.getBoundingClientRect();
 const above=rect.top-20,below=window.innerHeight-rect.bottom-20;
 const up=below<300&&above>below;
 listbox.classList.toggle('up',up);
 listbox.style.maxHeight=Math.min(365,Math.max(115,up?above:below))+'px';
}
function openCategories(){
 listbox.hidden=false;
 cat.setAttribute('aria-expanded','true');
 placeCategories();
 pointTo([...listbox.children].findIndex(el=>el.dataset.value===selection));
}
function selectRow(opt){
 selection=opt.dataset.value;search.value='';page=0;
 closeCategories();updateCategory();render();cat.focus({preventScroll:true});
}
function buildCategories(names){
 closeCategories();listbox.replaceChildren();
 const groups=[['featured','House picks'],['','All dishes'],...[...names].map(name=>[name,name])];
 groups.forEach(([value,label],i)=>{
  const opt=element('div','');
  opt.id='section-'+i;opt.dataset.value=value;opt.setAttribute('role','option');
  opt.append(element('span',label));
  if(i>0){
   const count=element('small',String(value?items.filter(item=>item.category===value).length:items.length));
   count.setAttribute('aria-hidden','true');opt.append(count);
  }
  opt.onclick=()=>selectRow(opt);
  listbox.append(opt);
 });
 updateCategory()
}
cat.onclick=()=>listbox.hidden?openCategories():closeCategories();
cat.onkeydown=e=>{
 const key=e.key;
 if(key==='Escape'||key==='Tab'){
  if(!listbox.hidden&&key==='Escape')e.preventDefault();
  closeCategories();return;
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const toggle=key==='Enter'||key===' ';
 if(!toggle&&!['ArrowDown','ArrowUp','Home','End'].includes(key)&&key.length!==1)return;
 e.preventDefault();
 const closed=listbox.hidden;
 if(closed)openCategories();
 if(toggle){
  if(!closed)selectRow(listbox.children[activeOption]);
 }else if(key==='ArrowDown'||key==='ArrowUp'){
  if(!closed)pointTo(activeOption+(key==='ArrowDown'?1:-1));
 }else if(key==='Home')pointTo(0);
 else if(key==='End')pointTo(listbox.children.length-1);
 else{
  clearTimeout(typeTimer);
  prefix+=key.toLowerCase();typeTimer=setTimeout(()=>{prefix=''},700);
  const i=[...listbox.children].findIndex(row=>row.firstChild.textContent.toLowerCase().startsWith(prefix));
  if(i>=0)pointTo(i);
 }
};
listbox.onmousedown=e=>e.preventDefault();
document.addEventListener('pointerdown',e=>{if(!listbox.hidden&&!picker.contains(e.target))closeCategories()});
document.addEventListener('focusin',e=>{if(!listbox.hidden&&!picker.contains(e.target))closeCategories()});
window.addEventListener('resize',placeCategories);
search.oninput=()=>{
 if(selection==='featured'){selection='';updateCategory()}
 page=0;render();
};
$('#showAll').onclick=()=>browse('');
$('#reset').onclick=()=>browse();
$('#older').onclick=()=>{page--;render();focusBoard()};
$('#newer').onclick=()=>{page++;render();focusBoard()};
function showMenu(data){
 if(ready&&JSON.stringify(menu)===JSON.stringify(data.items))return;
 menu=data.items;
 items=menu.filter(i=>i.available);
 ready=true;
 $('.boardTools').hidden=!items.length;
 $('#callUs').hidden=$('#retry').hidden=true;
 updateDisplay(menu);
 const names=new Set(items.map(i=>i.category));
 if(selection!=='featured'&&selection&&!names.has(selection))selection='';
 buildCategories(names);render()
}
// A late menu response inserts sections above the map. Keep a requested
// destination in view unless the visitor has already moved on.
function trackDestination(){
 const controller=new AbortController();
 const options={signal:controller.signal,passive:true};
 const destination=hash=>['#visit','#delivery','#day'].includes(hash)?$(hash):null;
 let target=destination(location.hash);
 const cancel=()=>{target=null};
 for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,cancel,options);
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  target=link&&!event.defaultPrevented?destination(link.hash):null;
 },options);
 return ()=>{
  controller.abort();
  if(target&&!target.hidden&&location.hash==='#'+target.id){
   target.scrollIntoView({block:'start',behavior:'instant'});
  }
 };
}
async function loadMenu(){
 if(loading||ready)return;
 const restoreDestination=trackDestination();
 loading=true;$('#retry').disabled=true;if(!ready)render();
 try{
  const res=await fetch('/api/menu',{cache:'no-store',signal:AbortSignal.timeout(23000)});
  if(!res.ok)throw Error();
  const data=await res.json();
  if(!Array.isArray(data.items)||data.items.some(i=>typeof i.name!=='string'||typeof i.category!=='string'||!Number.isFinite(i.price)||typeof i.available!=='boolean'))throw Error();
  showMenu(data)
 }catch{
  ready=false;items=[];menu=[];updateDisplay([]);
  closeCategories();$('.boardTools').hidden=true;
  $('#callUs').hidden=$('#retry').hidden=false;
 }finally{loading=false;$('#retry').disabled=false;if(!ready)render();restoreDestination()}
}
// One menu request per document. Filtering and tab changes only use memory.
$('#retry').onclick=()=>window.location.reload();
window.addEventListener('DOMContentLoaded',loadMenu,{once:true});

// The map and directions work independently of the menu request.
const copyAddress=$('#copyAddress'),copyResult=$('#copyResult');
if(navigator.clipboard?.writeText){
 copyAddress.hidden=false;
 let clearResult;
 copyAddress.onclick=async()=>{
  const street=$('#street');
  try{
   await navigator.clipboard.writeText('Brown Cherry Restaurant, '+street.textContent+', '+$('.visit .hand').textContent);
   copyResult.textContent='Address copied';
  }catch{
   const range=document.createRange();
   range.selectNodeContents(street);
   const selection=getSelection();
   selection.removeAllRanges();selection.addRange(range);
   copyResult.textContent='Copy address manually';
  }
  clearTimeout(clearResult);
  clearResult=setTimeout(()=>copyResult.textContent='',2200);
 };
}
