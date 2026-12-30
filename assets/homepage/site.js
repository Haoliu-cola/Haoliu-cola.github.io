const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const theme=one('#theme'), root=document.documentElement;
function labelTheme(){theme.setAttribute('aria-label','Switch to '+(root.dataset.theme==='dark'?'light':'dark')+' mode')}
labelTheme();
theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';labelTheme();try{localStorage.setItem('hao-theme',root.dataset.theme)}catch{}};
const paletteButton=one('#palette-button'), options=all('[data-option]');
const collections=all('[data-collection]');
const selectedColor=()=>options.find(b=>b.dataset.option===root.dataset.palette);
const selectedGroup=()=>selectedColor().dataset.family||selectedColor().dataset.set;
function showCollection(group) {
 collections.forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.collection)));
 options.forEach(b=>{
  const inGroup=b.dataset.set===group && !b.hasAttribute('data-variant');
  b.hidden=group!=='All' && b.dataset.family!==group && !inGroup;
 });
}
collections.forEach(b=>b.onclick=()=>showCollection(b.dataset.collection));
showCollection(selectedGroup());
function syncColors() {
 const group=selectedColor().dataset.set;
 root.toggleAttribute('data-trio',group==='Trios'||group==='Soft');
 root.toggleAttribute('data-soft',group==='Soft');
 paletteButton.setAttribute('aria-expanded',String(root.dataset.compare==='open'));
 options.forEach(b=>b.setAttribute('aria-pressed',String(root.dataset.palette===b.dataset.option)));
}
function syncAddress() {
 const u=new URL(location.href);
 if(root.dataset.compare==='open')u.searchParams.set('compare','1');
 else u.searchParams.delete('compare');
 u.searchParams.set('palette',root.dataset.palette);
 history.replaceState(null,'',u);
}
function chooseView(open) {
 root.dataset.compare=open?'open':'closed';
 syncColors();syncAddress();
 if(open){openMenu(false);window.scrollTo({top:0,behavior:'instant'});if(selectedColor().hidden)showCollection(selectedGroup());selectedColor().focus({preventScroll:true})}
 else paletteButton.focus({preventScroll:true});
}
paletteButton.onclick=()=>chooseView(root.dataset.compare!=='open');
options.forEach(b=>b.onclick=()=>{
 root.dataset.palette=b.dataset.option;
 try{localStorage.setItem('hao-palette',root.dataset.palette)}catch{}
 syncColors();syncAddress();
});
one('#colors').addEventListener('keydown',e=>{if(e.key==='Escape')chooseView(false)});
syncColors();
const menu=one('#menu'),nav=one('#navigation');
function openMenu(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on))}
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){openMenu(false);menu.focus()}});
const more=one('#more'),older=one('#older');
function setNewsExpanded(expanded){
 older.hidden=!expanded;
 more.setAttribute('aria-expanded',String(expanded));
 more.firstElementChild.textContent=expanded?'Show less':'All news';
}
setNewsExpanded(new URLSearchParams(location.search).get('news')==='all');
more.onclick=()=>{
 setNewsExpanded(older.hidden);
 const url=new URL(location.href);
 if(older.hidden)url.searchParams.delete('news');
 else url.searchParams.set('news','all');
 history.replaceState(null,'',url);
};
const papers=all('.publication'),filters=all('[data-filter]'),show=one('#showall');
function filter(topic){
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===topic)));
  for(const p of papers)p.hidden=topic!=='All papers'&&!p.dataset.topics.split('|').includes(topic);
  show.hidden=topic!=='Selected';
  one('#count').textContent=papers.filter(p=>!p.hidden).length+' publications shown';
  updateNav();
}
function selectFilter(topic){
 filter(topic);
 if(topicLinks.has(location.hash)||location.hash==='#research'){
  history.replaceState(null,'',location.pathname+location.search+'#publications');
 }
}
filters.forEach(b=>b.onclick=()=>selectFilter(b.dataset.filter));
show.onclick=()=>{selectFilter('All papers');filters[1].focus({preventScroll:true});papers.find(p=>!p.dataset.topics.includes('Selected'))?.scrollIntoView()};
const topicLinks=new Map([['#post-training','Post-training'],['#self-improvement','Recursive self-improvement']]);
function reveal(hash){
 if(hash==='#research'||topicLinks.has(hash)){
  filter(topicLinks.get(hash)||'Selected');
  one('#publications').scrollIntoView();
  return;
 }
 const p=papers.find(p=>'#'+p.id===hash);
 if(p){if(p.hidden)filter('All papers');p.scrollIntoView()}
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if(!e.ctrlKey&&!e.metaKey&&a.hash===location.hash)reveal(a.hash);
}));
window.addEventListener('hashchange',()=>reveal(location.hash));
const navlinks=all('nav a');
function updateNav(){
 const current=navlinks.filter(a=>one(a.hash).getBoundingClientRect().top<=120).pop()||navlinks[0];
 navlinks.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
reveal(location.hash);updateNav();
const dialog=one('#dialog'),contents=one('#contents');
one('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
all('.figure').forEach(b=>b.onclick=()=>{
 one('#dialog-heading').textContent=b.closest('article').querySelector('h3').textContent;
 const img=b.querySelector('img').cloneNode();img.loading='eager';contents.replaceChildren(img);dialog.showModal()
});
all('.citebtn').forEach(b=>b.onclick=()=>{
 one('#dialog-heading').textContent='BibTeX';
 const pre=document.createElement('pre'),copy=document.createElement('button');
 pre.textContent=b.nextElementSibling.content.textContent;copy.id='copy';copy.textContent='Copy citation';
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(pre);const s=window.getSelection();s.removeAllRanges();s.addRange(r);copy.textContent='Selected for copying'}};
 contents.replaceChildren(pre,copy);dialog.showModal()
});
