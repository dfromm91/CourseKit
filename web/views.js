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
 ['code',(a,b)=>{
  b.innerHTML='<textarea rows="4" aria-label="Instructions" spellcheck="false" placeholder="Write instructions here"></textarea><small>Use w0–w3 and mov, add or sub. Up to 10 lines. Output in w0.</small>'
  return ()=>b.firstChild.value
 }],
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
 return `<div class="trace"><table><caption>Register trace · input ${start}</caption>
 <thead><tr><th>Instruction</th><th>w0</th><th>w1</th><th>w2</th><th>w3</th></tr></thead><tbody>
 ${trace.map((values,i)=>`<tr><th scope="row">${esc(lines[i])}</th>${values.map((v,r)=>`<td>${v===(i?trace[i-1][r]:r?0:start)?v:'<strong>'+v+'</strong>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}

export function flowView(steps){
 if(!steps)return ''
 return `<section class="flow" aria-label="Step-by-step walkthrough">
 <div class="eyebrow">Walkthrough · ${steps.length} steps</div>
 ${steps.map((s,i)=>`<details ${i===0?'open':''}><summary><span>${i+1}</span>${esc(s.name)}</summary>
 <p>${esc(s.detail)}</p>${s.sample?'<pre>'+esc(s.sample)+'</pre>':''}</details>`).join('')}</section>`
}
