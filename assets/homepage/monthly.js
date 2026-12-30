(() => {
  const byId = id => document.getElementById(id);
  const root=byId('puzzle'), monthly=byId('monthly'), archive=byId('archive');
  const board=byId('monthly-board'), status=byId('monthly-message'), help=byId('monthly-help');
  const tiers=[...document.querySelectorAll('[data-tier]')];
  const prefix='hao-break-v1-';
  const cache=new Map();
  const read=key=>{try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return null}};
  function write(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{}}
  const themes=[
    ['Winter Lights','#254868','#afccdf','#e9b967','lantern'],
    ['Frost Patterns','#466b83','#d5e9f1','#ffd390','snowflake','sun'],
    ['Love Letters','#814c63','#e6c9d2','#f9b998','heart'],
    ['Lanterns in Bloom','#865679','#eed1dc','#ffd484','lantern'],
    ['April Showers','#315975','#accfcf','#fad785','raindrop','sun'],
    ['Wildflower Trails','#426958','#accab6','#ffcf7c','flower'],
    ['Midnight Sun','#2c5976','#99cccf','#ffd47b','lantern'],
    ['Blue Skies','#3f74a1','#a7d9e6','#ffd978','sun','moon'],
    ['Shooting Stars','#343865','#b5bdda','#ffe6ac','star'],
    ['Harbor Lights','#376769','#a3c7bd','#f8bf7a','lantern'],
    ['October Nights','#594061','#e8b089','#f8b95a','moon','star'],
    ['Falling Leaves','#934e39','#ebc499','#ffcc68','leaf']
  ];
  const epoch=2026*12+11;
  const seattle=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric'});
  function current(date=new Date()){
    const fields=Object.fromEntries(seattle.formatToParts(date).map(f=>[f.type,f.value]));
    return Math.max(0,12*Number(fields.year)+Number(fields.month)-1-epoch);
  }
  function slug(i){return Math.floor((epoch+i)/12)+'-'+String((epoch+i)%12+1).padStart(2,'0')}
  const monthName=i=>new Date(slug(i)+'-15T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'long',timeZone:'UTC'});
  const title=i=>themes[i%12][0];
  const symbols={
    lantern:'<path d="M8 16c0-3-3-3-3-8a7 7 0 1 1 14 0c0 5-3 5-3 8Z" fill="currentColor"/><path d="M9 19h6m-5 3h4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    star:'<path fill="currentColor" d="m12 1 3.2 7 7.7.9-5.7 5.3 1.6 7.7-6.8-4-6.8 4 1.6-7.7L1 8.9 8.8 8Z"/>',
    heart:'<path fill="currentColor" d="M12 22 3 13C-3 5 7-2 12 5c5-7 15 0 9 8Z"/>',
    leaf:'<path fill="currentColor" d="M4 18Q0 5 22 2q-1 21-16 17l10-11Z"/><path stroke="currentColor" stroke-width="2" d="M2 22 9 15"/>',
    flower:'<g fill="currentColor">'+[0,72,144,216,288].map(a=>'<ellipse cx="12" cy="6" rx="4" ry="5" transform="rotate('+a+' 12 12)"/>').join('')+'</g><circle cx="12" cy="12" r="3" fill="#f6c870"/>',
    raindrop:'<path fill="currentColor" d="M12 1Q4 11 4 15a8 8 0 0 0 16 0Q20 11 12 1"/>',
    moon:'<path fill="currentColor" d="M13 1A11 11 0 1 0 23 15 10 10 0 0 1 13 1"/>',
    sun:'<circle cx="12" cy="12" r="6" fill="currentColor"/><path stroke="currentColor" stroke-width="2" d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    snowflake:'<g stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round">'+[0,60,120,180,240,300].map(a=>'<path transform="rotate('+a+' 12 12)" d="M12 12V1m-3 3 3 3 3-3"/>').join('')+'</g>',
    cross:'<path d="M6 6l12 12M6 18 18 6" stroke="currentColor" stroke-linecap="round" stroke-width="2.4"/>'
  };
  const icon=what=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+symbols[what]+'</svg>';
  function landscape(i){
    const m=i%12, [,ink,haze,gold,mark]=themes[m], night=[0,2,8,10].includes(m);
    const snow=m<2;
    monthly.style.setProperty('--sky',ink);
    monthly.style.setProperty('--mist',haze);
    monthly.style.setProperty('--glow',gold);
    const scatter=Array.from({length:39},(_,j)=>{
      const x=(j*117+19)%440,y=(j*j*7+11*j+9)%106;
      if(m===4)return '<path d="M'+x+' '+y+'l-3 8" stroke="white" opacity=".6"/>';
      if(night || snow)return '<circle cx="'+x+'" cy="'+y+'" r="'+(j%4===0?1.9:.9)+'" fill="#fff" opacity=".8"/>';
      return '';
    }).join('');
    const trees=Array.from({length:17},(_,j)=>{
      const x=j<8?j*14:334+(j-8)*14,y=129+4*Math.sin(j),k=.35+.05*((j*7)%13);
      return '<g transform="translate('+x+' '+y+') scale('+k+')"><path fill="'+ink+'" d="M0-81l-15 29h7l-15 25h9L-29 0h58L14-27h9L8-52h7Z"/>'+(snow?'<path fill="#e4f4fb" d="M0-82l-9 18 9-5 10 6Z"/>':'')+'</g>';
    }).join('');
    const details=Array.from({length:12},(_,j)=>{
      const x=12+36*j,y=19+((j*19)%36);
      if(i%3===0)return '<path d="M'+x+' 0v'+y+'" stroke="'+gold+'" stroke-width=".85"/><rect x="'+(x-4)+'" y="'+y+'" width="8" height="11" rx="3" fill="'+gold+'"/><circle cx="'+x+'" cy="'+(y+5)+'" r="10" fill="'+gold+'" opacity=".16"/>';
      if(i%3===2||m===1)return '<g color="'+(m===1?'white':gold)+'" transform="translate('+x+' '+y+') rotate('+(j*31)+') scale(.45)">'+symbols[mark]+'</g>';
      return '';
    }).join('');
    const city=Array.from({length:16},(_,j)=>{
      const x=133+j*11,y=120-5*(j*7%6);
      return '<path d="M'+x+' 127V'+y+'h10v'+(127-y)+'Z" fill="'+ink+'"/><path stroke="'+gold+'" stroke-width="3" stroke-dasharray="2 5" d="M'+(x+4)+' '+(y+3)+'v'+(122-y)+'"/>';
    }).join('');
    byId('season').innerHTML=`
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${night?ink:haze}"/><stop offset="1" stop-color="${night?haze:'#fff6dd'}"/></linearGradient>
    <clipPath id="vista"><rect width="440" height="176" rx="14"/></clipPath></defs>
    <g clip-path="url(#vista)">
    <rect width="440" height="176" fill="url(#sky)"/>${scatter}
    <circle cx="135" cy="73" r="23" fill="${night?'#fff0c4':gold}"/>
    <path d="M0 91 49 67 102 93 132 82 180 98 238 72 264 79 312 44 364 85 402 67 440 89V140H0Z" fill="${ink}" opacity=".38"/>
    <path d="m267 77 45-33 42 33-33-13 3 9-17-13-15 13 2-8Z" fill="#fff" opacity=".86"/>
    <path fill="${ink}" opacity=".52" d="M0 94 75 83 146 113 191 99 263 117 330 90 440 112V136H0Z"/>
    <g fill="${ink}"><path d="m247 55 2 17 10 3 7 3-13 4q-4 17 5 44h-4l-7-36-6 36h-4q9-29 5-44l-14-4 8-3 9-3Z"/><rect x="238" y="77" width="19" height="2" fill="${gold}"/></g>
    ${city}${trees}<path d="M0 125H440V176H0Z" fill="${ink}"/>
    <g stroke="${haze}" stroke-width="1.5" opacity=".7" stroke-linecap="round"><path d="M0 127h440M7 143h65m42 14h32m37-23h36m22 28h48m29-12h36m-17-13h28m8 22h77m-229-15h40m-198 22h28m85-15h10"/></g>
    <path stroke="${gold}" stroke-width="2" stroke-linecap="round" d="M119 132h33m-24 6h15m-20 6h25m-14 6h5m104-16h8m-5 6h4"/>
    ${details}</g>`;
  }
  let active=-1, tier=0, game, moves, nodes, currentMonth=current();
  const storage=()=>slug(active)+'-'+tier;
  const savedState=(i,t)=>read(slug(i)+'-'+t);
  function persist(){
    write(storage(),{moves,started:moves.at(-1).some((v,j)=>v!==game.fixed[j]),solved:monthly.classList.contains('won')});
  }
  const cellName=(k,n)=>String.fromCharCode(65+k%n)+(1+Math.floor(k/n));
  function configure(){
    const {n,family,fixed,clues,region}=game;
    const [name,,,,a,b]=themes[active%12];
    const goals=[
      'Place lanterns to light every pale square. Light travels horizontally and vertically until it hits a dark wall.',
      'Fill the grid with two symbols. Each row and column needs exactly '+n/2+' of each.',
      'Place one '+a+' in every row, every column and every outlined region.'
    ];
    const rules=[
      ['Each number counts the lanterns touching that wall. Diagonals don’t count.','Lanterns can’t shine on each other. Blank walls only block light.'],
      ['Never place three identical symbols in a row, horizontally or vertically.','The shaded squares are fixed clues.'],
      ['No two marks can touch, even diagonally.','Squares with a dot are off limits.']
    ];
    byId('edition-date').textContent=monthName(active);
    byId('edition-name').textContent=name;
    byId('edition-goal').textContent=goals[family];
    byId('edition-rules').innerHTML=rules[family].map(t=>'<li>'+t+'</li>').join('');
    help.textContent=family===1?'Tap a square to cycle through '+a+', '+b+' and blank.':'Tap to place a '+a+', tap again to mark an ×, and once more to clear.';
    board.style.setProperty('--n',n);
    board.dataset.family=family;
    board.replaceChildren();
    nodes=fixed.map((v,k)=>{
      const cell=document.createElement(v<0?'button':'div');
      const row=Math.floor(k/n),col=k%n;
      if(v<0){
        cell.type='button';
        cell.addEventListener('click',()=>play(k));
        cell.addEventListener('contextmenu',e=>{e.preventDefault();play(k,true)});
        cell.addEventListener('keydown',e=>{
          const jump={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key];
          if(!jump)return;
          e.preventDefault();
          for(let j=k+jump;j>=0 && j<n*n && (Math.abs(jump)>1||Math.floor(j/n)===row);j+=jump){
            if(fixed[j]<0){nodes[j].focus();break}
          }
        });
      }else{
        cell.className='clue';
        if(family===0)cell.textContent=clues[k]??'';
        if(family===2)cell.textContent='•';
      }
      if(region){
        cell.style.setProperty('--zone',['#96bcb0','#9bb3d1','#dbb090','#d498a2','#bab0d9','#cfbf74','#8ccacb','#92bf85','#d68d79','#a7998b'][region[k]]);
        if(col && region[k-1]!==region[k])cell.classList.add('zone-left');
        if(row && region[k-n]!==region[k])cell.classList.add('zone-top');
      }
      board.append(cell);
      return cell;
    });
  }
  function draw(note=''){
    const {n,family,solution,beams,clues,fixed,region}=game;
    const state=moves.at(-1), [, , , ,a,b]=themes[active%12];
    const solved=solution.every((v,k)=>fixed[k]>=0 || state[k]===v || (family!==1 && !v && state[k]<0));
    const marks=state.filter(v=>v===1).length;
    let lit=0,conflict=false;
    nodes.forEach((cell,k)=>{
      const address=cellName(k,n);
      let label='';
      if(family!==1 && fixed[k]>=0){
        label=family===0?'wall '+(clues[k]??''):'blocked';
      } else {
        const symbol=state[k]===1?a:state[k]===0?(b||'cross'):null;
        if(family===0){
          const count=beams[k].filter(t=>state[t]===1).length;
          const clash=count>1 && state[k]===1;
          cell.classList.toggle('lit',count>0);
          cell.classList.toggle('clash',clash);
          if(count)lit++;
          if(clash)conflict=true;
          label=count?'lit, ':'unlit, ';
        }
        if(region)label+='region '+(region[k]+1)+', ';
        if(fixed[k]>=0)label+='fixed ';
        label+=symbol||'empty';
        cell.innerHTML=symbol?icon(symbol):'';
        cell.dataset.mark=symbol||'';
      }
      cell.setAttribute('aria-label',address+', '+label);
    });
    const total=family===0?lit+' / '+game.order.length+' lit':family===1?(n*n-state.filter(v=>v<0).length)+' / '+n*n+' filled':marks+' / '+n+' placed';
    monthly.classList.toggle('won',solved);
    byId('monthly-count').textContent=solved?'Solved ✓':total;
    byId('monthly-undo').disabled=moves.length<2;
    byId('monthly-reset').disabled=state.every((v,i)=>v===fixed[i]);
    byId('monthly-check').disabled=solved;
    status.textContent=solved?(tier?'Solved! You found the unique Expert solution.':'Solved! Ready for the Expert board?'):note || (conflict?'Two lanterns face each other. Move one out of the light.':'');
    help.hidden=!!status.textContent;
  }
  function commit(state,note){
    moves.push(state);
    if(moves.length>180)moves.shift();
    draw(note);persist();
  }
  function play(k,reverse=false){
    const next=moves.at(-1).slice();
    const cycle=reverse?[-1,0,1]:[-1,1,0];
    next[k]=cycle[(cycle.indexOf(next[k])+1)%3];
    commit(next);
  }
  byId('monthly-reset').onclick=()=>commit(game.fixed.slice(),'Board cleared. Undo brings your moves back.');
  byId('monthly-undo').onclick=()=>{if(moves.length>1)moves.pop();draw();persist()};
  byId('monthly-check').onclick=()=>{
    const ok=moves.at(-1).every((v,k)=>v<0||v===game.solution[k]);
    draw(ok?'So far, so good. Every mark fits the solution.':'At least one mark needs changing. Try undoing a move.');
  };
  function loadBoard(i,d){
    active=i;tier=d;
    const id=storage();
    if(!cache.has(id)){
      if(cache.size>5)cache.clear();
      cache.set(id,PuzzleEngine.create(active,tier));
    }
    game=cache.get(id);
    const past=read(id)?.moves;
    moves=Array.isArray(past) && past.length && past.every(row=>Array.isArray(row) && row.length===game.fixed.length &&
      row.every((v,j)=>[-1,0,1].includes(v)&&(game.fixed[j]<0||v===game.fixed[j])))?past:[game.fixed.slice()];
    tiers.forEach((btn,t)=>btn.setAttribute('aria-pressed',String(t===tier)));
    landscape(i);configure();draw();
  }
  function previousTier(i){
    return read(slug(i)+'-tier')===1?1:0;
  }
  function chooseTier(d){
    if(tier===d)return;
    write(slug(active)+'-tier',d);
    loadBoard(active,d);
    history.replaceState(null,'','#puzzle-'+slug(active)+(d?'-expert':''));
  }
  tiers.forEach((btn,d)=>btn.onclick=()=>chooseTier(d));

  const series=byId('edition-list');
  function archiveRow(name,date,target,detail,chosen){
    const link=document.createElement('a');
    link.href=target;
    if(chosen)link.setAttribute('aria-current','true');
    const desc=document.createElement('span'), heading=document.createElement('strong'), sub=document.createElement('small');
    heading.textContent=name;
    sub.textContent=date;
    desc.append(heading,sub);
    const state=document.createElement('small');
    state.textContent=detail;
    link.append(desc,state);
    link.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey)return;
      e.preventDefault();archive.close();go(target);
    };
    series.append(link);
  }
  function listEditions(){
    series.replaceChildren();
    for(let i=currentMonth;i>=0;i--){
      const views=[0,1].map(d=>savedState(i,d));
      const done=views.filter(s=>s?.solved).length;
      const playing=views.some(s=>s?.started);
      const label=done===2?'Both solved':done?(views[1]?.solved?'Expert solved':'Hard solved'):playing?'In progress':'';
      archiveRow(title(i),monthName(i)+(i===currentMonth?' · This month':''),'#puzzle-'+slug(i),label,i===active);
    }
    const caption=document.createElement('h4');
    caption.textContent='Seattle originals';
    series.append(caption);
    archiveRow('Bridges of Puget Sound','Connect the islands','#bridges','Hashi',active===-1);
    archiveRow('One stroke on Puget Sound','Trace the sailboat','#sailboat','Graph puzzle',active===-2);
  }
  function go(hash){
    if(location.hash===hash)route(true);
    else location.hash=hash;
  }
  byId('archive-open').onclick=()=>{listEditions();archive.showModal();series.scrollTop=0};
  byId('archive-close').onclick=()=>archive.close();
  archive.onclick=e=>{
    if(e.target!==archive)return;
    const r=archive.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)archive.close();
  };
  byId('latest').onclick=()=>go('#puzzle');
  const isPuzzle=()=>/^#(bridges|expert|sailboat|puzzle(?:-\d{4}-\d{2}(?:-expert)?)?)$/.test(location.hash);
  function route(scroll){
    const hash=location.hash;
    let index=currentMonth;
    const ref=hash.match(/^#puzzle-(\d{4})-(0[1-9]|1[0-2])(-expert)?$/);
    if(ref){
      const id=12*Number(ref[1])+Number(ref[2])-1-epoch;
      if(id>=0&&id<=currentMonth)index=id;
    }
    if(hash==='#sailboat')index=-2;
    if(hash==='#bridges'||hash==='#expert')index=-1;
    byId('boat-edition').hidden=index!==-2;
    byId('bridge-edition').hidden=index!==-1;
    monthly.hidden=index<0;
    byId('latest').hidden=index===currentMonth;
    if(index>=0)loadBoard(index,ref?.[3]?1:previousTier(index));
    else active=index;
    root.hidden=false;
    if(scroll)root.scrollIntoView({behavior:'instant',block:'start'});
  }
  function refreshMonth(){
    const now=current();
    if(now===currentMonth)return;
    const follow=active===currentMonth && !moves?.at(-1).some((v,j)=>v!==game.fixed[j]) &&
      (location.hash==='#puzzle'||!isPuzzle());
    currentMonth=now;
    if(follow)route(false);
    byId('latest').hidden=active===currentMonth;
    if(archive.open)listEditions();
  }
  window.addEventListener('hashchange',()=>{if(isPuzzle())route(true)});
  window.addEventListener('load',()=>{if(isPuzzle())root.scrollIntoView({behavior:'instant'})});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshMonth()});
  setInterval(refreshMonth,60000);
  route(false);
})();
