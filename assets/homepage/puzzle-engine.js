// The versioned seed keeps a given month's puzzle identical across visits.
// Each family reduces to placing binary marks subject to sums over sets of cells.
const PuzzleEngine = (() => {
  const range = n => Array.from({length:n}, (_,i)=>i);
  function randomSequence(seed) {
    let x = seed;
    return () => {
      x = (Math.imul(1664525,x) + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const out = list.slice();
    for(let i=out.length-1; i>0; i--){
      const j = Math.floor(rand()*(i+1));
      [out[i],out[j]] = [out[j],out[i]];
    }
    return out;
  }
  function grid(n){
    const cells=range(n*n), axes=range(n);
    const lines=axes.map(r=>axes.map(c=>r*n+c)).concat(axes.map(c=>axes.map(r=>r*n+c)));
    function neighbors(i){
      return [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0 && j<n*n);
    }
    return {n,cells,lines,neighbors};
  }
  // Propagate upper/lower bounds; count at most two solutions for uniqueness.
  function solve({fixed,rules,order},limit=2,prefer=[]) {
    let count=0, solution, branches=0;
    function search(state){
      if(count>=limit) return;
      let changed;
      do {
        changed=false;
        for(const [set,min,max] of rules){
          let sum=0, open=0;
          for(const i of set) {
            if(state[i]<0) open++;
            else sum+=state[i];
          }
          if(sum>max || sum+open<min) return;
          if(open && (sum===max || sum+open===min)){
            const forced=sum===max?0:1;
            for(const i of set) if(state[i]<0) state[i]=forced;
            changed=true;
          }
        }
      } while(changed);
      const k=order.find(i=>state[i]<0);
      if(k===undefined){count++;solution=state;return}
      branches++;
      for(const value of prefer[k]===0?[0,1]:[1,0]){
        const child=state.slice();
        child[k]=value;
        search(child);
        if(count>=limit) break;
      }
    }
    search(fixed.slice());
    return {count,solution,branches};
  }
  function lights(g,rand){
    const {cells,neighbors,lines}=g;
    const walls=cells.filter(()=>rand()<.27);
    const floor=cells.filter(i=>!walls.includes(i));
    const beams=cells.map(i=>[i]),rules=[];
    for(const line of lines){
      let group=[];
      for(const k of [...line,-1]){
        if(k>=0 && !walls.includes(k)){group.push(k);continue}
        if(group.length>1){
          rules.push([group,0,1]);
          for(const i of group) beams[i].push(...group.filter(j=>i!==j));
        }
        group=[];
      }
    }
    for(const i of floor) rules.push([beams[i],1,beams[i].length]);
    const bulbs=new Set();
    for(const i of shuffle(floor,rand)) if(!beams[i].some(j=>bulbs.has(j))) bulbs.add(i);
    const fixed=cells.map(i=>walls.includes(i)?0:-1);
    const puzzle={fixed,rules,order:floor,beams,walls,clues:{}};
    const base=rules.length;
    for(const i of walls){
      const near=neighbors(i).filter(j=>fixed[j]<0);
      const count=near.filter(j=>bulbs.has(j)).length;
      puzzle.clues[i]=count;
      rules.push([near,count,count,i]);
    }
    if(solve(puzzle).count!==1)return;
    for(const i of shuffle(walls,rand)){
      const k=rules.findIndex((r,j)=>j>=base && r[3]===i);
      if(k<0)continue;
      const [clue]=rules.splice(k,1);
      if(solve(puzzle).count===1) delete puzzle.clues[i];
      else rules.push(clue);
    }
    return puzzle;
  }
  function balance({n,cells,lines},rand){
    const rules=[];
    for(const line of lines){
      rules.push([line,n/2,n/2]);
      for(let i=0;i<n-2;i++) rules.push([line.slice(i,i+3),1,2]);
    }
    const puzzle={fixed:cells.map(()=>-1),order:shuffle(cells,rand),rules};
    puzzle.fixed=solve(puzzle,1,cells.map(()=>rand()<.5?0:1)).solution;
    puzzle.order=cells;
    for(const i of shuffle(cells,rand)){
      const val=puzzle.fixed[i];
      puzzle.fixed[i]=-1;
      if(solve(puzzle).count!==1)puzzle.fixed[i]=val;
    }
    return puzzle;
  }
  function regions({n,cells,lines,neighbors},rand){
    const rules=lines.map(line=>[line,1,1]);
    for(const i of cells)if(i%n<n-1 && i<n*(n-1))rules.push([[i,i+1,i+n,i+n+1],0,1]);
    const puzzle={fixed:cells.map(()=>-1),order:shuffle(cells,rand),rules};
    const marks=solve(puzzle,1).solution;
    const seeds=cells.filter(i=>marks[i]),groups=seeds.map(i=>[i]);
    const region=cells.map(i=>seeds.indexOf(i));
    const fringe=seeds.map(i=>neighbors(i));
    let remaining=cells.length-n;
    while(remaining){
      const choices=fringe.map((f,i)=>i).filter(i=>fringe[i].length);
      const id=choices[Math.floor(rand()*choices.length)];
      const f=fringe[id],i=f.splice(Math.floor(rand()*f.length),1)[0];
      if(region[i]>=0)continue;
      region[i]=id;
      groups[id].push(i);
      remaining--;
      f.push(...neighbors(i).filter(j=>region[j]<0));
    }
    if(groups.some(list=>list.length<2))return;
    groups.forEach(list=>rules.push([list,1,1]));
    puzzle.region=region;
    puzzle.order=groups.sort((a,b)=>a.length-b.length).flat();
    // A few blocked cells disambiguate regions without giving away a placement.
    const blocked=[];
    for (const i of shuffle(cells.filter(i=>!marks[i]),rand)) {
      if(solve(puzzle).count===1)break;
      puzzle.fixed[i]=0;
      blocked.push(i);
    }
    for(const i of blocked) {
      puzzle.fixed[i]=-1;
      if(solve(puzzle).count!==1)puzzle.fixed[i]=0;
    }
    return puzzle;
  }
  function create(month,level){
    const family=month%3;
    const n=(family===0?9:8)+2*level;
    const g=grid(n);
    const rand=randomSequence(Math.imul(month*2+level+1,2654435761));
    const generate=[lights,balance,regions][family];
    let best;
    for(let trial=0;trial<1000;trial++){
      const p=generate(g,rand);
      if(!p)continue;
      const result=solve(p);
      if(result.count!==1)continue;
      if(!best || best.branches<result.branches)best={...p,...result,n,family};
      if(result.branches>=(level?6:1) || trial>=(family===2?3:family===0?80:3))break;
    }
    return best;
  }
  return {create,solve};
})();
if(typeof module!=='undefined')module.exports=PuzzleEngine;
