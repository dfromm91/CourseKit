import {machine,guard,whole} from '../src/activities.js'
import {totals} from '../src/activities.js'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Plain text in, escaped markup out. Never interpret general HTML or TeX.
export function matrixView(rows,editable=false){
 const label=rows.length+' by '+rows[0].length+' matrix'
 const content=rows.map((r,i)=>'<span class="matrix-row">'+r.map((n,j)=>editable?
   '<input class="matrix-cell" aria-label="Row '+(i+1)+', column '+(j+1)+'" autocomplete="off" maxlength="18">':
   '<span>'+esc(n).replace(/^-/,'−')+'</span>').join('')+'</span>').join('')
 return '<span class="ck-matrix" role="'+(editable?'group':'math')+'" aria-label="'+
   esc(label+(editable?'':'. '+rows.map(r=>r.join(', ')).join('. ')))+'">'+content+'</span>'
}
export function mathText(s){
 // Match only small rectangular arrays. Other text, including code, is literal.
 const matrix=/\[\s*\[[^\[\]\n]{1,72}\](?:\s*,\s*\[[^\[\]\n]{1,72}\]){0,5}\s*\]/g
 return esc(s).replace(matrix,raw=>{
   const rows=raw.slice(1,-1).trim().slice(1,-1).split(/\]\s*,\s*\[/).map(row=>row.split(',').map(v=>v.trim()))
   return rows.every(row=>row.length===rows[0].length&&row.length<=6&&row.every(v=>/^[+−-]?(?:\d{1,9}(?:[./]\d{1,6})?|[a-zA-Zα-ω])$/.test(v)))?matrixView(rows):raw
 })
}
const money=n=>'$'+(n/100).toFixed(2)
function choices(a,box,multi,format=esc){
 box.innerHTML=a.options.map((o,i)=>`<label class="choice"><input type="${multi?'checkbox':'radio'}" name="option" value="${i}"><span>${format(o)}</span></label>`).join('')
 return ()=>{
  const values=[...box.querySelectorAll(':checked')].map(n=>+n.value)
  if(!values.length)throw Error('Select an answer.')
  return multi?values:values[0]
 }
}
export const views=new Map([
 ['choice',(a,b,f)=>choices(a,b,false,f)],['multi',(a,b,f)=>choices(a,b,true,f)],
 ['input',(a,b)=>{
  b.innerHTML='<input class="answer" aria-label="Your answer" placeholder="Your answer" autocomplete="off">'
  return ()=>b.firstChild.value
 }],
 ['code',armLab],
 ['list',(a,b)=>{
  b.innerHTML=a.answer.map((_,i)=>`<label class="row">${esc(a.type==='match'?a.left[i]:'Step '+(i+1))}<select class="answer"><option value="">Choose…</option>${a.answer.slice().sort().map(s=>'<option>'+esc(s)+'</option>').join('')}</select></label>`).join('')
  return ()=>[...b.querySelectorAll('select')].map(x=>x.value)
 }],
 ['basket',(a,b)=>{
  b.innerHTML=a.items.map(([n,c,g])=>`<label class="row basket"><span>${esc(n)} <small>${money(c)} · ${g} ${esc(a.unit)} each</small></span><input type="number" value="0" required min="0" max="12"></label>`).join('')+'<output></output>'
  const values=()=>[...b.querySelectorAll('input')].map(x=>Number(x.value))
  b.oninput=()=>{
   const [c,g]=totals(a,values())
   b.lastChild.textContent=money(c)+' of '+money(a.budget)+' budget  ·  '+g+' / '+a.target+' '+a.unit+'  ·  '+values().filter(x=>x>0).length+' / '+a.variety+' types'
  }
  b.oninput()
  return values
 }]
])


