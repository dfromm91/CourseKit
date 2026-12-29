import {esc} from './views.js'
import {status} from '../src/model.js'

// Keep navigation independent of grading. A partially completed lesson is resumable.
export function courseProgress(course,records,bookmark){
 const state=status(course,records)
 const pending=l=>!state.done.has(l.id)&&state.available(l)
 const started=l=>l.tasks.some(t=>records[l.id+'/'+t.id]?.tries)
 const last=course.lessons.find(l=>l.id===bookmark&&pending(l)&&started(l))
 const next=last||course.lessons.find(l=>pending(l)&&started(l))||state.next
 return {...state,next,started:course.lessons.some(started)}
}

export function duration(minutes){
 const h=Math.floor(minutes/60),m=minutes%60
 return [h&&h+' hr',m&&m+' min'].filter(Boolean).join(' ')
}

export function courseCard(c,st,detail=false){
 const n=c.lessons.length
 const next=st.next||c.lessons[0]
 const destination=detail?path(c,next):path(c)
 const label=detail?(!st.next?'Replay course':st.started?'Continue':'Start course'):'View course'
 const title=detail?'h1':'h3'
 return `<article class="course-card">
  ${art(c.cover)}
  <div class="pad">
   <div class="eyebrow">${esc(c.category)}${c.forkOf?" · Personal copy":""}</div>
   <${title}>${esc(c.title)}</${title}>
   <p>${esc(c.description)}</p>
   <small class="course-meta">${n} lesson${n===1?'':'s'} · ${duration(c.minutes)}</small>
   ${st.started?`<progress aria-label="Lessons complete" max="${n}" value="${st.done.size}"></progress>
    <small>${st.done.size} of ${n} complete</small>`:''}
   <a class="btn primary" href="#${destination}" aria-label="${label} · ${esc(c.title)}">${label}<span class="arrow" aria-hidden="true">→</span></a>
  </div>
 </article>`
}

function catalogHero(active){
 const current=active?.st.next
 return `<section class="welcome-hero">
  <div class="hero-copy">
   <h1>Learn by doing.<br><em>Make it yours.</em></h1>
   <p>Practice with instant feedback. Build an interactive course from scratch or turn your notes into lessons with AI.</p>
   <div class="hero-actions">
    ${current?`<a class="btn primary large" href="#${path(active.c,current)}">Resume lesson →</a>`:
      '<button class="primary large" id="browse-courses">Browse courses ↓</button>'}
    <a class="btn secondary large" href="#editor">Create a course</a>
   </div>
   <p class="hero-note">${current?esc(active.c.title)+' · '+esc(current.title):
     'Free to use &nbsp; · &nbsp; No account required &nbsp; · &nbsp; Works offline'}</p>
  </div>
  <div class="hero-visual">${art('header')}</div>
 </section>`
}

function createCard(){
 return `<article class="create-card">
  <div class="cover-icon" aria-hidden="true">+</div>
  <h3>Build your own course</h3>
  <p>Start with a topic, a PDF or your own notes. Choose the kinds of practice you want.</p>
  <a href="#editor" class="btn secondary">Open visual editor →</a>
 </article>`
}

function library(){
 const categories=[...new Set(catalog.map(c=>c.category))]
 if(category&&!categories.includes(category))category=''
 const entries=catalog.map(c=>({c,st:progressFor(c)}))
 const working=entries.filter(x=>x.st.started&&x.st.next)
 const active=working.find(x=>x.c.id===bookmark.course)||working[0]
 const count=catalog.reduce((n,c)=>n+c.lessons.length,0)
 main.innerHTML=`${catalogHero(active)}${dailyPanel()}
 <section class="catalog-section" aria-labelledby="catalog-title">
  <div class="row catalog-title">
   <div><h2 id="catalog-title" tabindex="-1">Course library</h2>
    <p>${catalog.length} course${catalog.length===1?'':'s'} · ${count} lesson${count===1?'':'s'}</p></div>
   <button id="open">↑ Import a course</button>
  </div>
  <div class="filters" role="group" aria-label="Filter courses">
   ${['',...categories].map(s=>`<button data-category="${esc(s)}" aria-pressed="${category===s}">${esc(s||'All courses')}</button>`).join('')}
   <input type="search" placeholder="Search courses" aria-label="Search courses" value="${esc(query)}">
  </div>
  <span class="sr-only" id="match-count" role="status"></span>
  <div class="grid"></div>
 </section>
 <footer class="site-footer">
  <div><strong>CourseKit</strong><small>${esc(releaseVersion)} · Open source under 0BSD</small></div>
  <div class="footer-links">
   <a href="https://github.com/dfromm91/CourseKit/blob/main/docs/studio.md" target="_blank" rel="noreferrer">Author guide ↗</a>
   <a href="https://github.com/dfromm91/CourseKit" target="_blank" rel="noreferrer">GitHub ↗</a>
   <a href="https://github.com/dfromm91/CourseKit/issues/new/choose" target="_blank" rel="noreferrer">Report an issue ↗</a>
   ${location.protocol==='file:'?'<span>Offline player</span>':'<a class="btn" href="./CourseKit.html" download="CourseKit.html">↓ Offline player</a>'}
  </div>
 </footer>`
 const search=$('.filters input')
 const filters=main.querySelectorAll('.filters button')
 function filter(){
  const term=query.trim().toLowerCase()
  const matches=entries.filter(({c})=>(!category||c.category===category)&&
   [c.title,c.category,c.description,c.level].join(' ').toLowerCase().includes(term))
  filters.forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.category)))
  $('#match-count').textContent=matches.length+' matching courses'
  $('.grid').innerHTML=matches.length?
   matches.map(({c,st})=>courseCard(c,st)).join('')+(!category&&!term&&matches.length%3===2?createCard():''):
   '<div class="empty-results"><h3>No matching courses</h3><p>Try a different keyword or clear the category filter.</p><button id="reset-filters">Clear filters</button></div>'
  if(!matches.length)$('#reset-filters').onclick=()=>{category=query=search.value='';filter();search.focus()}
  draw()
 }
 filters.forEach(b=>b.onclick=()=>{category=b.dataset.category;filter()})
 search.oninput=e=>{query=e.target.value;filter()}
 $('#open').onclick=()=>upload(false)
 if(!active)$('#browse-courses').onclick=()=>{
  $('#catalog-title').focus({preventScroll:true})
  $('.catalog-section').scrollIntoView({block:'start'})
 }
 filter()
}

