import {esc} from './views.js'
import {reviewQueue,validateNotes} from '../src/study.js'

function reviewPath(x){return 'review/'+x.c.id+'/'+x.l.id+'/'+x.t.id}
function dailyPanel(){
 if(debugging)return ''
 const queue=reviewQueue(catalog,store,Date.now())
 if(!queue.length)return ''
 const due=queue.filter(x=>x.ready),n=due.length
 return `<section class="row daily-review"><div><h2>Daily review</h2>
  <small>${n?n+' exercise'+(n===1?'':'s')+' due · '+due.filter(x=>x.missed).length+' missed on the first try':'Caught up · Next review '+esc(new Date(queue[0].due).toLocaleString())}</small></div>
  ${n?button(reviewPath(due[0]),'Start review'):'<a href="#practice">Practice anytime</a>'}</section>`
}

// Markdown stays plain text on disk. Escape all HTML and render a small
// inline subset. Links, images and raw HTML are never activated.
export function notePreview(text){
 return text.split('\n').map(line=>{
  const safe=esc(line).replace(/(`[^`]+`|\*\*[^*]+\*\*)/g,part=>part.startsWith('*')?
    '<strong>'+part.slice(2,-2)+'</strong>':'<code>'+part.slice(1,-1)+'</code>')
  if(/^#{1,3} /.test(line))return '<strong class="note-heading">'+safe.replace(/^#{1,3} /,'')+'</strong>'
  return safe.replace(/^[-*] /,'• ')
 }).join('\n')
}
function studyPanel(){
 return `<div class="study-tools">
  <details id="scratch-box"><summary>Scratchpad</summary>
   <label class="field">Working space<textarea id="scratch" rows="5" maxlength="20000" placeholder="Try equations or sketch a solution…"></textarea></label>
   <div class="row"><small id="scratch-status">This tab only · excluded from backups</small><button type="button" id="clear-scratch">Clear</button></div>
  </details>
  <details id="notes-box"><summary>Lesson notes</summary>
   <label class="field">Private notes<textarea id="lesson-notes" rows="5" maxlength="20000" placeholder="Write a reminder or use Markdown…"></textarea></label>
   <div class="row"><small id="note-status" role="status">Included in progress backups</small><button type="button" id="note-preview">Preview notes</button></div>
   <div id="note-render" hidden></div>
  </details>
 </div>`
}
const scratchMemory=new Map(),pendingNotes=new Set()
function syncNotes(){
 try{
  const current=validateNotes(JSON.parse(localStorage.getItem('ck.notes.1')||'{}'))
  for(const key of pendingNotes){
   if(lessonNotes[key])current[key]=lessonNotes[key]
   else delete current[key]
  }
  lessonNotes=current
 }catch{}
 return lessonNotes
}
function attachStudy(c,l){
 const k=c.id+'/'+l.id,sk='ck.scratch.1.'+k
 const scratch=$('#scratch'),notes=$('#lesson-notes')
 scratch.value=scratchMemory.get(k)??''
 try{scratch.value=sessionStorage.getItem(sk)??scratch.value}catch{}
 scratch.oninput=()=>{
  scratchMemory.set(k,scratch.value)
  try{sessionStorage.setItem(sk,scratch.value)}catch{$('#scratch-status').textContent='Temporary · unavailable after reload'}
 }
 $('#clear-scratch').onclick=()=>{
  if(scratch.value&&!confirm('Clear the scratchpad for this lesson?'))return
  scratch.value='';scratch.oninput();scratch.focus()
 }
 for(const id of ['scratch-box','notes-box']){
  const panel=$('#'+id)
  try{panel.open=sessionStorage.getItem(sk+'.'+id)==='open'}catch{}
  panel.ontoggle=()=>{try{sessionStorage.setItem(sk+'.'+id,panel.open?'open':'closed')}catch{}}
 }
 let base=syncNotes()[k]
 notes.value=base??''
 const noteState=$('#note-status')
 if(pendingNotes.has(k))noteState.textContent='Unsaved note. Back up before leaving.'
 else if(base)noteState.textContent='Saved on this device · included in backups'
 function updatePreview(){
  $('#note-render').innerHTML=notePreview(notes.value)||'No notes yet.'
 }
 $('#note-preview').onclick=()=>{
  const pane=$('#note-render')
  pane.hidden=!pane.hidden
  $('#note-preview').textContent=pane.hidden?'Preview notes':'Hide preview'
  updatePreview()
 }
 notes.oninput=()=>{
  if(!$('#note-render').hidden)updatePreview()
  if(notes.value)lessonNotes[k]=notes.value
  else delete lessonNotes[k]
  try{
   const latest=validateNotes(JSON.parse(localStorage.getItem('ck.notes.1')||'{}'))
   if(latest[k]!==base)throw Error('Another tab edited this note.')
   if(notes.value)latest[k]=notes.value
   else delete latest[k]
   localStorage.setItem('ck.notes.1',JSON.stringify(latest))
   pendingNotes.delete(k)
   base=latest[k]
   noteState.textContent='Saved on this device · included in backups'
  }catch{pendingNotes.add(k);noteState.textContent='Not saved on this device. Copy your notes before leaving.'}
 }
}