export function graphView(edges,highlight=''){
 const nodes=[...new Set(edges.join(''))].sort()
 const coords=new Map(nodes.map((v,i)=>{
  const angle=2*Math.PI*i/nodes.length-Math.PI/2
  return [v,[125+94*Math.cos(angle),125+94*Math.sin(angle)]]
 }))
 const lines=edges.map(e=>{
  const [x,y]=coords.get(e[0]),[a,b]=coords.get(e[1])
  const lit=highlight&&e.includes(highlight)
  return `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${lit?'var(--accent)':'var(--tone)'}" stroke-width="${lit?6:2}"/>`
 }).join('')
 const labels=nodes.map(v=>{
  const [x,y]=coords.get(v),on=v===highlight
  return `<g transform="translate(${x} ${y})"><circle r="18" stroke="var(--accent)" stroke-width="2" fill="${on?'var(--accent)':'var(--sheet)'}"/><text text-anchor="middle" y="6" fill="${on?'var(--on)':'var(--ink)'}">${esc(v)}</text></g>`
 }).join('')
 return `<svg role="img" aria-label="Undirected edges ${esc(edges.join(', '))}" viewBox="0 0 250 250">${lines}${labels}</svg>`
}

export function graphLab(box,edges){
 const nodes=[...new Set(edges.join(''))].sort()
 box.innerHTML=`<div class="diagram"></div><div><h3>Explore the graph</h3><p>Pick a vertex to highlight its edges.</p>
 ${nodes.map(v=>`<button type="button" aria-pressed="false">${esc(v)}</button>`).join(' ')}<output></output></div>`
 const buttons=box.querySelectorAll('button')
 box.querySelector('.diagram').innerHTML=graphView(edges)
 for(const b of buttons)b.onclick=()=>{
  for(const x of buttons)x.setAttribute('aria-pressed',String(x===b))
  const v=b.textContent
  box.querySelector('.diagram').innerHTML=graphView(edges,v)
  box.querySelector('output').textContent='Touches '+edges.filter(e=>e.includes(v)).join(', ')
 }
}

export function arrayLab(box){
 box.innerHTML=`<div class="diagram"></div><div><h3>Explore equal groups</h3>
 <label>Groups <input type="range" min="1" max="12" value="3"></label>
 <label>Items per group <input type="range" min="1" max="12" value="4"></label>
 <output></output></div>`
 box.oninput=()=>{
  const [x,y]=[...box.querySelectorAll('input')].map(el=>Number(el.value))
  const dots=box.querySelector('.diagram')
  dots.style.gridTemplateColumns='repeat('+y+',1fr)'
  dots.innerHTML='<i></i>'.repeat(x*y)
  box.querySelector('output').textContent=x+' × '+y+' = '+x*y+' items'
 }
 box.oninput()
}

