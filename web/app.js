import {compatibleEdition} from '../src/studio.js'
import {widgetHost} from '../src/widgets.js'
import {paint} from './art.js'
import {esc,mathText,views,graphLab,arrayLab,traceView,flowView} from './views.js'
import {registry,instance,assess,machine} from '../src/activities.js'
import {checkSave,record,status,readPackage} from '../src/model.js'
const $=sel=>document.querySelector(sel),main=$('main')
const button=(href,label)=>`<a class="btn primary" href="#${href}">${esc(label)} <span class="arrow">→</span></a>`
const art=name=>`<canvas aria-hidden="true" data-art="${esc(name)}"></canvas>`
let store={},theme='auto',category='All courses',query=''
const builtInIds=new Set(catalog.map(c=>c.id))
let localCourses=[]
let debugging=false
try{debugging=sessionStorage.getItem('ck.debug.1')==='on'}catch{}
function setDebug(on){
 debugging=on
 try{sessionStorage.setItem('ck.debug.1',on?'on':'off')}catch{}
 $('dialog').close()
 render()
}
$('#debug-all').onchange=e=>setDebug(e.target.checked)
$('#debug-exit').onclick=()=>setDebug(false)
function warn(){ $('#storage').textContent='Storage unavailable. Save your course and progress before closing.' }
try {
 store=checkSave(JSON.parse(localStorage.getItem('ck.progress.1')||'{}'))
 theme=localStorage.getItem('ck.theme')||theme
 const saved=JSON.parse(localStorage.getItem('ck.courses.1')||'[]')
 if(Array.isArray(saved))for(const raw of saved.slice(0,25)){
  try{const c=readPackage(JSON.stringify(raw));if(!catalog.some(x=>x.id===c.id)){catalog.push(c);localCourses.push(c)}}catch{}
 }
}catch{warn()}
function persist(){
 try{localStorage.setItem('ck.progress.1',JSON.stringify(store));localStorage.setItem('ck.theme',theme)}catch{warn()}
 points()
}
function points(){
 const count=Object.values(store).flatMap(s=>Object.values(s)).filter(a=>a.passed).length
 $('#points').innerHTML='<span class="bolt">⚡</span> '+count*10+' XP'
}
const data=c=>debugging?(store[c.id]??{}):(store[c.id]??={})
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
function addLocalCourse(c,replace=false){
 const i=catalog.findIndex(x=>x.id===c.id)
 if(i!==-1){guard(replace&&!builtInIds.has(c.id)&&c.version>catalog[i].version,'A course with this ID is already in your library. Choose a unique ID.');catalog[i]=c;localCourses=localCourses.map(x=>x.id===c.id?c:x)}
 else{if(Object.keys(store[c.id]??{}).length)guard(confirm('Saved progress exists for this course ID. Reuse it only if this is the same course. Cancel to keep your progress unchanged and choose a different ID.'),'Import canceled; choose a different course ID.');guard(localCourses.length<25,'Your local library has 25 imported courses. Remove one before adding another.');catalog.push(c);localCourses.push(c)}
 try{localStorage.setItem('ck.courses.1',JSON.stringify(localCourses))}catch{warn();alert('Course added for this session. Browser storage is full or unavailable; download the course before closing.')}
 category='All courses';query=''
}
function removeLocalCourse(c){
 if(!confirm('Remove this course from your library? Saved progress is kept. Download the course first if you want a copy.'))return
 localCourses=localCourses.filter(x=>x.id!==c.id);catalog.splice(catalog.indexOf(c),1)
 try{localStorage.setItem('ck.courses.1',JSON.stringify(localCourses))}catch{warn()}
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
   if(f.size>2e6)throw Error('File too large.')
   const raw=await f.text()
   if(progress){
    const recovered=checkSave(JSON.parse(raw))
    if(!confirm('Replace current progress with this backup?'))return
    store=recovered;persist();$('dialog').close();render()
   }else{
    const c=studioCompile(raw,browserModules)
    addLocalCourse(c,confirmEdition(c));location.hash=path(c)
   }
 }catch(e){alert('Import failed. '+e.message+' To repair an AI response, use Create a course.')}
 }
 file.click()
}
$('#theme').value=theme
$('#theme').onchange=e=>{theme=e.target.value;persist();render()}
$('#settings').onclick=()=>$('dialog').showModal()
$('#backup').onclick=()=>download('coursekit.progress.json',store)
$('#restore').onclick=()=>upload(true)
function draw(){main.querySelectorAll('canvas').forEach(paint)}
function card(c,detail=false){
 const st=status(c,data(c))
 return `<article>${art(c.cover)}<div class="pad"><div class="eyebrow">${esc(c.category)}</div>
 <h2>${esc(c.title)}</h2><p>${esc(c.description)}</p>
 <small>${c.lessons.length} lessons · ${c.minutes>=60?'~'+Math.round(c.minutes/60)+' hr':'~'+c.minutes+' min'}</small>
 ${st.done.size?`<progress aria-label="Lessons complete" max="${c.lessons.length}" value="${st.done.size}"></progress><small>${st.done.size} completed</small>`:''}
 ${detail?button(path(c,st.next||c.lessons[0]),st.next?st.done.size?'Continue':'Start course':'Replay course'):
 button(path(c),st.done.size?'Continue learning':'Explore course')}</div></article>`
}
function library(){
 const categories=['All courses',...new Set(catalog.map(c=>c.category))]
 const active=catalog.find(c=>status(c,data(c)).done.size&&status(c,data(c)).next)
 main.innerHTML=`<section class="welcome-hero"><div class="hero-copy"><h1>Learn anything.<br><em>Make it yours.</em></h1><p>Build new skills with interactive courses, at your own pace. Explore the library or turn your favorite AI into a personal course creator.</p><div class="hero-actions">${active?`<a class="btn primary large" href="#course/${active.id}">Continue learning →</a>`:'<button class="primary large" id="browse-courses">Browse courses ↓</button>'}<a class="btn secondary large" href="#create">Create a course</a></div><p class="hero-note"><span>✓</span> Free to learn &nbsp; <span>✓</span> No account needed</p></div><div class="hero-visual">${art('header')}<div class="visual-card"><span class="visual-icon" aria-hidden="true">✦</span><div><strong>${catalog.length} courses to explore</strong><small>${catalog.reduce((n,c)=>n+c.lessons.length,0)} interactive lessons</small></div></div></div></section>
 <section class="catalog-section"><div class="row catalog-title"><div><h2>Explore courses</h2><p>Choose something you're curious about.</p></div><button id="open">↑ Import a course</button></div>
 <div class="filters">${categories.map(s=>`<button class="${category===s?'active':''}" aria-pressed="${category===s}">${esc(s)}</button>`).join('')}<input type="search" placeholder="Search courses…" aria-label="Search courses" value="${esc(query)}"></div>
 <div class="grid"></div></section>
 <section class="create-banner"><div><h2>Can't find the course you want?</h2><p>Bring a topic, PDF or notes to the AI you already use. We'll help you create an interactive course from its response.</p></div><a class="btn primary large" href="#create">Make my own course →</a></section>
 <footer class="site-footer"><div><strong>CourseKit</strong><small>Open learning for curious people.</small></div><div class="footer-links"><a href="#create">How to create a course</a><a href="https://github.com/dfromm91/CourseKit" target="_blank" rel="noreferrer">Project on GitHub ↗</a><button id="offline-copy">↓ Offline player</button></div></footer>`
 function filter(){
  $('.grid').innerHTML=catalog.filter(c=>(category==='All courses'||c.category===category)&&
    [c.title,c.category,c.description].join(' ').toLowerCase().includes(query.toLowerCase())).map(c=>card(c)).join('')||'<p>No matches. Try a different search or category.</p>'
  draw()
 }
 main.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{category=b.textContent;library()})
 $('.filters input').oninput=e=>{query=e.target.value;filter()}
 $('#open').onclick=()=>upload(false)
 if(!active)$('#browse-courses').onclick=()=>$('.catalog-section').scrollIntoView({block:'start'})
 $('#offline-copy').onclick=()=>{const a=document.createElement('a');a.href='./CourseKit.html';a.download='CourseKit.html';if(location.protocol==='file:'){alert('You are already using an offline player. Keep this HTML file and download any imported courses.');return}a.click()}
 filter()
}
function landing(c){
 const st=status(c,data(c))
 main.innerHTML=`<div class="cols"><div>${card(c,true)}
 <p><small>${esc(c.level)}<br>${esc(c.author)} · v${c.version}<br>${esc(c.rights)}</small></p>
 <div class="workbar"><a class="btn" href="#guide/${c.id}/${c.lessons[0].id}">Read any lesson</a><button id="save">↓ Download course</button>${builtInIds.has(c.id)?'':'<button id="remove-course">Remove from library</button>'}</div></div><section>
 <a href="#library">← Library</a><h1 class="unit">Learning path</h1>
 ${c.units.map(u=>`<h3 class="unit">${esc(u.title)}</h3>${c.lessons.filter(l=>l.unit===u.id).map(l=>{
 const open=debugging||st.available(l)
 const label=`<span class="node">${st.done.has(l.id)?'✓':l.boss?'★':c.lessons.indexOf(l)+1}</span><span>${esc(l.title)}<small>${esc(l.goal)}</small></span>${open?'→':'Locked'}`
 return open?`<a class="stop" href="#${path(c,l)}">${label}</a>`:`<button class="stop" disabled>${label}</button>`
 }).join('')}`).join('')}</section></div>`
 $('#save').onclick=()=>download(c.id+'.coursekit',c)
 if(!builtInIds.has(c.id))$('#remove-course').onclick=()=>removeLocalCourse(c)
 draw()
}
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
 <section class="panel"><div class="eyebrow">${esc(c.units.find(u=>u.id===l.unit).title)}</div>${reading(c,l)}
 ${l.graph?'<section class="lab"></section>':''}
 <hr><div class="row">${index?`<a href="${link(index-1)}">← Previous</a>`:''}
 ${available?`<a href="#${path(c,l)}">Practice this lesson</a>`:`<a href="#preview/${c.id}/${l.id}">Try without credit</a>`}
 ${index+1<c.lessons.length?`<a class="btn primary" href="${link(index+1)}">Next topic →</a>`:''}</div></section></section>`
 $('#jump').onchange=e=>{location.hash='guide/'+c.id+'/'+e.target.value}
 mountExploration(l)
 if(l.graph)graphLab($('.lab'),l.graph)
}

function lesson(c,l,index,preview=false){
 exploration.clear()
 if(index===undefined)index=Math.max(0,l.tasks.findIndex(t=>!data(c)[l.id+'/'+t.id]?.passed))
 const t=l.tasks[index],key=l.id+'/'+t.id,state=preview?{}:data(c),a=instance(t,state[key]?.tries||0)
 const explored=l.graph||a.type==='math.scale'
 const tested=(l.assesses||[]).map(k=>c.lessons.find(other=>other.teaches.includes(k)).title)

 main.innerHTML=`<section class="content"><div class="row"><a href="#${preview&&!debugging?'guide/'+c.id+'/'+l.id:path(c)}">← ${preview&&!debugging?'Reading mode':esc(c.title)}</a><small>Activity ${index+1} of ${l.tasks.length}</small></div>
 <div class="panel"><div class="eyebrow">${l.kind==='project'?'★ Project':l.kind==='assessment'?'★ Assessment':l.boss?'★ Boss challenge':'Lesson '+(1+c.lessons.indexOf(l))}</div>
 ${debugging?`<label class="debug-picker">Jump to activity <select id="debug-task">${l.tasks.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1} · ${esc(item.type)} · ${esc(item.q.slice(0,60))}</option>`).join('')}</select></label>`:preview?'<p><strong>Preview · No XP or progress is saved.</strong></p>':''}
 <h1>${esc(l.title)}</h1>
 ${index===0||!l.sections?lessonMaterial(c,l):'<details class="reading-revisit"><summary>Read lesson and worked examples</summary>'+lessonMaterial(c,l)+'</details>'}
 ${explored?'<section class="lab"></section>':''}
 ${tested.length?'<p><small>Brings together · '+esc(tested.join(' · '))+'</small></p>':''}

 <hr><h3>${(isMathCourse(c)?mathText:esc)(a.q)}</h3><form id="exercise"><div id="controls"></div>
 <div role="status" class="feedback"></div><div class="actions"><button class="primary">Check answer</button></div></form></div></section>`
 mountExploration(l)
 if(l.graph)graphLab($('.lab'),l.graph)
 else if(a.type==='math.scale')arrayLab($('.lab'))
 if(debugging)$('#debug-task').onchange=e=>{lesson(c,l,Number(e.target.value),true);$('#debug-task').focus()}
 const read=views.get(registry.get(a.type).view)(a,$('#controls'),isMathCourse(c)?mathText:esc)
 const note=$('.feedback')
 $('#exercise').onsubmit=e=>{
  e.preventDefault()
  try{
   const v=read(), result=assess(a,v), fresh=!state[key]?.passed
   const produce=registry.get(a.type).artifact
   const artifact=result.correct&&produce?readPackage(JSON.stringify(produce(a,v))):null
   if(artifact&&catalog.some(item=>item.id===artifact.id))throw Error('Choose a unique course ID before exporting this project.')
   if(!preview){record(state,key,result.correct,Date.now());persist()}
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
   if(!result.correct)return
   note.classList.add('good')
   $('#controls').querySelectorAll('input,select,textarea,button').forEach(n=>n.disabled=true)
   const st=status(c,state)
   const next=index+1<l.tasks.length
   if(!preview&&!next&&!st.next)note.textContent+='\n★ Course complete! You earned the '+c.title+' badge.'
   $('.actions').innerHTML=next?'<button type="button" class="primary">Continue →</button>':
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
 main.innerHTML=`<section class="content"><h1>${practice?'Practice':'Your progress'}</h1><p>${practice?'Due reviews appear first. Replay any lesson you’ve tried.':'First attempts measure recall. XP counts each solved activity once.'}</p><div id="list"></div></section>`
 const reviews=[]
 for(const c of catalog){
  const state=data(c),st=status(c,state),records=Object.values(state)
  if(!practice)$('#list').insertAdjacentHTML('beforeend',`<a class="stop" href="#${path(c)}"><span class="node">${!st.next?'★':st.done.size}</span><span>${esc(c.title)}<small>${st.done.size} of ${c.lessons.length} lessons · ${records.filter(x=>x.first).length} / ${records.length} correct on first try</small></span>→</a>`)
  for(const l of c.lessons){
   const due=Math.min(...l.tasks.map(t=>state[l.id+'/'+t.id]?.due??Infinity))
   if(Number.isFinite(due))reviews.push({c,l,due})
  }
 }
 if(practice)$('#list').innerHTML=reviews.sort((a,b)=>a.due-b.due).map(({c,l,due})=>`<a class="stop" href="#${path(c,l)}"><span>${esc(l.title)}<small>${esc(c.title)} · ${due<=Date.now()?'Due now':'Review '+new Date(due).toLocaleDateString()}</small></span>→</a>`).join('')||'Start a lesson to build your review queue. '+button('library','Find a course')
}
function render(){
 exploration.clear()
 const [page,id,lid]=location.hash.slice(1).split('/')
 const c=!page&&catalog.length===1?catalog[0]:['course','guide','preview'].includes(page)&&catalog.find(x=>x.id===id)
 const l=c&&c.lessons.find(x=>x.id===lid)
 document.body.dataset.subject=c&&isMathCourse(c)?'math':''
 document.body.dataset.theme=theme==='auto'?(c?.theme||'adventure'):theme
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(c?'library':page||'library')))
 points()
 $('#debug-bar').hidden=!debugging
 $('#debug-all').checked=debugging
 if(l&&page==='guide')guide(c,l)
 else if(l&&(page==='preview'||debugging))lesson(c,l,0,true)
 else if(l&&status(c,data(c)).available(l))lesson(c,l)
 else if(c)landing(c)
 else if(page==='create')studioPage()
 else if(['progress','practice'].includes(page))overview(page==='practice')
 else library()
 main.focus();window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
