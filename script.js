const $=s=>document.querySelector(s);
document.querySelectorAll('.swig').forEach(a=>a.href='https://www.swiggy.com/city/manipal/brown-cherry-restaurant-surabhi-pride-vidyaratna-nagar-6th-cross-manipal-rest92120');
document.querySelectorAll('.map').forEach(a=>a.href='https://www.google.com/maps/dir/?api=1&destination=13.3599139,74.783216&destination_place_id=ChIJr--95KakvDsRV3MOBYl93g8');
document.querySelectorAll('.zom').forEach(a=>a.href='https://www.zomato.com/manipal/brown-cherry-eshwar-nagar/order');
const catalog=$('#catalog'),checkout=$('#checkout'),dish=$('#dishModal'),results=$('.results'),cat=$('#category'),q=$('#query');
let items=[],checked='',list=new Map();
const featured=new Map([['Podi Dosa',[6,'Two dosas served with chutney.']],['Truffle Pastry',[34.9,'Chocolate truffle pastry, by the slice.']],['Chicken Dum Biryani Full',[65,'A full serving of chicken dum biryani.']],['Strawberry Milkshake',[94,'A chilled strawberry milkshake.']]]);
const maker=(tag,text,css)=>{const n=document.createElement(tag);n.textContent=text;if(css)n.className=css;return n};
const amount=p=>'₹'+p.toLocaleString('en-IN');
function openDialog(d){if(!d.open)d.showModal();document.body.style.overflow='hidden'}
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d && (e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right||e.clientY<d.getBoundingClientRect().top||e.clientY>d.getBoundingClientRect().bottom))d.close()};
 d.addEventListener('close',()=>{if(!$('dialog[open]'))document.body.style.overflow=''});
});
function updateList(){
 const count=[...list.values()].reduce((n,v)=>n+v,0);
 $('#summary').hidden=!count;
 $('#summary').textContent='My list · '+count+(count===1?' item':' items');
 $('#localOnly').hidden=!count;
 const box=$('#basket');box.replaceChildren();
 if(count){
 box.append(maker('h3','My list'));
 let total=0;
 for(const [i,qty] of list){
 const row=maker('div','','basketrow');row.append(maker('span',i.name),stepper(i),maker('strong',amount(i.price*qty)));box.append(row);total+=qty*i.price;
 }
 const subtotal=maker('div','Dine-in subtotal','subtotal');subtotal.append(maker('b',amount(total)));box.append(subtotal);
 }
 catalog.querySelector('[data-order]').textContent=count?'My list ('+count+')':'Order now';
 try{sessionStorage.setItem('brown-cherry-list',JSON.stringify([...list].map(([i,n])=>[i.name,n])))}catch{}
}
function change(i,by){
 const qty=(list.get(i)||0)+by;
 if(qty>0)list.set(i,qty);else list.delete(i);
 const active=document.activeElement,root=active?.closest('dialog');
 const isCatalog=root===catalog;
 updateList();
 if(isCatalog){active.closest('.step').replaceWith(stepper(i))}
 else if(catalog.open)renderRows(false);
 const focus=root?.querySelector('[data-index="'+items.indexOf(i)+'"] .plus');
 if(focus)(by>0||!qty?focus:focus.parentElement.querySelector('.minus')).focus({preventScroll:true});
 else if(root===checkout)checkout.querySelector('.close').focus({preventScroll:true});
}
function stepper(i){
 const wrap=maker('div','','step');wrap.dataset.index=items.indexOf(i);
 const number=list.get(i)||0;
 const control=(by,caption,klass,label)=>{
 const b=maker('button',caption,klass);b.setAttribute('aria-label',label+i.name);b.onclick=()=>change(i,by);return b};
 if(number)wrap.append(control(-1,'−','minus','Remove one '),maker('b',number));
 wrap.append(control(1,'+','plus','Add one '));return wrap
}
function renderCards(){
 $('#cards').replaceChildren();
 for(const [name,[x,desc]] of featured){
 const i=items.find(i=>i.name===name);if(!i)continue;
 const b=maker('button','','dish');b.setAttribute('aria-haspopup','dialog');b.style.setProperty('--x',x+'%');
 const frame=maker('span','','frame');frame.append(maker('span','','pic'));const caption=maker('span',name,'caption');caption.append(maker('span',amount(i.price),'cost'));b.append(frame,caption);
 b.onclick=()=>{dish.style.setProperty('--x',x+'%');$('#dish').textContent=name;$('#desc').textContent=desc+' · '+amount(i.price);$('#add').onclick=()=>{list.set(i,(list.get(i)||0)+1);dish.close();updateList();if(catalog.open)renderRows(false)};openDialog(dish)};
 $('#cards').append(b);
 }
}
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function renderRows(reset=true){
 const fragment=document.createDocumentFragment(),terms=q.value.trim().split(/\s+/).map(normalize);
 let n=0,section;
 for(const i of items){
 if(cat.value && i.category!==cat.value)continue;
 if(!terms.every(w=>normalize(i.name+' '+i.category).includes(w)))continue;
 if(section!==i.category){section=i.category;fragment.append(maker('h3',section))}
 const row=maker('div','','itemrow');row.append(maker('span',i.name),maker('b',amount(i.price)),stepper(i));fragment.append(row);n++;
 }
 if(!n)fragment.append(maker('p',items.length?'No dishes match. Try a different name or clear the filters.':'The menu could not load. Call us to ask about today’s dishes.','empty'));
 $('#count').textContent=n+(n===1?' dish':' dishes')+' · '+checked;
 results.replaceChildren(fragment);if(reset)results.scrollTop=0
}
q.oninput=()=>renderRows();cat.onchange=()=>renderRows();
$('#reset').onclick=()=>{q.value='';cat.value='';renderRows();q.focus()};
document.querySelectorAll('[data-browse]').forEach(b=>b.onclick=()=>{renderRows();openDialog(catalog);if(b.id!=='full')q.focus()});
document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>{updateList();openDialog(checkout)});
async function loadMenu(){
 try{
 const res=await fetch('menu.json',{cache:'no-store'});if(!res.ok)throw Error();
 const data=await res.json();if(!data.items?.length)throw Error();
 items=data.items;checked='Dine-in prices · Checked '+new Date(data.checked).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
 $('#checked').textContent=checked;$('#full').textContent='Browse all '+items.length+' dishes';
 for(const name of new Set(items.map(i=>i.category)))cat.append(new Option(name,name));
 try{for(const [name,qty] of JSON.parse(sessionStorage.getItem('brown-cherry-list')||'[]')){let i=items.find(i=>i.name===name);if(i&&Number.isSafeInteger(qty)&&qty>0)list.set(i,qty)}}catch{}
 renderCards();updateList();if(catalog.open)renderRows()
 }catch{$('#checked').textContent='Menu unavailable. Call +91 88844 01503 for today’s dishes.';$('#full').textContent='Retry';$('#full').onclick=()=>location.reload()}
}
loadMenu();
document.querySelectorAll('[data-pet]').forEach(el=>el.onclick=()=>openDialog($('#live')));
$('#pet').addEventListener('click',()=>$('#live').close());
document.querySelectorAll('.browse,.filters button,.order,[data-pet]').forEach(el=>el.addEventListener('pointerenter',()=>{
 const m=$('.mascot');m.classList.remove('jump');void m.offsetWidth;m.classList.add('jump');
}));