export function traceView(program,start,run){
 const trace=run(program,start), lines=program.trim().split('\n')
 return `<div class="trace" tabindex="0" role="region" aria-label="Register trace for input ${start}"><table><caption>Register trace · input ${start}</caption>
 <thead><tr><th>Instruction</th><th>w0</th><th>w1</th><th>w2</th><th>w3</th></tr></thead><tbody>
 <tr><th scope="row">Start</th><td>${start}</td><td>0</td><td>0</td><td>0</td></tr>
 ${trace.map((values,i)=>`<tr><th scope="row">${esc(lines[i])}</th>${values.map((v,r)=>`<td>${v===(i?trace[i-1][r]:r?0:start)?v:'<strong>'+v+'</strong>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}

export function flowView(steps){
 if(!steps)return ''
 return `<section class="flow" aria-label="Step-by-step walkthrough">
 <div class="eyebrow">Walkthrough · ${steps.length} steps</div>
 ${steps.map((s,i)=>`<details ${i===0?'open':''}><summary><span>${i+1}</span>${esc(s.name)}</summary>
 <p>${esc(s.detail)}</p>${s.sample?'<pre>'+esc(s.sample)+'</pre>':''}</details>`).join('')}</section>`
}

// Shared host-owned editor. Only trusted renderers provide callbacks and help.
export function codeLab(a,box,context,options){
 const draft=context.draftKey&&'ck.code.1.'+context.draftKey
 box.innerHTML=`<div class="code-lab">
  <div class="code-head"><strong>${esc(options.title)}</strong><button type="button" data-reset>Reset</button></div>
  <div class="code-area"><pre aria-hidden="true"></pre><textarea aria-label="Your ${esc(options.name)} code" aria-describedby="code-help" wrap="off" rows="7" maxlength="${options.limit}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div>
  <div class="row"><small data-save></small><button type="button" data-indent>Indent</button></div>
  <details id="code-help"><summary>Supported ${esc(options.name)} syntax</summary>
   ${options.help}</details>
  <div class="code-run"><label>Input<input type="text" inputmode="text" maxlength="12" value="${a.cases[0][0]}"></label>
   <button type="button" data-run>▶ Run</button><button type="button" data-test>Run tests</button></div>
  <div class="code-console" role="status" aria-live="polite"></div>
  <small>Practice runs do not affect your score.</small>
 </div>`
 const get=q=>box.querySelector(q)
 const editor=get('textarea'),gutter=get('pre'),consoleBox=get('.code-console'),status=get('[data-save]')
 editor.value=options.starter
 status.textContent=draft?'Local draft':'Preview only'
 if(draft)try{editor.value=localStorage.getItem(draft)??options.starter}catch{status.textContent='Storage unavailable'}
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
  insert('\n'+before.match(/^ */)[0]+(options.indent&&before.trimEnd().endsWith(':')?'    ':''))
 }
 get('[data-reset]').onclick=()=>{
  if(editor.value!==options.starter&&!confirm('Replace your code with the starter?'))return
  editor.value=options.starter;editor.oninput();editor.focus()
 }
 get('[data-run]').onclick=()=>{
  try{
   consoleBox.replaceChildren()
   options.run(editor.value,get('input').value.trim(),consoleBox)
  }catch(e){consoleBox.textContent=e.message}
 }
 get('[data-test]').onclick=()=>{
  try{
   const rows=options.tests(editor.value)
   consoleBox.textContent=rows.filter(r=>r.ok).length+' / '+rows.length+' passed'
   for(const r of rows){
    const el=document.createElement('div')
    el.className=r.ok?'passed':'failed'
    el.textContent=(r.ok?'✓ ':'✕ ')+r.detail
    consoleBox.append(el)
    if(r.trace)consoleBox.append(r.trace)
   }
  }catch(e){consoleBox.textContent=e.message}
 }
 get('input').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();get('[data-run]').click()}}
 refresh()
 return ()=>{get('[data-test]').click();return editor.value}
}

function armLab(a,box,format,context={}){
 function trace(source,input,open){
  const details=document.createElement('details')
  details.innerHTML=`<summary>Trace w0 = ${input}</summary>`+traceView(source,input,machine)
  details.open=open
  return details
 }
 return codeLab(a,box,context,{
  name:'ARM',title:'ARM · 32-bit register lab',limit:5000,starter:'',
  help:`<p>Input starts in w0. Registers w1, w2 and w3 start at zero. Use up to 10 lines, one instruction per line. Return the result in w0.</p>
   <pre>mov w1, #3
add w2, w0, w1
sub w0, w2, #1</pre>
   <p>Use mov, add or sub. The last operand may be a register or a decimal literal from #0 to #999. Results wrap at 2³². No labels, ret or comments.</p>`,
  run(source,value,output){
   const n=Number(value)
   guard(/^\d+$/.test(value)&&whole(n,0,4294967295),'Enter an unsigned integer from 0 to 4294967295.')
   const result=machine(source,n).at(-1)[0]
   output.textContent='Returned '+result
   output.append(trace(source,n,true))
  },
  tests(source){
   let expanded=false
   return a.cases.map(([input,expected])=>{
    const result=machine(source,input).at(-1)[0],ok=result===expected
    const row={ok,detail:'Input '+input+' → '+result+' · expected '+expected,trace:trace(source,input,!ok&&!expanded)}
    if(!ok)expanded=true
    return row
   })
  }
 })
}
