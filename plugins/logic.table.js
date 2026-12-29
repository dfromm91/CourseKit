export default function truthTable({guard,esc}){
  const symbols={not:'¬',and:'∧',or:'∨',xor:'⊕',implies:'→',iff:'↔'}
  const binary=(op,l,r)=>op==='and'?l&&r:op==='or'?l||r:op==='xor'?l!==r:op==='implies'?!l||r:l===r
  function check(a){
    guard(Array.isArray(a.variables)&&a.variables.length>=1&&a.variables.length<=4&&
      a.variables.every(v=>typeof v==='string'&&/^[a-z]$/.test(v))&&new Set(a.variables).size===a.variables.length,'use 1–4 distinct lowercase variable letters')
    guard(Array.isArray(a.expr)&&a.expr.length>0&&a.expr.length<=32,'expected bounded postfix expression')
    let n=0
    for(const t of a.expr){
      if(a.variables.includes(t)||typeof t==='boolean')n++
      else if(t==='not')guard(n>=1,'not needs one operand')
      else {guard(typeof t==='string'&&Object.hasOwn(symbols,t)&&n>=2,'binary operator needs two operands');n--}
    }
    guard(n===1,'expression must produce one result')
  }
  function evaluate(a,values){
    const stack=[]
    for(const t of a.expr){
      if(typeof t==='boolean')stack.push(t)
      else if(a.variables.includes(t))stack.push(values[a.variables.indexOf(t)])
      else if(t==='not')stack.push(!stack.pop())
      else {const r=stack.pop(),l=stack.pop();stack.push(binary(t,l,r))}
    }
    return stack[0]
  }
  function rows(a){
    return Array.from({length:2**a.variables.length},(_,i)=>a.variables.map((_,j)=>!(i&(1<<(a.variables.length-1-j)))))
  }
  function formula(a){
    const stack=[]
    for(const t of a.expr){
      if(typeof t==='boolean')stack.push(t?'T':'F')
      else if(a.variables.includes(t))stack.push(t)
      else if(t==='not')stack.push('¬'+stack.pop())
      else {const r=stack.pop(),l=stack.pop();stack.push('('+l+' '+symbols[t]+' '+r+')')}
    }
    return stack[0]
  }
  const answer=a=>rows(a).map(row=>evaluate(a,row))
  return {
    id:'logic.table',version:1,summary:'Complete a bounded Boolean truth table. Values are computed from a safe postfix expression.',
    fields:['variables','expr'],validate:check,reference:answer,
    render(a,box){
      const vals=rows(a)
      box.innerHTML='<div class="trace"><table><caption>'+esc(formula(a))+'</caption><thead><tr>'+
        a.variables.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+
        '<th scope="col">Result</th></tr></thead><tbody>'+
        vals.map((row,i)=>'<tr>'+row.map(v=>'<td>'+(v?'T':'F')+'</td>').join('')+
          '<td><select aria-label="Result for '+esc(a.variables.map((v,j)=>v+'='+ (row[j]?'true':'false')).join(', '))+
          '"><option value="">Choose</option><option value="T">True</option><option value="F">False</option></select></td></tr>').join('')+'</tbody></table></div>'
      return ()=>[...box.querySelectorAll('select')].map(x=>x.value==='T'?true:x.value==='F'?false:null)
    },
    grade(a,got){
      const want=answer(a)
      if(!Array.isArray(got)||got.length!==want.length||got.some(v=>v!==true&&v!==false))
        return {score:0,feedback:'Choose true or false for each row.'}
      const first=want.findIndex((v,i)=>v!==got[i])
      return first===-1?true:{score:want.filter((v,i)=>v===got[i]).length/want.length,
        feedback:'Recheck row '+(first+1)+'. Evaluate the innermost connective first.'}
    },
    example:{task:{q:'Evaluate p implies q.',variables:['p','q'],expr:['p','q','implies'],why:'Only T, F fails.'},
      accept:[[true,false,true,true]],reject:[[true,true,true,true],[true,null,true,true],[]],invalid:{expr:['p','and']}}
  }
}
