export default function trace({guard,whole,isText,esc}){
  const bound=n=>whole(n,-1000000,1000000)
  function simulate(a){
    const state=a.initial.slice(),rows=[]
    for(const [op,i,v] of a.steps){
      const value=op==='copy'||op==='add-from'?state[v]:v
      state[i]=op==='set'||op==='copy'?value:op==='add'||op==='add-from'?state[i]+value:state[i]*value
      guard(bound(state[i]),'trace state exceeds integer bounds')
      rows.push(state.slice())
    }
    return rows
  }
  const shown=(a,step)=>{
    const [op,i,v]=step,src=a.names[i],value=op==='copy'||op==='add-from'?a.names[v]:v
    return src+' ← '+(op==='set'||op==='copy'?value:src+(op==='multiply'?' × ':' + ')+value)
  }
  const expected=a=>simulate(a).flatMap((row,i)=>a.inspect[i].map(j=>String(row[j])))
  return {
    id:'process.trace',version:1,summary:'Trace bounded integer state updates; compute expected intermediate states, not answer keys.',
    fields:['names','initial','steps','inspect'],
    authoring:{tags:['programming','math','engineering','finance'],usage:'names: 1–6 distinct state labels; initial: aligned integers ±1,000,000. steps: 1–12 [op, targetIndex, value] triples. op set/add/multiply takes bounded integer; copy/add-from takes source state index (uses current state). inspect: one nonempty distinct index array per step, total ≤40 cells. Each row asks for selected states AFTER its operation. No code or arbitrary expressions.'},
    validate(a){
      guard(Array.isArray(a.names)&&whole(a.names.length,1,6)&&a.names.every(s=>isText(s)&&s.length<=24)&&new Set(a.names).size===a.names.length&&Array.isArray(a.initial)&&a.initial.length===a.names.length&&a.initial.every(bound),'invalid state labels or initial state')
      const index=i=>whole(i,0,a.names.length-1)
      guard(Array.isArray(a.steps)&&whole(a.steps.length,1,12)&&a.steps.every(s=>Array.isArray(s)&&s.length===3&&index(s[1])&&(['set','add','multiply'].includes(s[0])?bound(s[2]):['copy','add-from'].includes(s[0])&&index(s[2]))),'invalid state operation')
      guard(Array.isArray(a.inspect)&&a.inspect.length===a.steps.length&&a.inspect.every(xs=>Array.isArray(xs)&&xs.length&&xs.every(index)&&new Set(xs).size===xs.length)&&a.inspect.flat().length<=40,'inspect selected state indices after every step')
      simulate(a)
    },
    reference:expected,
    render(a,box){
      box.innerHTML='<p>Initial state: '+a.names.map((n,i)=>esc(n)+' = '+a.initial[i]).join(' · ')+'</p>'+
       a.steps.map((s,i)=>'<fieldset class="trace-step"><legend>'+esc(shown(a,s))+'</legend>'+a.inspect[i].map(j=>'<label class="row">'+esc(a.names[j])+' after step '+(i+1)+'<input class="answer" inputmode="numeric" maxlength="16"></label>').join('')+'</fieldset>').join('')
      return ()=>[...box.querySelectorAll('input')].map(n=>n.value)
    },
    grade(a,v){
      const want=expected(a)
      if(!Array.isArray(v)||v.length!==want.length)return false
      const n=want.filter((x,i)=>typeof v[i]==='string'&&v[i].length<=16&&/^[+-]?\d+$/.test(v[i].trim())&&Number(v[i])===Number(x)).length
      return {score:n/want.length,feedback:n+' of '+want.length+' state values correct. Work from the previous row.'}
    },
    example:{task:{q:'Trace the state after each operation.',names:['count','total'],initial:[2,3],steps:[['add',0,1],['add-from',1,0],['multiply',1,2]],inspect:[[0],[1],[0,1]],why:'The updated count is used before total doubles.'},accept:[['3','6','3','12']],reject:[['3','5','3','10'],['3','6'],null],invalid:{steps:[['eval',0,1]]}}
  }
}
