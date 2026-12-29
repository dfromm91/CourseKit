import {reviewQueue,studyBackup,readStudyBackup,restoreStudy,validateNotes} from '../src/study.js'
import {compatibleEdition} from '../src/studio.js'
import {widgetHost} from '../src/widgets.js'
import {paint} from './art.js'
import {esc,mathText,views,graphLab,arrayLab,traceView,flowView} from './views.js'
import {registry,instance,assess,machine} from '../src/activities.js'
import {checkSave,record,status,readPackage} from '../src/model.js'
const $=sel=>document.querySelector(sel),main=$('main')
const button=(href,label)=>`<a class="btn primary" href="#${href}">${esc(label)} <span class="arrow">→</span></a>`
const art=name=>`<canvas aria-hidden="true" data-art="${esc(name)}"></canvas>`
let store={},theme='auto',category='',query=''
const builtInIds=new Set(catalog.map(c=>c.id))
let localCourses=[],librarySnapshot="[]"
let bookmark={}
try{bookmark=JSON.parse(localStorage.getItem('ck.resume.1')||'{}')||{}}catch{}
function progressFor(c){
 return courseProgress(c,data(c),bookmark.course===c.id?bookmark.lesson:null)
}
let debugging=false
try{debugging=sessionStorage.getItem('ck.debug.1')==='on'}catch{}
function setDebug(on){
 debugging=on
 try{sessionStorage.setItem('ck.debug.1',on?'on':'off')}catch{}
 $('#library-settings').close()
 render()
}
$('#debug-all').onchange=e=>setDebug(e.target.checked)
$('#debug-exit').onclick=()=>setDebug(false)
function warn(message='Browser storage unavailable. Download your courses and save a progress backup before closing.'){
 const warning=$('#storage')
 warning.hidden=false
 warning.textContent=message
}
// Keep old editions and unsupported files recoverable across unrelated imports.
let lessonNotes={}
try{lessonNotes=validateNotes(JSON.parse(localStorage.getItem('ck.notes.1')||'{}'))}
catch{warn('Notes could not be loaded. Restore a valid progress backup or copy new notes before leaving.')}
let canSaveProgress=true,canSaveCourses=true
const retained=[]
try{theme=localStorage.getItem('ck.theme')||theme}catch{warn()}
try{
 store=checkSave(JSON.parse(localStorage.getItem('ck.progress.1')||'{}'))
}catch{
 canSaveProgress=false
 warn('Progress could not be loaded. Restore a backup in Library settings. Changes in this tab are temporary.')
}
try{
 const saved=JSON.parse(localStorage.getItem('ck.courses.1')||'[]')
 librarySnapshot=JSON.stringify(saved)
 if(!Array.isArray(saved))throw Error('Invalid library')
 for(const raw of saved){
  try{
   const c=readPackage(JSON.stringify(raw))
   if(catalog.some(x=>x.id===c.id)||localCourses.length>=25)retained.push(raw)
   else{catalog.push(c);localCourses.push(c)}
  }catch{retained.push(raw)}
 }
}catch{
 canSaveCourses=false
 warn('Your saved course list could not be read. Download any new courses before closing this tab.')
}
if(retained.length){
 const panel=$('#retained')
 panel.hidden=false
 panel.innerHTML='<h3>Saved copies</h3><p>These editions overlap a library course or need a different player. Download them here. Your original files are preserved.</p>'+
  retained.map((c,i)=>`<button data-copy="${i}">↓ ${esc(c?.title||'Saved file '+(i+1))}${c?.version?' · v'+esc(c.version):''}</button>`).join('')
 panel.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.copy)
  download('saved-course-'+(i+1)+'.json',retained[i])
 })
 $('#retained-note').hidden=false
 $('#retained-note').onclick=()=>$('#library-settings').showModal()
}
function saveCourses(){
 if(!canSaveCourses)return false
 try{
  const raw=JSON.stringify([...localCourses,...retained])
  localStorage.setItem('ck.courses.1',raw)
  librarySnapshot=raw
  return true
 }catch{
  warn('Your course list could not be saved. Download any new courses before closing this tab.')
  return false
 }
}
function persist(){
 if(canSaveProgress)try{localStorage.setItem('ck.progress.1',JSON.stringify(store))}catch{warn()}
 points()
}
function points(){
 const count=Object.values(store).flatMap(s=>Object.values(s)).filter(a=>a.passed).length
 $('#points').innerHTML='<span class="bolt">⚡</span> '+count*10+' XP'
}
const data=c=>store[c.id]??{}
const path=(c,l)=>'course/'+c.id+(l?'/'+l.id:'')
function download(filename,obj) {
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}))
 a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function confirmEdition(c){
 const old=localCourses.find(x=>x.id===c.id)
 if(!compatibleEdition(old,c))return false
 guard(confirm('Replace “'+old.title+'” v'+old.version+' with “'+c.title+'” v'+c.version+'? Existing activities and progress are kept. Readings may change and new activities may need completion. Cancel to download a backup first.'),'Update canceled.')
 return true
}
function addLocalCourse(c,replace=false,requireSave=false){
 const prior=localCourses.slice(),before=catalog.slice()
 const i=catalog.findIndex(x=>x.id===c.id)
 if(i!==-1){guard(replace&&!builtInIds.has(c.id)&&c.version>catalog[i].version,'A course with this ID is already in your library. Choose a unique ID.');catalog[i]=c;localCourses=localCourses.map(x=>x.id===c.id?c:x)}
 else{if(Object.keys(store[c.id]??{}).length)guard(confirm('Saved progress exists for this course ID. Reuse it only if this is the same course. Cancel to keep your progress unchanged and choose a different ID.'),'Import canceled; choose a different course ID.');guard(localCourses.length<25,'Your local library has 25 imported courses. Remove one before adding another.');catalog.push(c);localCourses.push(c)}
 if(!saveCourses()&&requireSave){
  catalog.splice(0,catalog.length,...before);localCourses=prior
  throw Error('Browser storage is full or unavailable.')
 }
 category='';query=''
}
function removeLocalCourse(c){
 if(!confirm('Remove this course from your library? Saved progress is kept. Download the course first if you want a copy.'))return
 localCourses=localCourses.filter(x=>x.id!==c.id);catalog.splice(catalog.indexOf(c),1)
 saveCourses()
 location.hash='library'
}
function upload(progress){
 const file=$('#upload')
 file.value=''
 file.accept=progress?'.json':'.coursekit,.json'
 file.onchange=async()=>{
  try{
   const f=file.files[0]
   if(!f)return
   if(f.size>(progress?32_000_000:1_000_000))throw Error(progress?'Progress file exceeds 32 MB.':'Course file exceeds 1 MB.')
   const raw=await f.text()
   if(progress){
    const recovered=readStudyBackup(JSON.parse(raw))
    if(!confirm(recovered.notes?'Replace progress and private lesson notes with this backup?':'Replace progress? This older backup keeps your existing notes.'))return
    restoreStudy(localStorage,recovered)
    if(recovered.notes){lessonNotes=recovered.notes;pendingNotes.clear()}
    store=recovered.progress;canSaveProgress=true;bookmark={}
    try{localStorage.removeItem('ck.resume.1')}catch{}
    $('#library-settings').close();render()
   }else{
    const c=studioCompile(raw,browserModules)
    if(catalog.some(x=>x.id===c.id)){
     studioInput=raw;studioMode='new';openReview=true
     $('#library-settings').close()
     if(location.hash==='#create')studioPage()
     else location.hash='create'
    }else{addLocalCourse(c);location.hash=path(c)}
   }
 }catch(e){alert(progress?'Progress could not be restored. '+e.message:'Import failed. '+e.message+' To repair an AI response, use Create a course.')}
 }
 file.click()
}
$('#release').textContent='CourseKit '+releaseVersion
$('#skip').onclick=()=>{main.focus();window.scrollTo(0,0)}
$('#theme').value=theme
$('#theme').onchange=e=>{
 theme=e.target.value
 try{localStorage.setItem('ck.theme',theme)}catch{warn()}
 const id=location.hash.split('/')[1]
 const course=catalog.find(c=>c.id===id)
 document.body.dataset.theme=theme==='auto'?(course?.theme||'adventure'):theme
}
$('#settings').onclick=()=>$('#library-settings').showModal()
$('#backup').onclick=()=>download('coursekit.progress.json',studyBackup(store,syncNotes()))
$('#restore').onclick=()=>upload(true)
function draw(){main.querySelectorAll('canvas').forEach(paint)}
function reference(c,citation,label){
 if(!citation?.ref)return ''
 const src=c.sources.find(s=>s.id===citation.ref)
 const name=src.url?`<a target="_blank" rel="noreferrer" href="${esc(src.url)}">${esc(src.title)} ↗</a>`:esc(src.title)
 return `<details class="evidence"><summary>${esc(label)}</summary><p>${name}<br>${esc(citation.locator)} · ${esc(src.edition)}<br>${esc(src.rights)}</p></details>`
}
const exploration=widgetHost()
function mountExploration(l){
 if(l.widget)exploration.show(l.widget,$('.widget-stage'))
}
const isMathCourse=c=>/^math(?:s|ematics)?\b/i.test(c.category)
function paragraphs(text,fmt=esc){return text.split(/\n\s*\n/).map(p=>'<p>'+fmt(p).replaceAll('\n','<span class="linebreak"></span>')+'</p>').join('')}
function lessonMaterial(c,l){
 const fmt=isMathCourse(c)?mathText:esc, prose=t=>paragraphs(t,fmt)
 const claims=(l.claims||[]).map(cl=>'<aside>'+fmt(cl.text)+reference(c,cl,'Claim source')+'</aside>').join('')
 const sections=(l.sections||[]).map(s=>'<section class="reading-section"><h2>'+esc(s.title)+'</h2>'+prose(s.text)+(s.example?'<pre>'+fmt(s.example)+'</pre>':'')+'</section>').join('')
 const writing=(l.writing||[]).map(w=>'<section class="written"><h3>Written practice</h3>'+prose(w.prompt)+'<p class="muted">Work this out independently before revealing the model solution. This exercise is ungraded.</p><details><summary>Compare with the model solution</summary>'+prose(w.solution)+'</details></section>').join('')
 return `<div class="lesson-reading">${prose(l.body)}${sections}${l.example?'<pre>'+fmt(l.example)+'</pre>':''}
 ${flowView(l.flow)}${l.widget?'<section class="widget"><div class="eyebrow">Explore · ungraded</div><p>'+fmt(l.widget.prompt)+'</p><div class="widget-stage"></div></section>':''}${claims}${writing}${reference(c,l,'Source & reference')}</div>`
}
function reading(c,l){return '<h1>'+esc(l.title)+'</h1>'+lessonMaterial(c,l)}
function guide(c,l){
 const index=c.lessons.indexOf(l),link=i=>'#guide/'+c.id+'/'+c.lessons[i].id
 const available=debugging||status(c,data(c)).available(l)
 main.innerHTML=`<section class="content"><div class="row"><a href="#${path(c)}">← ${esc(c.title)}</a><small>Reading mode · ${index+1} of ${c.lessons.length}</small></div>
 <select id="jump" aria-label="Jump to a lesson">${c.units.map(u=>`<optgroup label="${esc(u.title)}">${c.lessons.filter(x=>x.unit===u.id).map(x=>`<option value="${x.id}" ${x===l?'selected':''}>${esc(x.title)}</option>`).join('')}</optgroup>`).join('')}</select>
 <section class="panel"><div class="eyebrow">${esc(c.units.find(u=>u.id===l.unit).title)}</div>${reading(c,l)}${studyPanel()}
 ${l.graph?'<section class="lab"></section>':''}
 <hr><div class="row">${index?`<a href="${link(index-1)}">← Previous</a>`:''}
 ${available?`<a href="#${path(c,l)}">Practice this lesson</a>`:`<a href="#preview/${c.id}/${l.id}">Try without credit</a>`}
 ${index+1<c.lessons.length?`<a class="btn primary" href="${link(index+1)}">Next topic →</a>`:''}</div></section></section>`
 $('#jump').onchange=e=>{location.hash='guide/'+c.id+'/'+e.target.value}
 mountExploration(l)
 attachStudy(c,l)
 if(l.graph)graphLab($('.lab'),l.graph)
}

