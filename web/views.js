import {totals} from '../src/activities.js'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'$'+(n/100).toFixed(2)
function choices(a,box,multi){
 box.innerHTML=a.options.map((o,i)=>`<label class="choice"><input type="${multi?'checkbox':'radio'}" name="option" value="${i}">${esc(o)}</label>`).join('')
 return ()=>{
  const values=[...box.querySelectorAll(':checked')].map(n=>+n.value)
  if(!values.length)throw Error('Select an answer.')
  return multi?values:values[0]
 }
}
export const views=new Map([
 ['choice',choices],['multi',(a,b)=>choices(a,b,true)],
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

