export default function pythonLab({guard,whole,isText}){
 // Closed integer interpreter. No host evaluation, modules or property access.
 const bounded=n=>whole(n,-1000000000,1000000000)
 const reserved=new Set('def if else elif for in range return print pass while import from True False None and or not is lambda yield break continue try except finally async await raise class global nonlocal with as del assert'.split(' '))
 const name=s=>/^[a-zA-Z][a-zA-Z0-9_]{0,30}$/.test(s)&&!reserved.has(s)
 const compare=new Set(['==','!=','<','>','<=','>='])
 const precedence=t=>compare.has(t)?1:['+','-'].includes(t)?2:['*','//','%'].includes(t)?3:0
 function parse(source){
  guard(isText(source)&&source.length<=2400,'Write a function of up to 2,400 characters.')
  const lines=source.replaceAll('\r\n','\n').split('\n')
  guard(lines.length<=60,'Use at most 60 lines.')
  const rows=[]
  for(const [i,line] of lines.entries()){
   const text=line.split('#')[0].trimEnd()
   if(!text)continue
   const tokens=text.match(/\/\/|==|!=|<=|>=|\+=|-=|\*=|[a-zA-Z_]\w*|[0-9]+|\S/g)
   guard(!text.includes('\t')&&tokens.length<=80,'Line '+(i+1)+': use spaces and at most 80 tokens.')
   rows.push({tokens,indent:text.length-text.trimStart().length,line:i+1})
  }
  const first=rows[0],h=first?.tokens
  guard(first?.indent===0&&h.length===6&&h[0]==='def'&&name(h[1])&&h[2]==='('&&name(h[3])&&h[4]===')'&&h[5]===':',
   'Start with one function, for example def double(n):')
  let pos=1
  function block(parent,depth){
   const indent=rows[pos]?.indent,out=[]
   guard(depth<=8,'Use at most eight indentation levels.')
   guard(indent>parent,'Line '+rows[pos-1].line+': indent the next statement.')
   while(pos<rows.length&&rows[pos].indent>=indent){
    const {line,tokens,indent:spaces}=rows[pos++]
    const check=(ok,msg)=>guard(ok,'Line '+line+': '+msg)
    check(spaces===indent,'align this statement with its block.')
    let i=0
    const take=t=>{check(tokens[i]===t,'expected '+t+'.');i++}
    const end=()=>check(i===tokens.length,'unexpected text. Check operators and parentheses.')
    function expr(min=1){
     const token=tokens[i++]
     let node
     if(token==='('){node=expr();take(')')}
     else if(token==='-'||token==='+')node={op:token,left:{value:0},right:expr(4)}
     else if(token&&name(token))node={key:token}
     else{
      check(/^(0|[1-9][0-9]*)$/.test(token)&&bounded(Number(token)),'expected a variable or integer within ±1 billion.')
      node={value:Number(token)}
     }
     let compared=false
     while(precedence(tokens[i])>=min){
      const op=tokens[i++]
      if(compare.has(op)){check(!compared,'use one comparison at a time.');compared=true}
      node={op,left:node,right:expr(precedence(op)+1)}
     }
     return node
    }
    const op=tokens[i++],s={op,line}
    if(op==='if'||op==='while'||op==='for'||op==='else'){
     if(op==='else'){
      const prev=out.at(-1)
      check(prev?.op==='if'&&!prev.other,'else needs a matching if.')
     }else if(op==='for'){
      s.key=tokens[i++];check(!!s.key&&name(s.key),'expected a loop variable.')
      take('in');take('range');take('(');s.stop=expr();take(')')
     }else s.test=expr()
     take(':');end()
     const body=block(indent,depth+1)
     if(op==='else'){out.at(-1).other=body;continue}
     s.body=body
    }else{
     if(op==='print'){take('(');s.expr=expr();take(')')}
     else if(op==='return')s.expr=expr()
     else if(op!=='pass'){
      check(name(op)&&['=','+=','-=','*='].includes(tokens[i]),'use assignment, if/else, for, while, print or return.')
      s.key=op;s.op='assign'
      const assign=tokens[i++],right=expr()
      s.expr=assign==='='?right:{op:assign[0],left:{key:op},right}
     }
     end()
    }
    out.push(s)
   }
   return out
  }
  const body=block(0,1)
  guard(pos===rows.length,'Only one function is supported. Indent its entire body.')
  return {fn:h[1],arg:h[3],body}
 }
 function run(program,input){
  const env=new Map([[program.arg,input]]),log=[]
  let remaining=10000,line=1
  const check=(ok,msg)=>guard(ok,'Line '+line+': '+msg)
  const tick=()=>check(--remaining>=0,'step limit reached. Check your loop condition.')
  function value(node){
   tick()
   if(node.value!==undefined)return node.value
   if(node.key){check(env.has(node.key),'assign '+node.key+' before using it.');return env.get(node.key)}
   const x=value(node.left),y=value(node.right)
   if(node.op==='//'||node.op==='%')check(y!==0,'cannot divide by zero.')
   let n
   switch(node.op){
    case '+':n=x+y;break
    case '-':n=x-y;break
    case '*':n=x*y;break
    case '//':n=Math.floor(x/y);break
    case '%':n=x-y*Math.floor(x/y);break
    case '==':return Number(x===y)
    case '!=':return Number(x!==y)
    case '<':return Number(x<y)
    case '<=':return Number(x<=y)
    case '>':return Number(x>y)
    case '>=':return Number(x>=y)
   }
   check(bounded(n),'result outside ±1 billion.')
   return n
  }
  function execute(block){
   for(const s of block){
    line=s.line;tick()
    if(s.op==='return')return value(s.expr)
    if(s.op==='assign')env.set(s.key,value(s.expr))
    if(s.op==='print'){check(log.length<40,'print at most 40 values.');log.push(value(s.expr))}
    if(s.op==='if'){
     const result=execute(value(s.test)?s.body:s.other||[])
     if(result!==undefined)return result
    }
    if(s.op==='while'||s.op==='for'){
     const stop=s.stop?value(s.stop):null
     for(let i=0;;i++){
      line=s.line;tick()
      if(s.stop?i>=stop:!value(s.test))break
      if(s.stop)env.set(s.key,i)
      const result=execute(s.body)
      if(result!==undefined)return result
     }
    }
   }
  }
  const result=execute(program.body)
  check(result!==undefined,'return a number on every path.')
  return {result,log}
 }
 function evaluate(a,source){
  const p=parse(source),fn=parse(a.starter).fn
  guard(p.fn===fn,'Keep the function name '+fn+'.')
  return a.cases.map(([input,expected])=>{
   try{
    const {result}=run(p,input)
    return {ok:result===expected,detail:fn+'('+input+') returned '+result+' · expected '+expected}
   }catch(e){return {ok:false,detail:fn+'('+input+') · '+e.message}}
  })
 }
 function grade(a,source){
  try{
   const rows=evaluate(a,source),bad=rows.filter(r=>!r.ok)
   return bad.length?{score:1-bad.length/rows.length,feedback:bad[0].detail}:true
  }catch(e){return {score:0,feedback:e.message}}
 }
 const answer='def double(n):\n    return n * 2'
 return {
  id:'code.python',version:1,summary:'Write and test a Python function using an offline integer subset.',
  fields:['starter','answer','cases'],
  authoring:{tags:['programming','python','code','sandbox','loops'],usage:'starter and answer are one def name(n): function each with the same name, one integer parameter and an indented body. Starter must parse and fail a test. answer must return expected integers for 2–10 distinct [input,expected] pairs in cases. Only integers ±1 billion, assignment, += -= *=, + - * // %, comparisons, if/else, for i in range(n), while, pass, print(number), return. No imports, lists, strings, calls or floats. 60 lines, 2400 characters, 10000 steps per case.'},
  validate(a){
   guard(Array.isArray(a.cases)&&whole(a.cases.length,2,10)&&a.cases.every(row=>Array.isArray(row)&&row.length===2&&row.every(bounded)),'Use 2–10 input and expected integer pairs within ±1 billion.')
   guard(new Set(a.cases.map(r=>r[0])).size===a.cases.length,'Use a different input for each test.')
   try{parse(a.starter)}catch(e){throw Error('Starter code · '+e.message)}
   const result=grade(a,a.answer)
   guard(result===true,'Solution · '+result.feedback)
   guard(grade(a,a.starter)!==true,'Leave at least one test for the learner to solve.')
  },
  grade,
  render(a,box,format,context={}){
   const draft=context.draftKey&&'ck.code.1.'+context.draftKey
   box.innerHTML=`<div class="code-lab">
    <div class="code-head"><strong>Python · Integer subset</strong><button type="button" data-reset>Reset</button></div>
    <div class="code-area"><pre aria-hidden="true"></pre><textarea aria-label="Your Python code" aria-describedby="code-help" wrap="off" rows="7" maxlength="2400" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div>
    <div class="row"><small data-save></small><button type="button" data-indent>Indent</button></div>
    <details id="code-help"><summary>Supported Python syntax</summary>
     <p>Write one function with one integer input. Indent with spaces. Use variables, + − * // %, comparisons, if and else, for i in range(n), while, print(n) and return. Comparisons produce 1 or 0. No imports, strings, lists or other functions.</p>
     <p>Limits per run · 10,000 steps, 40 printed numbers, integers within ±1 billion. Use Run to experiment. Check answer submits for grading.</p></details>
    <div class="code-run"><label>Input<input type="text" inputmode="text" maxlength="12" value="${a.cases[0][0]}"></label>
     <button type="button" data-run>▶ Run</button><button type="button" data-test>Run tests</button></div>
    <div class="code-console" role="status" aria-live="polite"></div>
    <small>Practice runs do not affect your score.</small>
   </div>`
   const get=q=>box.querySelector(q)
   const editor=get('textarea'),gutter=get('pre'),consoleBox=get('.code-console'),status=get('[data-save]')
   editor.value=a.starter
   status.textContent=draft?'Saved on this device':'Preview only'
   if(draft)try{editor.value=localStorage.getItem(draft)??a.starter}catch{status.textContent='Storage unavailable'}
   function refresh(){
    gutter.textContent=editor.value.split('\n').map((_,i)=>i+1).join('\n')
    gutter.scrollTop=editor.scrollTop
    consoleBox.replaceChildren()
    for(const [n,y] of a.cases){
     const row=document.createElement('div')
     row.textContent='Input '+n+' → expected '+y
     consoleBox.append(row)
    }
   }
   editor.oninput=()=>{
    refresh()
    if(draft)try{
     localStorage.setItem(draft,editor.value)
     status.textContent='Saved on this device'
    }catch{status.textContent='Could not save locally'}
   }
   editor.onscroll=()=>{gutter.scrollTop=editor.scrollTop}
   const insert=s=>{
    editor.setRangeText(s,editor.selectionStart,editor.selectionEnd,'end')
    editor.focus();editor.oninput()
   }
   get('[data-indent]').onclick=()=>insert('    ')
   editor.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    if(e.ctrlKey||e.metaKey){get('[data-run]').click();return}
    const before=editor.value.slice(0,editor.selectionStart).split('\n').at(-1)
    insert('\n'+before.match(/^ */)[0]+(before.trimEnd().endsWith(':')?'    ':''))
   }
   get('[data-reset]').onclick=()=>{
    if(editor.value!==a.starter&&!confirm('Replace your code with the starter?'))return
    editor.value=a.starter;editor.oninput();editor.focus()
   }
   get('[data-run]').onclick=()=>{
    try{
     const raw=get('input').value.trim()
     guard(/^-?\d+$/.test(raw)&&bounded(Number(raw)),'Use a whole number within ±1 billion.')
     const {result,log}=run(parse(editor.value),Number(raw))
     consoleBox.textContent=[...log,'Returned '+result].join('\n')
    }catch(e){consoleBox.textContent=e.message}
   }
   get('[data-test]').onclick=()=>{
    try{
     const rows=evaluate(a,editor.value)
     consoleBox.textContent=rows.filter(r=>r.ok).length+' / '+rows.length+' passed'
     for(const r of rows){
      const el=document.createElement('div')
      el.className=r.ok?'passed':'failed'
      el.textContent=(r.ok?'✓ ':'✕ ')+r.detail
      consoleBox.append(el)
     }
    }catch(e){consoleBox.textContent=e.message}
   }
   get('input').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();get('[data-run]').click()}}
   refresh()
   return ()=>{get('[data-test]').click();return editor.value}
  },
  example:{
   task:{q:'Return twice the input. Try a negative number too.',starter:'def double(n):\n    return n',answer,cases:[[3,6],[0,0],[-4,-8]],why:'Adding n to itself gives twice n, including when n is negative.'},
   accept:[answer,'def double(x):\n    return x + x'],
   reject:['def double(n):\n    pass','def double(n):\n    return n + 3','import math'],
   invalid:{cases:[[1,2],[1,3]]}
  }
 }
}
