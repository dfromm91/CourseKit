export default function plane({guard,matrixView}){
 const names={combine:'Linear combination',map:'Linear transformation',project:'Orthogonal projection'}
 const pair=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=5)
 const fmt=x=>String(+x.toFixed(4)).replace('-','−')
 const point=v=>'('+v.map(fmt).join(', ')+')'
 const scale=(v,k)=>v.map(n=>n*k)
 const add=(a,b)=>a.map((n,i)=>n+b[i])
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
 const det=(a,b)=>a[0]*b[1]-a[1]*b[0]
 function compute(c,[x,y]){
   const {mode,u,v}=c
   if(mode==='combine'){
     const a=scale(u,x),b=scale(v,y)
     return {a,b,out:add(a,b),metric:'Column determinant '+fmt(det(u,v))}
   }
   if(mode==='project'){
     const a=[x,y],factor=dot(a,u)/dot(u,u),out=scale(u,factor),b=add(a,scale(out,-1))
     return {a,b,out,metric:'Projection coefficient '+fmt(factor)+' · residual length '+fmt(Math.hypot(...b))}
   }
   const a=[x,y],out=[dot(u,a),dot(v,a)],b=[u[0]+u[1],v[0]+v[1]]
   const ratio=dot(a,a)?Math.hypot(...out)/Math.hypot(...a):null
   return {a,b,out,metric:'det A = '+fmt(det(u,v))+' · length ratio '+(ratio===null?'undefined at zero':fmt(ratio))}
 }
 function draw(c,state){
   const {a,b,out}=state,{u,v,mode}=c
   const map=mode==='map',project=mode==='project'
   const e=[u[0],v?.[0]],f=[u[1],v?.[1]]
   const bound=Math.max(4,...[a,b,out,...(map?[e,f,[Math.hypot(...u),Math.hypot(...v)]]:[])].flat().map(Math.abs))
   const tick=bound<=6?1:bound<=12?2:bound<=30?5:10
   const limit=Math.ceil(bound/tick)*tick,k=136/limit
   const xy=([x,y])=>[174+x*k,174-y*k]
   const pt=p=>xy(p).join(',')
   const zero=[0,0]
   const path=(points,ink,w,dash='',fill='none')=>'<polyline points="'+points.map(pt).join(' ')+'" stroke="'+ink+'" fill="'+fill+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
   const segment=(p,q,ink,w=1.5,dash='')=>path([p,q],ink,w,dash)
   function arrow(start,end,ink,w){
     const [x,y]=xy(end),[x0,y0]=xy(start),angle=Math.atan2(y-y0,x-x0)*180/Math.PI
     if(Math.hypot(x-x0,y-y0)<2)return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+ink+'"/>'
     return segment(start,end,ink,w)+'<path d="M0 0 L-10 -5 L-8 0 L-10 5Z" transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+ink+'"/>'
   }
   const blue='var(--vector-a)',gold='var(--vector-b)',green='var(--vector-out)'
   let g=''
   for(let i=-limit;i<=limit;i+=tick){
     const ink=i?'var(--line)':'var(--tone)',w=i ? .75 : 1.4
     g+=segment([i,-limit],[i,limit],ink,w)+segment([-limit,i],[limit,i],ink,w)
     if(i)g+='<text x="'+xy([i,0])[0]+'" y="329">'+fmt(i)+'</text><text x="19" y="'+(xy([0,i])[1]+4)+'">'+fmt(i)+'</text>'
   }
   g+='<text x="328" y="178">x</text><text x="174" y="23">y</text>'
   if(map){
     g+=path([zero,[1,0],[1,1],[0,1],zero],blue,2,'4 3')
     g+=path([zero,e,b,f,zero],gold,2,'','var(--wash)')
     const ellipse=Array.from({length:97},(_,i)=>{
       const z=[Math.cos(i*Math.PI/48),Math.sin(i*Math.PI/48)]
       return [dot(u,z),dot(v,z)]
     })
     g+='<circle cx="174" cy="174" r="'+k+'" fill="none" stroke="'+blue+'" stroke-dasharray="3 3"/>'+path(ellipse,gold,1.6,'4 2')
   }else if(project){
     const end=scale(u,limit/Math.max(...u.map(Math.abs)))
     g+=segment(scale(end,-1),end,'var(--tone)',2,'4 3')+arrow(out,a,gold,3)
   }else{
     g+=segment(a,out,gold,2,'4 3')+segment(b,out,blue,2,'4 3')+arrow(zero,b,gold,3.4)
   }
   return g+arrow(zero,a,blue,4.5)+arrow(zero,out,green,2.8)
 }
 return {
   id:'math.plane',version:1,summary:'Explore a combination, a 2D map or a perpendicular projection.',
   fields:['mode','u','v','start'],
   usage:'Use mode combine (u,v are vectors), map (u,v are matrix rows) or project (only u, a nonzero direction). Supply start as two initial slider values. Pairs use integers or halves in [−5,5], matrix rows also allow thousandths. Include a prediction prompt.',
   validate(c){
     const half=v=>pair(v)&&v.every(n=>Number.isInteger(n*2))
     const row=v=>pair(v)&&v.every(n=>Math.round(n*1000)/1000===n)
     guard(half(c.start)&&Object.hasOwn(names,c.mode)&&typeof c.mode==='string','expected a plane mode and two initial half steps within ±5')
     guard(c.mode==='map'?row(c.u)&&row(c.v):half(c.u)&&(c.mode==='project'?dot(c.u,c.u)>0&&c.v===undefined:half(c.v)),'check two-component vectors and projection direction')
   },
   compute,
   mount(c,box){
     const map=c.mode==='map',project=c.mode==='project'
     const labels=map?['Input','Image']:project?['Input','Residual','Projection']:['a u','b v','Sum']
     const params=map?'A = '+matrixView([c.u,c.v]):'u = '+point(c.u)+(project?'':'  ·  v = '+point(c.v))
     const controls=(map||project?['x','y']:['a','b']).map((n,i)=>'<label>'+n+' <input type="range" min="-5" max="5" step="0.5" value="'+c.start[i]+'"><b></b></label>').join('')
     box.innerHTML='<h3>'+names[c.mode]+'</h3><div class="plane"><svg viewBox="0 0 348 348" role="img" aria-label="Coordinate plane. Exact inputs and computed coordinates follow."></svg><div><div class="plane-params">'+params+'</div>'+controls+'<output aria-live="polite"></output><button type="button">Reset</button></div></div><small>'+(map?'Dashed blue outlines show the unit square and circle. The amber shapes show their images. ':'')+'Axes rescale together. Values rounded to four decimal places.</small>'
     const sliders=[...box.querySelectorAll('input')],numbers=box.querySelectorAll('b')
     function update(){
       const input=sliders.map((s,i)=>{numbers[i].textContent=fmt(+s.value);return +s.value})
       const state=compute(c,input),{a,b,out,metric}=state
       box.querySelector('svg').innerHTML=draw(c,state)
       box.querySelector('output').innerHTML=(map?[a,out]:[a,b,out]).map((p,i)=>'<span>'+labels[i]+' '+point(p)+'</span>').join('')+'<small>'+metric+'</small>'
     }
     sliders.forEach(s=>s.oninput=update)
     box.querySelector('button').onclick=()=>{sliders.forEach((s,i)=>s.value=c.start[i]);update()}
     update()
   },
   example:{config:{mode:'map',u:[2,1],v:[0,1],start:[1,1],prompt:'Predict the image of (0, 1). Move the sliders and check.'},invalid:{u:[0,0,0]}}
 }
}