function lessonLink(c,l,st,index){
 const open=debugging||st.available(l)
 const done=st.done.has(l.id)
 const locked=!open
 const sub=done?'Complete':locked?'Locked · Read':st.next===l?'Up next':'Practice'
 const dest=open?path(c,l):'guide/'+c.id+'/'+l.id
 return `<a class="stop${done?' complete':''}${locked?' read-only':''}" href="#${dest}">
  <span class="node">${done?'✓':l.boss?'★':index+1}</span>
  <span>${esc(l.title)}<small>${esc(l.goal)}</small></span>
  <span class="step-action">${sub} →</span>
 </a>`
}

function landing(c){
 const st=progressFor(c)
 const units=c.units.map(u=>({...u,lessons:c.lessons.filter(l=>l.unit===u.id)}))
 const expanded=units.length<=3||debugging
 const current=st.next||c.lessons[0]
 const groups=units.map(u=>{
  const n=u.lessons.filter(l=>st.done.has(l.id)).length
  const open=expanded||u.id===current.unit
  return `<details class="unit-group" ${open?'open':''}>
   <summary><span>${esc(u.title)}</span><small>${n} / ${u.lessons.length}</small></summary>
   ${u.lessons.map(l=>lessonLink(c,l,st,c.lessons.indexOf(l))).join('')}
  </details>`
 }).join('')
 main.innerHTML=`<a class="subnav" href="#library">← Course library</a>
 <div class="cols">
  <div class="course-summary">
   ${courseCard(c,st,true)}
   <div class="workbar">
    <a class="btn" href="#guide/${c.id}/${current.id}">Read any lesson</a>
    <a class="btn" href="#copy/${c.id}">Customize course</a>
    ${builtInIds.has(c.id)?'':`<a class="btn" href="#editor/${c.id}">Edit course</a><a class="btn" href="#edit/${c.id}">Edit a lesson with AI</a>`}
    <button id="save">↓ Download course</button>
    ${builtInIds.has(c.id)?'':'<button id="remove-course">Remove from library</button>'}
   </div>
   <p><small>${esc(c.level)}<br>${esc(c.author)} · v${c.version}<br>${esc(c.rights)}${c.forkOf?'<br>Adapted from '+esc(c.forkOf.title)+' · v'+c.forkOf.version:''}</small></p>
  </div>
  <section>
   <div class="row path-title"><h2>Learning path</h2>
    <button id="toggle-units">${expanded?'Collapse all':'Expand all'}</button></div>
   <p class="path-note">${debugging?'All activities are open for review.':st.done.size===c.lessons.length?'Course complete. Revisit any lesson for practice.':'Read any lesson now. Complete prerequisites to unlock graded practice.'}</p>
   ${groups}
  </section>
 </div>`
 const toggle=$('#toggle-units')
 const details=[...main.querySelectorAll('.unit-group')]
 const update=()=>{toggle.textContent=details.every(d=>d.open)?'Collapse all':'Expand all'}
 details.forEach(d=>d.ontoggle=update)
 toggle.onclick=()=>{
  const expand=!details.every(d=>d.open)
  details.forEach(d=>d.open=expand)
  update()
 }
 $('#save').onclick=()=>download(c.id+'.coursekit',c)
 if(!builtInIds.has(c.id))$('#remove-course').onclick=()=>removeLocalCourse(c)
 draw()
}
