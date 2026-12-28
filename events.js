// SITE_EVENT is resolved by the server. An unknown or absent flag keeps the original design.
// Motif, ink, accent, hero, paper, board, night, gold, delivery, bakery, lunch.
(()=>{
const themes={
 "new-year":['spark','202f58','85402a','e7effc','fffaf0','1c2948','161936','ffd787','ffebca','482544','f6e5d1'],
 "valentines-day":['hearts','691735','a1153e','ffe2e9','fff8f6','512039','35152d','ffdaae','ffdfd4','721e34','f3e1fa'],
 "holi":['colours','553254','9c2d4c','ffeadc','fffaf4','37334b','351e47','ffda96','ffe4ed','64304d','e9f2ce'],
 "sankranti":['kite','194c34','993616','fff0ce','fffaf1','153b32','19283f','ffda87','dff1df','6b3125','ddecfc'],
 "independence-day":['tricolour','114f46','9a3715','d8f3e1','fffbea','103e3a','102c40','ffda78','ffedae','723b26','e2f2be'],
 "diwali":['lamp','512345','96293b','ffe1d5','fff9ef','3d223b','24172d','ffd875','ffe7ba','702442','fbe7c5'],
 "christmas":['holly','114836','a31326','e0efdf','fffaf0','10392d','112d36','ffdb86','fbe8c1','68182b','f7edce']
};
const root=document.documentElement;
if(!Object.hasOwn(themes,root.dataset.event))return;
const [motif,...tones]=themes[root.dataset.event];
root.dataset.theme=motif;
document.querySelector('meta[name=theme-color]').content='#'+tones[0];
['wine','red','cream','paper','board','night','gold','soft','bakery','lunch'].forEach((key,i)=>{
 root.style.setProperty('--'+key,'#'+tones[i]);
});
const sheet=document.createElement('link');
sheet.rel='stylesheet';
sheet.href='events.css';
document.head.append(sheet);
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('.seasonMark').forEach(mark=>mark.setAttribute('href','#'+motif));
});
})();