function lesson(c,l,index,preview=false,daily=false){
 exploration.clear()
 if(index===undefined)index=Math.max(0,l.tasks.findIndex(t=>!data(c)[l.id+'/'+t.id]?.passed))
 const t=l.tasks[index],key=l.id+'/'+t.id,state=preview?{}:(store[c.id]??={}),a=instance(t,state[key]?.tries||0)
 const explored=l.graph||a.type==='math.scale'
 const tested=(l.assesses||[]).map(k=>c.lessons.find(other=>other.teaches.includes(k)).title)

 main.innerHTML=`<section class="content"><div class="row"><a href="#${daily?'practice':preview&&!debugging?'guide/'+c.id+'/'+l.id:path(c)}">← ${daily?'Daily review':preview&&!debugging?'Reading mode':esc(c.title)}</a><small>Activity ${index+1} of ${l.tasks.length}</small></div>
 <div class="panel"><div class="eyebrow">${l.kind==='project'?'★ Project':l.kind==='assessment'?'★ Assessment':l.boss?'★ Boss challenge':'Lesson '+(1+c.lessons.indexOf(l))}</div>
 ${debugging?`<label class="debug-picker">Jump to activity <select id="debug-task">${l.tasks.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1} · ${esc(item.type)} · ${esc(item.q.slice(0,60))}</option>`).join('')}</select></label>`:preview?'<p><strong>Preview · No XP or progress is saved.</strong></p>':''}
 <h1>${esc(l.title)}</h1>
 ${!daily&&(index===0||!l.sections)?lessonMaterial(c,l):'<details class="reading-revisit"><summary>Read lesson and worked examples</summary>'+lessonMaterial(c,l)+'</details>'}
 ${explored?'<section class="lab"></section>':''}
 ${tested.length?'<p><small>Brings together · '+esc(tested.join(' · '))+'</small></p>':''}

 <hr><h2 id="question">${(isMathCourse(c)?mathText:esc)(a.q)}</h2>${studyPanel()}<form id="exercise" aria-labelledby="question"><div id="controls"></div>
 <div role="status" class="feedback"></div><div class="actions"><button class="primary">Check answer</button></div></form></div></section>`
 mountExploration(l)
 attachStudy(c,l)
 if(l.graph)graphLab($('.lab'),l.graph)
 else if(a.type==='math.scale')arrayLab($('.lab'))
 if(debugging)$('#debug-task').onchange=e=>{lesson(c,l,Number(e.target.value),true);$('#debug-task').focus()}
 const read=views.get(registry.get(a.type).view)(a,$('#controls'),isMathCourse(c)?mathText:esc,{draftKey:preview?null:[c.id,c.version,l.id,t.id].join('/')})
 const note=$('.feedback')
 $('#exercise').onsubmit=e=>{
  e.preventDefault()
  try{
   const v=read(), result=assess(a,v), fresh=!state[key]?.passed
   const produce=registry.get(a.type).artifact
   const artifact=result.correct&&produce?readPackage(JSON.stringify(produce(a,v))):null
   if(artifact&&catalog.some(item=>item.id===artifact.id))throw Error('Choose a unique course ID before exporting this project.')
   if(!preview){
    record(state,key,result.correct,Date.now())
    bookmark={course:c.id,lesson:l.id}
    try{localStorage.setItem('ck.resume.1',JSON.stringify(bookmark))}catch{warn()}
    persist()
   }
   note.textContent=(result.correct?fresh&&!preview?'Correct! +10 XP':'Correct!':'Try again.')+' '+result.feedback
   if(a.cite&&!document.querySelector('#answer-source'))note.insertAdjacentHTML('afterend','<div id="answer-source">'+reference(c,a.cite,'Answer source')+'</div>')
   if(a.type==='arm.words'){
    let trace=$('#trace')
    if(!trace){
     note.insertAdjacentHTML('afterend','<div id="trace"></div>')
     trace=$('#trace')
    }
    const sample=a.cases.find(([x,y])=>machine(v,x).at(-1)[0]!==y)??a.cases.at(-1)
    trace.innerHTML=traceView(v,sample[0],machine)
    note.textContent+='\n'+a.cases.map(([x,y])=>'Input '+x+' → '+machine(v,x).at(-1)[0]+' (expected '+y+')').join('\n')
   }
   if(!result.correct){note.scrollIntoView?.({block:'nearest'});return}
   note.classList.add('good')
   $('#controls').querySelectorAll('input,select,textarea,button').forEach(n=>n.disabled=true)
   const st=status(c,state)
   const next=!daily&&index+1<l.tasks.length
   if(!daily&&!preview&&!next&&!st.next)note.textContent+='\n★ Course complete! You earned the '+c.title+' badge.'
   const due=daily&&reviewQueue(catalog,store,Date.now()).filter(x=>x.ready)
   $('.actions').innerHTML=daily?(due.length?button(reviewPath(due[0]),'Next review ('+due.length+' left)'):button('library','Daily review complete')):next?'<button type="button" class="primary">Continue →</button>':
     debugging?button(path(c),'Learning path')+'<a href="#guide/'+c.id+'/'+l.id+'">Read lesson</a>':
     preview?button('guide/'+c.id+'/'+l.id,'Return to reading')+'<a href="#library">Library</a>':
     button(path(c,st.next),st.next?'Next lesson':'See progress')+'<a href="#library">Library</a>'
   $('#exercise').onsubmit=e=>e.preventDefault()
   if(next)$('.actions button').onclick=()=>{lesson(c,l,index+1,preview);main.focus();window.scrollTo(0,0)}
   if(artifact){
     const save=document.createElement('button')
     save.type='button';save.textContent='Download '+artifact.id+'.coursekit'
     save.onclick=()=>download(artifact.id+'.coursekit',artifact)
     $('.actions').prepend(save)
   }
   $('.actions').firstChild.focus()
  }catch(err){if($('#trace'))$('#trace').replaceChildren();note.textContent=err.message}
 }
}
function overview(practice){
 main.innerHTML=`<section class="content"><h1>${practice?'Practice':'Your progress'}</h1><p>${practice?'Due reviews appear first. Choose an exercise you’ve tried to practice it again.':'First attempts measure recall. XP counts each solved activity once.'}</p><div id="list"></div></section>`
 if(practice){
  const queue=reviewQueue(catalog,store,Date.now())
  $('#list').innerHTML=dailyPanel()+(queue.map(x=>`<a class="stop" href="#${reviewPath(x)}">
   <span class="node">${x.i+1}</span><span>${esc(x.l.title)}<small>${esc(x.c.title)} · Exercise ${x.i+1} · ${x.ready?'Due now':'Review '+esc(new Date(x.due).toLocaleDateString())}</small></span>→</a>`).join('')||'Start a lesson to build your review queue. '+button('library','Find a course'))
  return
 }
 for(const c of catalog){
  const state=data(c),st=status(c,state),records=Object.values(state)
  $('#list').insertAdjacentHTML('beforeend',`<a class="stop" href="#${path(c)}"><span class="node">${!st.next?'★':st.done.size}</span><span>${esc(c.title)}<small>${st.done.size} of ${c.lessons.length} lessons · ${records.filter(x=>x.first).length} / ${records.length} correct on first try</small></span>→</a>`)
 }
}
function render(){
 exploration.clear()
 const [page,id,lid,taskId]=location.hash.slice(1).split('/')
 const c=!page&&catalog.length===1?catalog[0]:['course','guide','preview','copy','edit','review'].includes(page)&&catalog.find(x=>x.id===id)
 const l=c&&c.lessons.find(x=>x.id===lid)
 document.body.dataset.subject=c&&isMathCourse(c)?'math':''
 document.body.dataset.theme=theme==='auto'?(c?.theme||'adventure'):theme
 const section=page==='review'?'practice':['edit','copy','editor','create'].includes(page)?'editor':['progress','practice'].includes(page)?page:'library'
 const names={editor:page==='editor'?'Visual course editor':'Course Studio',library:'Course library',create:'Course Studio',practice:'Practice',progress:'Your progress'}
 const title=c&&['copy','edit'].includes(page)?'Customize '+c.title:c?(l&&(page!=='course'||debugging||status(c,data(c)).available(l))?l.title+' · ':'')+c.title:names[section]
 document.title=title+' · CourseKit'
 document.querySelectorAll('nav a').forEach(a=>{
  const current=a.hash==='#'+section
  a.classList.toggle('active',current)
  if(current)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 points()
 $('#debug-bar').hidden=!debugging
 $('#debug-all').checked=debugging
 if(page==='review'){
  const item=reviewQueue(catalog,store,Date.now()).find(x=>x.c===c&&x.l===l&&x.t.id===taskId)
  if(item)lesson(c,l,item.i,debugging,!debugging)
  else overview(true)
 }
 else if(c&&page==='copy')copyPage(c)
 else if(c&&page==='edit'&&!builtInIds.has(c.id))editPage(c,l)
 else if(l&&page==='guide')guide(c,l)
 else if(l&&(page==='preview'||debugging))lesson(c,l,0,true)
 else if(l&&status(c,data(c)).available(l))lesson(c,l)
 else if(c)landing(c)
 else if(page==='editor')builderPage(id)
 else if(page==='create')studioPage()
 else if(['progress','practice'].includes(page))overview(page==='practice')
 else library()
 main.focus();window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
