const e=require('../assets/homepage/puzzle-engine.js'),assert=require('assert')
const layouts=new Set()
let worst=0,id=0
for(let i=0;i<600;i++)for(let d of [0,1]){
 const t=Date.now(),p=e.create(i,d)
 assert(p,'no board '+i+' '+d)
 const {count,solution}=e.solve(p)
 assert.equal(count,1)
 const sig=JSON.stringify([p.fixed,p.clues,p.region])
 assert(!layouts.has(sig),'repeated puzzle '+i)
 layouts.add(sig)
 assert(solution.every((v,j)=>(v===0||v===1) && (p.fixed[j]<0||p.fixed[j]===v)))
 for(const [indices,min,max] of p.rules){
   const total=indices.reduce((v,j)=>v+solution[j],0)
   assert(total>=min && total<=max)
 }
 if(Date.now()-t>worst){worst=Date.now()-t;id=i}
 if(i%100===99 && d)console.log(i+1,'months, distinct unique boards:',layouts.size,'worst ms',worst,id)
}
