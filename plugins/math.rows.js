export default function rows({guard,whole,matrixView}){
 // Exact rational arithmetic on at most three equations in three unknowns.
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)
 function frac(n,d=1){
   guard(Number.isSafeInteger(n)&&Number.isSafeInteger(d)&&d!==0,'row arithmetic exceeded its bounds')
   const g=gcd(n,d)*Math.sign(d)
   return [n/g,d/g]
 }
 const mul=([a,b],[c,d])=>frac(a*c,b*d)
 const sum=([a,b],[c,d])=>frac(a*d+c*b,b*d)
 const fmt=([n,d])=>d===1?String(n):n+'/'+d
 function compute({rows}){
   const a=rows.map(r=>r.map(n=>frac(n))),steps=[]
   const save=(label,row=-1)=>steps.push({label,row,grid:a.map(r=>r.map(fmt))})
   save('Start with the augmented matrix. The final column holds the constants.')
   let i=0
   for(let j=0;j<a[0].length-1&&i<a.length;j++){
     const p=a.findIndex((r,k)=>k>=i&&r[j][0]!==0)
     if(p===-1){save('Column '+(j+1)+' has no available pivot. Move right.');continue}
     if(i!==p){[a[i],a[p]]=[a[p],a[i]];save('Swap rows '+(i+1)+' and '+(p+1)+'.',i)}
     const [n,d]=a[i][j]
     if(n!==d){
       const factor=frac(d,n)
       a[i]=a[i].map(v=>mul(factor,v))
       save('Multiply row '+(i+1)+' by '+fmt(factor)+' to make a unit pivot.',i)
     }
     a.forEach((r,k)=>{
       if(k===i||!r[j][0])return
       const factor=frac(-r[j][0],r[j][1])
       a[k]=r.map((v,t)=>sum(v,mul(factor,a[i][t])))
       save('R'+(k+1)+' ← R'+(k+1)+' + ('+fmt(factor)+') R'+(i+1)+'. Clear column '+(j+1)+'.',k)
     })
     i++
   }
   const bad=a.some(r=>r.slice(0,-1).every(([n])=>!n)&&r.at(-1)[0])
   const free=a[0].length-1-i
   save(bad?'A zero left side equals a nonzero constant. No solution.':free?'Consistent with '+free+' free variable'+(free===1?'':'s')+'. Infinitely many real solutions.':'Every variable has a pivot. The final column gives the unique solution.')
   return steps
 }
 return {
   id:'math.rows',version:1,summary:'Step through exact row reduction of an augmented linear system.',
   fields:['rows'],usage:'rows is an augmented matrix with 1–3 rows and 2–4 columns of integers within ±30. Last column holds the constants. Include a prediction prompt.',
   validate(c){
     guard(Array.isArray(c.rows)&&whole(c.rows.length,1,3)&&c.rows.every(r=>Array.isArray(r)&&whole(r.length,2,4)&&r.length===c.rows[0].length&&r.every(n=>whole(n,-30,30))),'check the augmented matrix dimensions and integer range')
     compute(c)
   },
   compute,
   mount(c,box){
     const steps=compute(c)
     let i=0
     box.innerHTML='<h3>Row reduction</h3><div class="row-stage" aria-live="polite"></div><div class="row"><button type="button">← Back</button><button type="button">Reset</button><button class="primary" type="button">Next step →</button></div>'
     const [back,reset,next]=box.querySelectorAll('button')
     function update(){
       const {grid,label,row}=steps[i],stage=box.querySelector('.row-stage')
       stage.innerHTML='<small>Step '+(i+1)+' of '+steps.length+'</small><div>'+matrixView(grid)+'</div><div>'+label+'</div>'
       if(row>=0)stage.querySelectorAll('.matrix-row')[row].classList.add('changed')
       back.disabled=reset.disabled=i===0
       next.disabled=i===steps.length-1
     }
     back.onclick=()=>{if(i>0)i--;update()}
     next.onclick=()=>{if(i<steps.length-1)i++;update()}
     reset.onclick=()=>{i=0;update()}
     update()
   },
   example:{config:{rows:[[1,2,5],[3,4,11]],prompt:'Predict the second row after eliminating its first entry.'},invalid:{rows:[[1],[1,2]]}}
 }
}
