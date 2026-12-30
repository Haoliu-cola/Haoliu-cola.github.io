(() => {
  const section = document.getElementById('boat-edition');
  const scene = section.querySelector('.sail-scene');
  const status = document.getElementById('sail-status');
  const undo = document.getElementById('sail-undo');
  const reset = document.getElementById('sail-reset');
  const hint = document.getElementById('sail-hint');
  const points = [
    [92,167,'Left end'], [183,76,'Left sail tip'], [228,167,'Center'],
    [228,32,'Mast top'], [364,167,'Right end'], [314,222,'Lower right'], [142,222,'Lower left']
  ];
  const edges = [[0,1],[1,2],[2,3],[3,4],[4,2],[2,0],[0,6],[6,5],[5,4]];
  const path = [];
  const lines = edges.map(([a,b]) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1',points[a][0]);
    line.setAttribute('y1',points[a][1]);
    line.setAttribute('x2',points[b][0]);
    line.setAttribute('y2',points[b][1]);
    document.getElementById('sail-lines').append(line);
    return line;
  });
  const nodes = points.map(([x,y,name],i) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.style.left = (100*x/504)+'%';
    node.style.top = (100*y/270)+'%';
    node.setAttribute('aria-label',name);
    node.addEventListener('click',() => select(i));
    scene.append(node);
    return node;
  });

  function edge(a,b) {
    return edges.findIndex(([u,v]) => (u===a && v===b) || (u===b && v===a));
  }
  function taken() {
    return new Set(path.slice(1).map((v,i) => edge(path[i],v)));
  }
  function choices(at, used) {
    if(at===undefined) return points.map((_,i)=>i);
    return edges.flatMap(([a,b],i)=>used.has(i) ? [] : a===at ? [b] : b===at ? [a] : []);
  }
  // A hint should lead to a full trail even after an unexpected first move.
  function continuation(at, used) {
    if(used.size===edges.length) return [];
    for(const next of choices(at,used)){
      const remaining = new Set(used);
      if(at!==undefined) remaining.add(edge(at,next));
      const tail = continuation(next,remaining);
      if(tail) return [next,...tail];
    }
    return null;
  }
  function render(message='', suggested=-1) {
    try {localStorage.setItem('hao-boat-path',JSON.stringify(path))} catch {}
    const used = taken(), at = path.at(-1);
    const done = used.size===edges.length;
    const moves = choices(at,used);
    lines.forEach((l,i)=>l.classList.toggle('traced',used.has(i)));
    nodes.forEach((n,i)=>{
      n.classList.toggle('visited',path.includes(i));
      n.classList.toggle('current',at===i);
      n.classList.toggle('suggested',i===suggested);
      n.setAttribute('aria-label',points[i][2]+(i===at?', current dot':i===suggested?', suggested':moves.includes(i)?', available':''));
    });
    section.classList.toggle('solved',done);
    undo.disabled=reset.disabled=!path.length;
    hint.disabled=done;
    if(done) {
      status.textContent='You found an Euler trail! Only the two ends of the boat meet an odd number of lines, so you have to start at one and finish at the other.';
    } else if(!path.length) {
      status.textContent=message || 'Pick a starting dot, then tap or drag between connected dots.';
    } else {
      const next = moves.length ? 'Continue from the highlighted dot.' : 'Dead end. Undo a step or try a hint.';
      status.textContent=used.size+' of '+edges.length+' lines. '+(message || next);
    }
  }
  function select(i) {
    if(path.length>edges.length || path.at(-1)===i) return;
    if(path.length){
      const id=edge(path.at(-1),i);
      if(id<0) return render('Choose a dot connected to the current one.');
      if(taken().has(id)) return render('Already traced. Choose a different line or undo.');
    }
    path.push(i);
    render();
  }
  undo.onclick=()=>{path.pop();render()};
  reset.onclick=()=>{path.length=0;render()};
  hint.onclick=()=>{
    const route = continuation(path.at(-1),taken());
    if(!route) return render('No solution from here. Undo a move or restart at either end of the boat.');
    const next=route[0];
    render((path.length?'Try the ':'Start at the ')+points[next][2].toLowerCase()+'.',next);
  };

  // Capture drags only when they start on a dot. Scrolling elsewhere stays native.
  let drag = null;
  scene.addEventListener('pointerdown',e=>{
    const i=nodes.indexOf(e.target);
    if(i<0 || !e.isPrimary || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:i,moved:false};
    scene.setPointerCapture(e.pointerId);
  });
  function follow(e) {
    if(drag?.id!==e.pointerId) return;
    if(!drag.moved){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
      drag.moved=true;
      select(drag.start);
    }
    const box=scene.getBoundingClientRect();
    const i=points.findIndex(([x,y])=>Math.hypot(e.clientX-box.left-x*box.width/504,e.clientY-box.top-y*box.height/270)<21);
    if(i>=0 && i!==path.at(-1) && choices(path.at(-1),taken()).includes(i)) select(i);
  }
  scene.addEventListener('pointermove',follow);
  scene.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId) return;
    follow(e);
    if(!drag.moved) select(drag.start);
    drag=null;
  });
  scene.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId) drag=null});
  try {
    const saved=JSON.parse(localStorage.getItem('hao-boat-path'));
    if(Array.isArray(saved) && saved.length<=edges.length+1){
      for(const i of saved){
        if(!choices(path.at(-1),taken()).includes(i)) break;
        path.push(i);
      }
    }
  } catch {}
  render();
})();
