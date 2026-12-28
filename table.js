const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function appear(el){
 if(!reduced.matches)el.animate?.([{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'ease-out'})
}

// Run only while the section is on screen. Manual selection keeps the chosen slide.
function rotation(section,controls,period,next){
 let visible=false,hover=false,selected=false,timer;
 function schedule(){
  clearInterval(timer);
  if(visible&&!hover&&!selected&&!document.hidden&&!reduced.matches)timer=setInterval(next,period);
 }
 function stop(){selected=true;schedule()}
 controls.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}});
 controls.addEventListener('pointerleave',()=>{hover=false;schedule()});
 controls.addEventListener('focusin',stop);
 controls.addEventListener('click',stop);
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',schedule);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.25;schedule()},{threshold:[0,.25]}).observe(section);
 }
}
const day=$('#day'),times=[...document.querySelectorAll('.times button')];
let slots=[],slot=0;
function setTime(i){
 const part=slots[i];if(!part)return;
 slot=i;
 if(day.dataset.time!==String(i))day.classList.remove('surprise');
 day.dataset.time=String(i);
 times.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
 $('#plate').setAttribute('href','#'+part.art);
 $('#pairing h2').textContent=part.dishes.map(d=>d.name).join(' & ');
 $('#match').textContent='Explore '+part.category.toLowerCase();
 $('#match').dataset.filter=part.category;
 appear($('#pairing'));appear($('#plate'));
}
times.forEach((b,i)=>b.onclick=()=>{$('#pairing').setAttribute('aria-live','polite');setTime(i)});
rotation(day,$('.times'),5500,()=>{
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
 if(!reduced.matches)quote.animate?.([{opacity:.1,transform:'translateX(16px)'},{opacity:1,transform:'translateX(0)'}],{duration:480,easing:'ease-out'});
}
function reviewOptions(menu){
 const visible=quotes.filter(([,match])=>!match||menu.some(i=>match.test(i.name))).map(([text])=>text);
 if(visible.join()===reviews.join())return;
 const keep=reviews[current];
 reviews=visible;dots.replaceChildren();
 reviews.forEach((_,i)=>{
  const button=element('button','');
  button.setAttribute('aria-label','Review '+(i+1));
  button.onclick=()=>{$('.testimony').setAttribute('aria-live','polite');chooseReview(i)};
  dots.append(button)
 });
 chooseReview(Math.max(0,reviews.indexOf(keep)));
}
reviewOptions([]);
rotation(love,dots,6500,()=>chooseReview((current+1)%reviews.length));

let shown='';
function gallery(photos,available){
 const album=$('.album'),bar=$('.galleryNav');
 function display(i){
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
  frame.append(image,element('figcaption',photos[i][1]));album.replaceChildren(frame);appear(frame);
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

// Food references are matched to the source catalogue. Prices and suggestions
// only use rows with a current order control in the upstream menu.
function updateDisplay(all){
 const listed=name=>all.some(i=>i.name===name);
 const available=all.filter(i=>i.available);
 const hasCategory=c=>available.some(i=>i.category===c);
 const dish=name=>available.find(i=>i.name===name);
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
 const makePart=(art,main,side)=>{
  const primary=dish(main);
  if(!primary)return null;
  return {art,dishes:[primary,dish(side)].filter(Boolean),category:primary.category};
 };
 slots=[
  makePart('dosas','Podi Dosa','Coffee')||makePart('dosas','Masala Dosa'),
  makePart('rice','Rice Pappu')||makePart('rice','Veg Meal'),
  makePart('cup','Ginger Tea','Mud Cake')||makePart('cup','Tea'),
  makePart('rice','Chicken Dum Biryani Full')||makePart('rice','Chicken Dindigul Biryani')
 ];
 times.forEach((b,i)=>b.hidden=!slots[i]);
 day.hidden=!slots.some(Boolean);
 document.querySelectorAll('a[href="#day"]').forEach(el=>el.hidden=day.hidden);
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
 const io=new IntersectionObserver(events=>events.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('seen');io.unobserve(target)}
 }),{threshold:.2});
 document.querySelectorAll('#day,.sweet,#delivery,footer').forEach(el=>io.observe(el))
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
