const cards=$('#cards'),prev=$('#prev'),next=$('#next');
function updateRange(){
 const els=[...cards.children],box=cards.getBoundingClientRect();
 const shown=els.map((el,i)=>{const r=el.getBoundingClientRect();return r.left+r.width*.5>=box.left&&r.right-r.width*.5<=box.right?i+1:0}).filter(Boolean);
 $('.picks').hidden=!els.length||cards.scrollWidth<=cards.clientWidth+2;
 prev.disabled=cards.scrollLeft<3;next.disabled=cards.scrollLeft+cards.clientWidth>=cards.scrollWidth-3;
 $('#position').textContent=shown.length?(shown.length>1?shown[0]+' – '+shown.at(-1):shown[0])+' of '+els.length:'';
}
const moveCards=n=>{const step=cards.children[1].offsetLeft-cards.children[0].offsetLeft;cards.scrollBy({left:n*step*Math.max(1,Math.round(cards.clientWidth/step))})};
prev.onclick=()=>moveCards(-1);next.onclick=()=>moveCards(1);
cards.addEventListener('scroll',updateRange,{passive:true});
window.addEventListener('resize',updateRange);
window.addEventListener('cardsready',updateRange);updateRange();
const parts=[
 ['dosas','Podi dosa & coffee.','Tiffins','Explore tiffins'],
 ['rice','Rice & pappu.','Veg mains','Explore veg mains'],
 ['cup','Chai & mud cake.','Beverages','Explore drinks'],
 ['rice','Chicken dum biryani.','Non-veg mains','Explore non-veg mains']
];
const reviews=['Everything on their menu is good and homely.','Small place but good tasty food','…it’s a home away from home.'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function appear(el){if(!reduced.matches)el.animate?.([{opacity:.25,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:360,easing:'ease-out'})}
function choices(selector,action){
 const buttons=[...document.querySelectorAll(selector)];
 buttons.forEach((b,i)=>b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));action(i)
 });
}
choices('.times button',i=>{
 const [art,title,filter,label]=parts[i];
 $('#day').dataset.time=i;$('#plate').setAttribute('href','#'+art);
 $('#pairing h2').textContent=title;
 $('#match').textContent=label;$('#match').dataset.filter=filter;appear($('#pairing'));appear($('#plate'))
});
choices('.reviewTools button',i=>{
 $('blockquote').textContent='“'+reviews[i]+'”';appear($('.testimony'))
});
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(events=>events.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('seen');io.unobserve(target)}
 }),{threshold:.2});
 document.querySelectorAll('#day,.sweet,#delivery,footer').forEach(el=>io.observe(el))
}
choices('.galleryNav button',i=>{
 document.querySelectorAll('.album figure').forEach((fig,j)=>{
 fig.hidden=j!==i;if(j===i)appear(fig)
 });
});
