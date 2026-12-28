const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// One entrance per element. Rapid selections must not stack effects.
const entrances=new Map();
function appear(el,from='translateY(7px)'){
 entrances.get(el)?.cancel();
 if(reduced.matches||!el.animate)return;
 const effect=el.animate([{opacity:.35,transform:from},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
 entrances.set(el,effect);
 effect.onfinish=effect.oncancel=()=>{if(entrances.get(el)===effect)entrances.delete(el)};
}
reduced.addEventListener('change',()=>{
 if(reduced.matches)for(const effect of entrances.values())effect.cancel();
});

// Restart only for a new selection. Resting on a tab must not freeze the dial.
// Keep the destination fixed while someone is about to use the Explore link.
function rotation(section,controls,period,next){
 let visible=false,overAction=false,timer;
 const action=section.querySelector('#match');
 const live=section.querySelector('[aria-live]');
 function schedule(){
  clearInterval(timer);
  const focused=document.activeElement;
  const keyboard=controls.contains(focused)&&focused?.matches(':focus-visible');
  if(visible&&!overAction&&!keyboard&&(!action||focused!==action)&&!document.hidden&&!reduced.matches){
   timer=setInterval(()=>{
    live?.setAttribute('aria-live','off');
    next();
   },period);
  }
 }
 function leaveAction(){overAction=false;schedule()}
 action?.addEventListener('pointerenter',()=>{overAction=true;schedule()});
 action?.addEventListener('pointerleave',leaveAction);
 action?.addEventListener('pointercancel',leaveAction);
 action?.addEventListener('focus',schedule);
 action?.addEventListener('blur',()=>queueMicrotask(schedule));
 controls.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))schedule()});
 controls.addEventListener('focusout',()=>queueMicrotask(schedule));
 controls.addEventListener('keydown',e=>{if(e.target.matches(':focus-visible'))schedule()});
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',schedule);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.25;
   if(!visible)overAction=false;
   schedule();
  },{threshold:[0,.25]}).observe(section);
 }
 return schedule;
}
const day=$('#day'),times=[...document.querySelectorAll('.times button')];
let slots=[],slot=0;
// Keep layers mounted so a second tap can smoothly reverse an in-flight transition.
function prepareMeals(){
 const plate=$('#plate'),pairing=$('#pairing'),match=$('#match');
 plate.replaceChildren();pairing.replaceChildren();match.replaceChildren();
 slots.forEach(part=>{
  if(!part)return;
  const layer=document.createElementNS('http://www.w3.org/2000/svg','g');
  const art=document.createElementNS(layer.namespaceURI,'use');
  for(const [key,value] of Object.entries({href:'#'+part.art,x:77,y:105,width:246,height:180}))art.setAttribute(key,value);
  layer.append(art);plate.append(layer);
  const title=element('h2',part.dishes.map(d=>d.name).join(' & '));
  const label=element('span',part.category==='featured'?'Explore menu':'Explore '+part.category.toLowerCase());
  pairing.append(title);match.append(label);
  part.layers=[layer,title,label];
 });
}
function setTime(i){
 const part=slots[i];if(!part)return;
 slot=i;
 day.classList.remove('surprise');
 day.dataset.time=String(i);
 times.forEach((btn,j)=>{
  btn.setAttribute('aria-pressed',String(i===j));
  slots[j]?.layers.forEach(layer=>layer.setAttribute('aria-hidden',String(i!==j)));
 });
 $('#match').dataset.filter=part.category;
}
times.forEach((b,i)=>b.onclick=()=>{
 if(slot===i||!slots[i])return;
 $('#pairing').setAttribute('aria-live','polite');
 setTime(i);restartDay();
});
const restartDay=rotation(day,$('.times'),5500,()=>{
 for(let j=1;j<slots.length;j++){
  const i=(slot+j)%slots.length;
  if(slots[i]){setTime(i);break}
 }
});
const quotes=[
 ['The Andhra food was absolutely delicious and authentic.'],
 ['…the Karam dosa are to die for…',/karam dosa/i],
 ['Everything on their menu is good and homely.'],
 ['Biryani here will surely make you feel as if you are in Hyderabad ❤️❤️',/biryani/i],
 ['…I was truly delighted by this culinary experience…'],
 ['I loved the overall atmosphere and the food.'],
 ['…it’s a home away from home.']
];
const love=$('.guests'),dots=$('.reviewTools>div'),quote=$('blockquote');
let reviews=[],current=0;
function chooseReview(i){
 if(!reviews.length)return;
 current=i;
 quote.textContent='“'+reviews[i]+'”';
 [...dots.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 appear(quote,'translateX(12px)');
}
function reviewOptions(menu){
 const visible=quotes.filter(([,match])=>!match||menu.some(i=>match.test(i.name))).map(([text])=>text);
 if(visible.join()===reviews.join())return;
 const keep=reviews[current];
 reviews=visible;dots.replaceChildren();
 reviews.forEach((_,i)=>{
  const button=element('button','');
  button.setAttribute('aria-label','Review '+(i+1));
  button.onclick=()=>{
   if(current===i)return;
   $('.testimony').setAttribute('aria-live','polite');
   chooseReview(i);restartReviews();
  };
  dots.append(button)
 });
 chooseReview(Math.max(0,reviews.indexOf(keep)));
}
reviewOptions([]);
const restartReviews=rotation(love,dots,6500,()=>chooseReview((current+1)%reviews.length));

let shown='';
function gallery(photos,available){
 const album=$('.album'),bar=$('.galleryNav');
 function display(i){
  if(bar.children[i].getAttribute('aria-pressed')==='true')return;
  const switching=Boolean(album.firstChild);
  shown=photos[i][0];
  const pastry=shown==='pastry',room=shown==='dining-room';
  $('.storyCopy .hand').textContent=pastry?'Save room for dessert':room?'Coin Circle, Manipal':'From the kitchen';
  $('.storyCopy h2').textContent=pastry?'Something sweet?':room?'Come on over.':photos[i][1];
  $('.sweetOptions').hidden=!pastry;
  $('.photoOptions').hidden=pastry;
  const category=photos[i][2],canBrowse=available.some(item=>item.category===category);
  const button=$('.photoOptions button');
  button.textContent=canBrowse?'Explore '+category.toLowerCase():'Menu';
  button.dataset.filter=canBrowse?category:'featured';
  [...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  const frame=element('figure',''),image=new Image();
  frame.className='snap';image.alt=photos[i][1];image.src=shown+'.webp';image.loading='lazy';
  frame.append(image,element('figcaption',photos[i][1]));album.replaceChildren(frame);
  if(switching)appear(frame);
 }
 bar.replaceChildren();
 photos.forEach(([file,alt],i)=>{
  const b=element('button',''),image=new Image();
  b.setAttribute('aria-label','Show '+alt);
  image.src=file+'.webp';image.loading='lazy';image.alt='';
  b.append(image);b.onclick=()=>display(i);bar.append(b);
 });
 bar.hidden=photos.length<2;
 display(Math.max(0,photos.findIndex(([file])=>file===shown)));
}

// The illustrated guide uses the full catalogue. Board links only point to
// categories with available rows, and fall back to the menu overview.
function mealSlots(all){
 const makePart=(art,names,side)=>{
  const choices=names.map(name=>all.find(i=>i.name===name)).filter(Boolean);
  const primary=choices.find(i=>i.available)||choices[0];
  if(!primary)return null;
  const extra=side&&all.find(i=>i.name===side);
  const available=all.some(i=>i.available&&i.category===primary.category);
  return {art,dishes:[primary,extra].filter(Boolean),category:available?primary.category:'featured'};
 };
 return [
  makePart('dosas',['Podi Dosa','Masala Dosa'],'Coffee'),
  makePart('pappu',['Rice Pappu','Veg Meal']),
  makePart('cup',['Ginger Tea','Tea'],'Mud Cake'),
  makePart('rice',['Chicken Dum Biryani Full','Chicken Dindigul Biryani'])
 ];
}
function updateDisplay(all){
 const listed=name=>all.some(i=>i.name===name);
 const available=all.filter(i=>i.available);
 const hasCategory=c=>available.some(i=>i.category===c);
 const first=listed('Breakfast Combo'),second=listed('Truffle Pastry');
 $('.first').hidden=!first;$('.second').hidden=!second;
 const headline=all.some(i=>/dosa/i.test(i.name))&&all.some(i=>i.category==='Desserts');
 $('#heroStart').textContent=headline?'From dosa':'Brown';
 $('#join').textContent=headline?'to ':'';
 $('#heroEnd').textContent=headline?'dessert.':'Cherry.';
 $('.note').hidden=!second;
 for(const b of document.querySelectorAll('.polaroid')){
  b.disabled=!hasCategory(b.dataset.filter);
  b.setAttribute('aria-label',b.disabled?b.querySelector('img').alt:'Browse '+b.dataset.filter.toLowerCase());
 }
 slots=mealSlots(all);
 times.forEach((b,i)=>b.hidden=!slots[i]);
 day.hidden=!slots.some(Boolean);
 document.querySelectorAll('a[href="#day"]').forEach(el=>el.hidden=day.hidden);
 prepareMeals();
 if(!day.hidden)setTime(slots[slot]?slot:slots.findIndex(Boolean));
 const dessertButtons=[...document.querySelectorAll('.sweetOptions [data-filter]')];
 dessertButtons.forEach(b=>b.hidden=!hasCategory(b.dataset.filter));
 $('#story').hidden=dessertButtons.every(b=>b.hidden);
 const photos=[];
 if(second&&dessertButtons.some(b=>!b.hidden))photos.push(['pastry','At the counter','Desserts']);
 if(listed('Plain Dosa Full Chicken Curry'))photos.push(['dosa','Dosa & curry','Non-veg mains']);
 if(listed('Chicken Dum Biryani Full'))photos.push(['biryani','Biryani time','Non-veg mains']);
 if(first)photos.push(['breakfast','Breakfast combo','Tiffins']);
 photos.push(['dining-room','Our corner of Manipal']);
 gallery(photos,available);reviewOptions(all)
}
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(events=>events.forEach(({target,isIntersecting,intersectionRatio})=>{
  if(isIntersecting&&intersectionRatio>=.2){target.classList.add('seen');io.unobserve(target)}
 }),{threshold:.2});
 document.querySelectorAll('.dial,.sweet,.album,.ride,footer').forEach(el=>io.observe(el))
}

// Never wait for a tap. Leaving the section cancels its next surprise.
function surprise(el){
 let visible=false,timer;
 function schedule(){
  clearTimeout(timer);
  el.classList.remove('surprise');
  if(!visible||document.hidden||reduced.matches)return;
  const isDay=el===day;
  const delay=isDay?1450+Math.random()*1350:1800+Math.random()*2200;
  timer=setTimeout(()=>{
   el.classList.add('surprise');
   timer=setTimeout(()=>{
    el.classList.remove('surprise');
    timer=setTimeout(schedule,9000+Math.random()*11000);
   },2200);
  },delay);
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.25;
  schedule();
 },{threshold:[0,.25]}).observe(el);
 if(el===day)new MutationObserver(schedule).observe(el,{attributes:true,attributeFilter:['data-time']});
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',schedule);
}
if('IntersectionObserver' in window){
 surprise($('.trim'));
 surprise(day);
}
