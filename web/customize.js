import {studioAuthor} from '../src/studio.js'
import {reviewChanges} from './editor.js'
import {esc} from './views.js'
import {forkCourse,lessonRequest,reviseLesson} from '../src/customize.js'

function copyPage(c){
 main.innerHTML=`<section class="content">
  <a class="subnav" href="#${path(c)}">← ${esc(c.title)}</a>
  <section class="panel">
   <div class="eyebrow">Personal library</div>
   <h1>Customize course</h1>
   <p>Make a personal copy of <strong>${esc(c.title)}</strong>. Add practice, change the pace or try a different lab in any lesson.</p>
   <label class="field">Name your copy<input id="copy-title" maxlength="120" value="${esc(c.title.slice(0,105))} · My edition"></label>
   <p class="quiet">The original course and its progress stay intact. Your copy starts with zero XP, keeps the original credits and stays in this browser. Download a copy to take it with you.</p>
   <div class="actions"><button class="primary" id="copy-start">Create personal copy →</button><a href="#${path(c)}">Cancel</a></div>
   <div role="alert" id="copy-error"></div>
  </section>
 </section>`
 $('#copy-start').onclick=()=>{
  try{
   const ids=new Set([...catalog.map(x=>x.id),...Object.keys(store),...retained.map(x=>x?.id)])
   const next=forkCourse(c,$('#copy-title').value,ids)
   addLocalCourse(next)
   location.hash='edit/'+next.id
  }catch(e){$('#copy-error').textContent=e.message}
 }
}

function editPage(c,chosen){
 const current=chosen||progressFor(c).next||c.lessons[0]
 main.innerHTML=`<section class="content">
  <a class="subnav" href="#${path(c)}">← Open ${esc(c.title)}</a>
  <section class="panel">
   <div class="eyebrow">Personal edition · v${c.version}</div>
   <h1>Edit a lesson</h1>
   <p>Customize one lesson at a time. Your AI gets the selected lesson and the tools it can use. Your other lessons and progress stay here.</p>
   <label class="field">Lesson<select id="edit-target">
    ${c.units.map(u=>`<optgroup label="${esc(u.title)}">${c.lessons.filter(l=>l.unit===u.id).map(l=>`<option value="${l.id}" ${l===current?'selected':''}>${esc(l.title)}</option>`).join('')}</optgroup>`).join('')}
   </select></label>
   <label class="field">What should change?<select id="edit-mode">
    <option value="practice">More exercises</option>
    <option value="pace">Slower pace and worked examples</option>
    <option value="lab">Interactive lab</option>
    <option value="custom">My own request</option>
   </select></label>
   <label class="field">Instructions for your AI<textarea rows="2" maxlength="1200" id="edit-goal" placeholder="For example, explain each step before asking me to try it."></textarea></label>
   <button class="primary" id="edit-generate">Generate lesson request</button>
   <div id="edit-prompt-box" hidden>
    <label class="field">Send this request to your AI<textarea readonly id="edit-prompt" rows="5"></textarea></label>
    <button id="edit-copy">Copy request</button> <small role="status" id="edit-copy-status"></small>
   </div>
   <hr>
   <h2>Review the changes</h2>
   <p class="quiet">Paste your AI’s JSON reply, or edit a draft yourself. Extra exercises keep their own IDs and start unfinished.</p>
   <label class="field">Lesson changes<textarea id="edit-reply" rows="5" spellcheck="false" placeholder="Paste lesson JSON here"></textarea></label>
   <div class="actions">
    <button id="edit-check" class="primary">Preview changes</button>
    <button id="edit-draft">Start a manual draft</button>
   </div>
   <p role="status" id="edit-note" tabindex="-1"></p>
   <div id="edit-preview"></div>
   <div class="actions">
    <a href="#${path(c)}">Open my course →</a>
    <button id="edit-visual">Open in Form View</button>
    <button id="edit-download">Download current edition</button>
   </div>
  </section>
 </section>`
 const target=$('#edit-target'),mode=$('#edit-mode'),goal=$('#edit-goal')
 const reply=$('#edit-reply'),note=$('#edit-note'),preview=$('#edit-preview')
 const selected=()=>c.lessons.find(l=>l.id===target.value)
 const clear=()=>{exploration.clear();preview.innerHTML='';note.textContent=''}
 function invalidate(){
  clear()
  $('#edit-prompt-box').hidden=true
  $('#edit-copy-status').textContent=''
 }
 target.onchange=mode.onchange=goal.oninput=invalidate
 reply.oninput=clear
 $('#edit-visual').onclick=()=>{
  studioInput=JSON.stringify({...studioAuthor(c),version:c.version+1},null,2)
  studioMode='new';openVisual=true;location.hash='create'
 }
 $('#edit-download').onclick=()=>download(c.id+'.coursekit',c)
 $('#edit-generate').onclick=()=>{
  invalidate()
  try{
   $('#edit-prompt').value=lessonRequest(c,target.value,mode.value,goal.value)
   $('#edit-prompt-box').hidden=false
   $('#edit-copy').focus()
  }catch(e){note.textContent=e.message;goal.focus()}
 }
 $('#edit-copy').onclick=()=>studioCopy($('#edit-prompt'),$('#edit-copy-status'))
 $('#edit-draft').onclick=()=>{
  if(reply.value.trim()&&!confirm('Replace the current reply with a manual draft?'))return
  clear()
  const l=selected()
  const draft={courseId:c.id,baseVersion:c.version,lessonId:l.id,body:l.body,example:l.example,sections:l.sections,widget:l.widget}
  reply.value=JSON.stringify(draft,null,2)
  reply.focus()
 }
 $('#edit-check').onclick=()=>{
  clear()
  try{
   const before=selected(),next=reviseLesson(c,before.id,reply.value)
   const after=next.lessons.find(l=>l.id===before.id)
   const added=after.tasks.slice(before.tasks.length)
   note.textContent='Review the revised lesson below. '+added.length+' new exercises. Nothing has been saved yet.'
   preview.innerHTML=`<section class="revision"><h2>${esc(after.title)}</h2>
    ${reviewChanges(c,next)}
    ${lessonMaterial(next,after)}
    ${added.map(t=>`<details><summary>New exercise · ${esc(t.q)}</summary><p>${esc(t.why)}</p><pre>${esc(JSON.stringify(t,null,2))}</pre></details>`).join('')}
    <div class="actions"><button class="primary" id="edit-save">Save changes</button><button id="edit-cancel">Keep editing</button></div>
   </section>`
   mountExploration(after)
   $('#edit-cancel').onclick=()=>{clear();reply.focus()}
   $('#edit-save').onclick=()=>{
    try{
     addLocalCourse(next,true)
     location.hash='guide/'+next.id+'/'+before.id
    }catch(e){note.textContent=e.message;note.focus()}
   }
  }catch(e){note.textContent=e.message}
  note.focus()
 }
}
