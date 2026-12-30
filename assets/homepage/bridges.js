(() => {
const boards = [{"size":9,"islands":[[0,0,3],[7,0,2],[2,1,2],[4,1,2],[8,1,2],[0,2,3],[6,2,1],[0,4,2],[2,4,3],[4,4,3],[6,4,3],[8,4,3],[0,6,2],[2,6,2],[4,6,3],[6,6,2],[8,6,2],[7,7,1],[2,8,2],[4,8,5],[6,8,2],[8,8,2]]},{"size":11,"islands":[[0,0,2],[2,0,3],[6,0,3],[10,0,1],[0,2,1],[2,2,2],[4,2,2],[6,2,3],[8,2,3],[10,2,2],[0,4,2],[2,4,2],[4,4,2],[6,4,2],[10,4,2],[8,5,1],[0,6,1],[2,6,4],[4,6,3],[6,6,2],[10,6,1],[8,7,2],[0,8,2],[2,8,4],[5,8,2],[7,8,1],[10,8,1],[0,10,1],[2,10,2],[4,10,2],[6,10,2],[8,10,4],[10,10,3]]}];
// Islands are listed top to bottom, then left to right.
function network(islands) {
  const edges = [], incident = islands.map(()=>[]);
  islands.forEach(([x,y],i) => {
    for (const axis of [0,1]) {
      const j = islands.findIndex((p,k)=>k>i && p[axis]===[x,y][axis]);
      if(j<0) continue;
      const id=edges.length;
      incident[i].push(id);
      incident[j].push(id);
      edges.push({a:i,b:j,cross:[]});
    }
  });
  edges.forEach(({a,b},i)=>{
    const [x,y]=islands[a], [right]=islands[b];
    if(x===right) return;
    edges.forEach(({a:c,b:d},j)=>{
      const [cx,cy]=islands[c];
      if(x<cx && cx<right && cy<y && y<islands[d][1]){
        edges[i].cross.push(j);
        edges[j].cross.push(i);
      }
    });
  });
  const totals = values=>incident.map(ids=>ids.reduce((sum,id)=>sum+values[id],0));
  function connected(values) {
    const seen=new Set([0]);
    for(const i of seen){
      for(const id of incident[i]){
        if(values[id]) seen.add(edges[id].a===i?edges[id].b:edges[id].a);
      }
    }
    return seen.size===islands.length;
  }
  // Only invoked on request. Existing bridges are lower bounds, not fixed counts.
  function canFinish(values) {
    const left=islands.map(p=>p[2]);
    const test=values.slice();
    function solve(k) {
      if(k===edges.length) return left.every(n=>n===0) && connected(test);
      const {a,b,cross}=edges[k];
      const max=cross.some(j=>test[j])?0:Math.min(2,left[a],left[b]);
      const min=Math.max(values[k],left[a]-2*incident[a].filter(j=>j>k).length);
      for(let v=min;v<=max;v++){
        test[k]=v;
        left[a]-=v; left[b]-=v;
        if(solve(k+1)) return true;
        left[a]+=v; left[b]+=v;
      }
      test[k]=values[k];
      return false;
    }
    return solve(0);
  }
  return {edges,incident,totals,connected,canFinish};
}

const el=id=>document.getElementById('bridge-'+id);
const board=document.querySelector('.bridge-board'), map=el('map');
const controls=[...document.querySelectorAll('[data-board]')];
const histories=boards.map(()=>[]);
const key='hao-puget-bridges-v1';
let level=0, size,islands,graph,values,history,nodes,selected=-1;
try {
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved) {
    if(saved.level===1) level=1;
    boards.forEach((b,i)=>{
      const net=network(b.islands);
      const valid=v=>Array.isArray(v) && v.length===net.edges.length &&
        v.every((n,j)=>[0,1,2].includes(n) && (!n || !net.edges[j].cross.some(k=>v[k]))) &&
        net.totals(v).every((n,j)=>n<=b.islands[j][2]);
      const h=saved.histories[i];
      if(Array.isArray(h) && h.every(valid)) histories[i]=h;
    });
  }
} catch {}
function save(){
  try {localStorage.setItem(key,JSON.stringify({level,histories}));} catch {}
}
const coordinate=i=>String.fromCharCode(65+islands[i][0])+(islands[i][1]+1);
const pair=(a,b)=>graph.incident[a].find(id=>graph.incident[b].includes(id));
function draw(message=''){
  const sums=graph.totals(values);
  const complete=sums.filter((n,i)=>n===islands[i][2]).length;
  const all=complete===islands.length;
  const won=all && graph.connected(values);
  el('count').textContent=complete+' / '+islands.length+' islands';
  el('undo').disabled=history.length<2;
  el('reset').disabled=!values.some(Boolean);
  el('check').disabled=won;
  board.closest('.bridge-game').classList.toggle('won',won);
  let svg='';
  for(let i=0;i<size;i++) for(let j=0;j<size;j++){
    svg+='<circle class="sea" cx="'+(i*50+25)+'" cy="'+(j*50+25)+'" r="1.45"/>';
  }
  const targets=new Set();
  graph.edges.forEach(({a,b,cross},id)=>{
    const [x,y,na]=islands[a], [u,v,nb]=islands[b];
    const guide=(selected===a || selected===b) && (values[id] ||
      (sums[a]<na && sums[b]<nb && !cross.some(i=>values[i])));
    if(guide) targets.add(selected===a?b:a);
    if(!values[id] && !guide) return;
    for(const delta of values[id]===2?[-3.7,3.7]:[0]){
      const dx=25+(x===u?delta:0), dy=25+(y===v?delta:0);
      svg+='<line class="'+(values[id]?'built':'guide')+'" x1="'+(50*x+dx)+'" y1="'+(50*y+dy)+'" x2="'+(50*u+dx)+'" y2="'+(50*v+dy)+'"/>';
    }
  });
  map.innerHTML=svg;
  nodes.forEach((button,i)=>{
    button.classList.toggle('complete',sums[i]===islands[i][2]);
    button.classList.toggle('candidate',targets.has(i));
    button.setAttribute('aria-pressed',String(i===selected));
    const counts=sums[i]+' of '+islands[i][2]+' bridges';
    const paths=graph.incident[i].map(id=>{
      const {a,b}=graph.edges[id];
      return coordinate(i===a?b:a)+' ('+values[id]+')';
    });
    button.setAttribute('aria-label',coordinate(i)+', '+counts+', neighbors '+paths.join(', '));
  });
  if(!message && selected>=0) {
    const note=targets.size?'Choose a highlighted neighbor.':'No open route. Try another island or undo.';
    message=sums[selected]+' of '+islands[selected][2]+' bridges here. '+note;
  }
  if(!message && all && !won) message='Every number matches, but some islands are cut off. Find a way to join the groups.';
  if(won) message=level===0?'Solved! All 22 islands are connected. Ready for Expert?':'Solved! Of 126 ways to match the numbers, you found the only one that connects all 33 islands.';
  el('status').textContent=message;
}
function change(next){
  selected=-1;
  values=next;
  history.push(next);
  if(history.length>300) history.shift();
  save();
  draw();
}
function choose(i){
  if(selected===i){selected=-1;draw();return;}
  if(selected<0){selected=i;draw();return;}
  const id=pair(selected,i);
  if(id===undefined){
    selected=i;
    draw('Only horizontal or vertical neighbors can connect. Selection changed.');
    return;
  }
  const {a,b,cross}=graph.edges[id];
  if(cross.some(k=>values[k])) return draw('That bridge would cross another. Try a different neighbor.');
  const sums=graph.totals(values);
  const full=sums[a]===islands[a][2] || sums[b]===islands[b][2];
  if(!values[id] && full) return draw('One of these islands is full. Remove a bridge first.');
  const next=values.slice();
  next[id]=full?0:(values[id]+1)%3;
  change(next);
}
function start(index) {
  level=index;
  size=boards[index].size;
  islands=boards[index].islands;
  graph=network(islands);
  selected=-1;
  history=histories[index];
  if(!history.length) history.push(graph.edges.map(()=>0));
  values=history.at(-1);
  controls.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  board.style.setProperty('--size',size);
  map.setAttribute('viewBox','0 0 '+(50*size)+' '+(50*size));
  board.replaceChildren(map);
  nodes=islands.map(([x,y,n],i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.style.left=(x+.5)*100/size+'%';
    btn.style.top=(y+.5)*100/size+'%';
    const label=document.createElement('span');
    label.textContent=n;
    btn.append(label);
    btn.addEventListener('click',()=>choose(i));
    btn.addEventListener('keydown',e=>{
      if(e.key==='Escape'){selected=-1;draw();return;}
      const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(!dirs[e.key]) return;
      e.preventDefault();
      const [dx,dy]=dirs[e.key];
      for(const id of graph.incident[i]){
        const {a,b}=graph.edges[id],j=i===a?b:a;
        if(Math.sign(islands[j][0]-x)===dx && Math.sign(islands[j][1]-y)===dy) nodes[j].focus();
      }
    });
    board.append(btn);
    return btn;
  });
  draw();
  save();
}
controls.forEach((btn,i)=>btn.onclick=()=>{
  if(i!==level) start(i);
  if(location.hash==='#expert' || location.hash==='#bridges'){
    window.history.replaceState(null,'',i?'#expert':'#bridges');
  }
});
el('undo').onclick=()=>{
  selected=-1;
  if(history.length>1) history.pop();
  values=history.at(-1);
  draw();save();
};
el('reset').onclick=()=>{
  change(graph.edges.map(()=>0));
  draw('Board cleared. Undo restores your previous bridges.');
};
el('check').onclick=()=>{
  selected=-1;
  draw(graph.canFinish(values)?'These bridges can still lead to a solution.':'At least one bridge needs to change. You can undo moves and check again.');
};
start(location.hash==='#expert'?1:level);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#expert' && level!==1) start(1);
});
})();
