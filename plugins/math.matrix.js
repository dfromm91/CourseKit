export default function matrix({guard,whole,matrixView}){
 // At 4x4, even the sum of 24 determinant terms is at most 24 × 1000^4.
 const valid=m=>Array.isArray(m)&&whole(m.length,1,4)&&m.every(r=>Array.isArray(r)&&
   whole(r.length,1,4)&&r.length===m[0].length&&r.every(n=>whole(n,-1000,1000)))
 const transpose=m=>m[0].map((_,j)=>m.map(row=>row[j]))
 const det=m=>m.length===1?m[0][0]:m[0].reduce((s,n,j)=>
   s+(j%2?-1:1)*n*det(m.slice(1).map(row=>row.filter((_,k)=>k!==j))),0)
 function reference({op,left,right}){
   if(op==='transpose')return transpose(left)
   if(op==='determinant')return [[det(left)]]
   const cols=transpose(right)
   return left.map(row=>cols.map(col=>row.reduce((s,n,k)=>s+n*col[k],0)))
 }
 const matches=(x,n)=>x===n||typeof x==='string'&&x.length<=18&&/^[+-]?\d+$/.test(x.trim().replace(/^−/,'-'))&&Number(x.trim().replace(/^−/,'-'))===n
 return {
   id:'math.matrix',version:1,summary:'Calculate the entries of a transpose, matrix product or determinant.',
   fields:['op','left','right'],
   authoring:{tags:['math','engineering'],usage:'op is product, transpose or determinant. left is a rectangular array of 1–4 rows and 1–4 columns of integers from −1000 to 1000. Only product takes right, with one row per left column. Use a single column for a vector. Determinant requires square input. Exact integer result computed automatically, including a 1×1 grid for a determinant. Omit answer.'},
   validate(a){
     guard(['product','transpose','determinant'].includes(a.op)&&valid(a.left),'use a 1–4 by 1–4 integer matrix, entries within ±1000')
     guard(a.op==='product'?valid(a.right)&&a.left[0].length===a.right.length:a.right===undefined,'check product dimensions or omit right for a unary operation')
     guard(a.op!=='determinant'||a.left.length===a.left[0].length,'determinant requires a square matrix')
     guard(a.answer===undefined,'matrix results are computed automatically')
   },
   reference,
   render(a,box){
     const m=matrixView(a.left)
     const expr=a.op==='product'?m+' × '+matrixView(a.right):a.op==='transpose'?m+'ᵀ':'det '+m
     const shape=reference(a)
     box.innerHTML='<small>Enter one integer in each cell.</small><div class="matrix-eqn">'+expr+' = '+matrixView(shape,true)+'</div>'
     return ()=>[...box.querySelectorAll('.matrix-cell')].reduce((rows,el,i)=>{
       if(!el.value.trim())throw Error('Fill every matrix cell.')
       if(i%shape[0].length===0)rows.push([])
       rows.at(-1).push(el.value)
       return rows
     },[])
   },
   grade(a,v){
     const key=reference(a)
     if(!Array.isArray(v)||v.length!==key.length||!key.every((r,i)=>Array.isArray(v[i])&&v[i].length===r.length))return false
     let hits=0,first
     key.forEach((r,i)=>r.forEach((n,j)=>{
       if(matches(v[i][j],n))hits++
       else first??='Check row '+(i+1)+', column '+(j+1)+'.'
     }))
     return first?{score:hits/(key.length*key[0].length),feedback:first}:true
   },
   example:{
     task:{q:'Apply the linear map to the column vector.',op:'product',left:[[2,1],[0,-1]],right:[[3],[2]],why:'Take each row’s dot product with the column.'},
     accept:[[[8],[-2]],[['+08'],['−2']]],reject:[[[8],[2]],[[8,-2]],null],invalid:{right:[[3]]}
   }
 }
}
