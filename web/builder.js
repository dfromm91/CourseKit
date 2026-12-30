import {esc,mathText,views,graphLab} from './views.js'
import {blockedRequirements,draftHistory,duplicateLesson,resizeGrid,freshId,newBuilderDraft,addBuilderLesson,buildVisualCourse,blankExercise,removeBuilderOption,exerciseIssue} from '../src/builder.js'
import {exerciseGroups,findTools,commonTypes,capabilitySpecs,covers,themes} from '../src/catalog.js'
import {widgetSpecs} from '../src/widgets.js'
import {instance,registry,assess,guard} from '../src/activities.js'
import {studioAuthor,compatibleEdition,practiceWarnings} from '../src/studio.js'
import {reviewChanges} from './editor.js'
import {forkCourse} from '../src/customize.js'

function authorTabs(visual){
 return `<div class="author-tabs"><a href="#editor" ${visual?'aria-current="page"':''}>Visual editor</a>
  <a href="#create" ${visual?'':'aria-current="page"'}>AI &amp; import</a></div>`
}
const draftCache=new Map()
function builderPage(id){
 const old=localCourses.find(c=>c.id===id)
 if(id&&!old){
  main.innerHTML='<section class="panel"><h1>Course unavailable</h1><p>Open a personal course from your library or customize a built-in course to edit a copy.</p><a href="#library">Back to library</a></section>'
  return
 }
 const key='ck.draft.1.'+(id||'blank')
 let snapshot=null,offline=false
 try{snapshot=localStorage.getItem(key)}catch{offline=true}
 let state=draftCache.get(key)?.state
 const inMemory=draftCache.get(key)
 if(inMemory&&inMemory.snapshot!==snapshot){offline=true;snapshot=inMemory.snapshot}
 if(!state&&snapshot)try{state=JSON.parse(snapshot)}catch{offline=true}
 if(!state?.draft?.units?.[0]?.lessons?.length)state={draft:newBuilderDraft(old),sequential:false,selected:''}
 const history=draftHistory(state)
 let d=state.draft
 const all=()=>d.units.flatMap(u=>u.lessons)
 const selected=()=>all().find(l=>l.id===state.selected)
 const owner=l=>d.units.find(u=>u.lessons.includes(l))
 const counted=(n,name)=>n+' '+name+(n===1?'':'s')
 const specs=capabilitySpecs().filter(s=>s.example)
 const groups=exerciseGroups(specs)
 const labSpecs=widgetSpecs()
 let handlers=[],editing=null
 function travel(direction){
  const next=history[direction]()
  if(!next)return
  state=next;d=state.draft
  display()
  persistDraft()
  $('#draft-status').textContent+=' · '+(direction==='undo'?'Undone':'Redone')
 }
 function persistDraft(token){
  history.change(state,token)
  $('#undo').disabled=!history.canUndo
  $('#redo').disabled=!history.canRedo
  draftCache.set(key,{state,snapshot})
  try{
   if(offline)throw Error('Storage unavailable')
   if(localStorage.getItem(key)!==snapshot)throw Error('Another tab changed this draft. Download your work before reloading.')
   const raw=JSON.stringify(state)
   localStorage.setItem(key,raw)
   draftCache.get(key).snapshot=raw
   snapshot=raw
   $('#draft-status').textContent='Draft saved on this device'
  }catch(e){
   $('#draft-status').textContent='Unsaved on disk. '+e.message
  }
 }
 function forget(){
  draftCache.delete(key)
  try{if(!offline&&localStorage.getItem(key)===snapshot)localStorage.removeItem(key)}catch{}
 }
 function action(label,fn,cls='',attrs=''){
  return `<button type="button" class="${cls}" data-do="${handlers.push(fn)-1}" ${attrs}>${label}</button>`
 }
 function field(obj,k,label,placeholder='',rows=0,number=false){
  const value=esc(obj[k]??'')
  const change=el=>{
   obj[k]=number?(el.value===''?null:Number(el.value)):el.value
   if(k==='title'&&obj.id&&obj!==d){
    const labelEl=main.querySelector('[data-name="'+(obj.lessons?'unit-':'lesson-')+obj.id+'"]')
    if(labelEl)labelEl.textContent=el.value||'Untitled'
   }
  }
  const attrs=`data-property="${esc(k)}" data-bind="${handlers.push(change)-1}" placeholder="${esc(placeholder)}" maxlength="5000"`
  return `<label class="field">${esc(label)}${rows?`<textarea rows="${rows}" ${attrs}>${value}</textarea>`:`<input type="${number?'number':'text'}" ${attrs} value="${value}">`}</label>`
 }
 function select(label,values,current,fn){
  return `<label class="field">${esc(label)}<select data-pick="${handlers.push(el=>fn(el.value))-1}">${values.map(([v,s])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`
 }
 function message(e){
  const alert=$('#builder-error')
  alert.textContent=e.message
  const l=selected(),i=l?.tasks.findIndex(t=>t.id===e.taskId)
  const card=i>=0?$('#exercise-'+i):null
  let target
  if(card){
   card.classList.add('issue')
   const note=card.querySelector('.task-state')
   note.setAttribute('role','alert')
   target=card.querySelector('input:not([type=checkbox],[type=radio]):placeholder-shown,textarea:placeholder-shown')
   if(!l.tasks[i].q.trim())target=card.querySelector('[data-property=q]')
   else if(e.message.includes('correct answer'))target=card.querySelector('input[type=radio],input[type=checkbox]')
   else if(e.message.includes('distinct'))target=card.querySelector('.option-line input[type=text]')
   target??=card
  }else if(e.message.includes('course title')||e.message.includes('lesson title'))target=$('.workspace [data-property=title]:placeholder-shown')
  else if(e.message.includes('Write the reading'))target=$('[data-property=body]')
  else if(e.message.includes('duration'))target=$('[data-property=minutes]')
  if(target){
   target.setAttribute('aria-invalid','true')
   target.setAttribute('aria-describedby','builder-error')
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'})
  }else alert.focus()
 }
 function redraw(target,save=true){
  display()
  if(save)persistDraft()
  const node=target&&$(target)
  if(node){node.scrollIntoView({block:'nearest'});node.focus({preventScroll:true})}
 }
 function choose(l){
  state.selected=l?.id||''
  redraw('#work-title')
 }
 function addLesson(u){choose(addBuilderLesson(d,u))}
 function addUnit(){
  const unit={id:freshId('unit',d.units),title:'Unit '+(d.units.length+1),lessons:[]}
  d.units.push(unit)
  addLesson(unit)
 }
 function move(items,item,step){
  const i=items.indexOf(item)
  if(i+step<0||i+step>=items.length)return
  items.splice(i,1);items.splice(i+step,0,item)
  redraw()
 }
 function arrows(items,item,what){
  if(items.length<2)return ''
  const i=items.indexOf(item)
  return [-1,1].map(n=>action(n<0?'↑':'↓',()=>move(items,item,n),'mini',`aria-label="Move ${what} ${n<0?'up':'down'}" ${!items[i+n]?'disabled':''}`)).join('')
 }
 function remove(items,item,label){
  if(!confirm('Remove '+label+' from this draft?'))return
  items.splice(items.indexOf(item),1)
  const l=selected()
  if(!items.length&&l)for(const k of ['sections','writing'])if(l[k]===items)delete l[k]
  redraw()
 }
 function outline(l){
  return `<aside class="outline panel">
   <button class="show-outline" aria-expanded="false">Course outline <span>⌄</span></button>
   <div class="outline-body"><div class="eyebrow">Course outline</div>
   ${action('Course details',()=>choose(null),'outline-link',l?'':'aria-current="step"')}
   ${d.units.map((u,i)=>`<div class="outline-unit"><div class="row">
    <strong data-name="unit-${esc(u.id)}">${esc(u.title||'Untitled unit')}</strong>
    <div>${arrows(d.units,u,'unit')}</div></div>
    ${u.lessons.map((item,j)=>action(`<span>${i+1}.${j+1}</span><b data-name="lesson-${esc(item.id)}">${esc(item.title||'Untitled lesson')}</b>`,()=>choose(item),'outline-link',item===l?'aria-current="step"':'')).join('')}
    ${action('+ Add lesson',()=>addLesson(u),'outline-add')}
   </div>`).join('')}
   ${action('+ Add unit',addUnit,'wide')}
   <small>${counted(all().length,'lesson')} · ${counted(all().reduce((n,l)=>n+l.tasks.length,0),'exercise')}</small>
     ${action(old?'Reset draft':'Start over',()=>{
      if(confirm('Discard this working draft? Saved courses are unaffected.')){forget();builderPage(id)}
     },'quiet-btn')}
  </div></aside>`
 }
 function setup(){
  return `<div class="row"><h2 tabindex="-1" id="work-title">Course details</h2>
   ${action(old?'Edit first lesson →':'Write first lesson →',()=>choose(all()[0]),'primary')}</div>
   ${field(d,'title','Course title','Give your course a name')}
   ${field(d,'description','Description (optional)','What will learners be able to do?',2)}
   <div class="field-grid">${field(d,'category','Subject','e.g. Music theory')}${field(d,'level','Level','Beginner')}</div>
   <div class="field-grid">${field(d,'minutes','Estimated minutes','',0,true)}
    ${select('Theme',themes.map(t=>[t.id,t.label]),d.theme||'adventure',v=>{d.theme=v})}</div>
   <fieldset class="cover-choices"><legend>Course cover</legend>
    <div>${covers.map(cover=>action(art(cover)+'<span>'+esc(cover)+'</span>',()=>{d.cover=cover;redraw()},'',`aria-pressed="${d.cover===cover}"`)).join('')}</div>
   </fieldset>
   ${old?'<p class="quiet">This edition keeps the existing lesson prerequisites.</p>':`<label class="check-line"><input type="checkbox" data-bind="${handlers.push(el=>state.sequential=el.checked)-1}" ${state.sequential?'checked':''}>Unlock lessons in order as learners complete them</label>`}
   <details><summary>Author and usage rights</summary>${field(d,'author','Author')}${field(d,'rights','Usage rights')}</details>
   <div class="actions">${action('Continue to lesson →',()=>choose(all()[0]),'primary')}</div>`
 }
 function gridFields(obj,name,label,augmented=false){
  const grid=obj[name],r=grid.length,c=grid[0].length
  const sizes=(min,max)=>Array.from({length:max-min+1},(_,i)=>[String(min+i),String(min+i)])
  function resize(rows,cols){
   obj[name]=resizeGrid(grid,rows,cols,augmented)
   if(obj.op==='product'&&name==='left')obj.right=resizeGrid(obj.right,cols,obj.right[0].length)
   redraw()
  }
  const square=obj.op==='determinant'
  const fixedRows=obj.op==='product'&&name==='right'
  return `<fieldset class="edit-grid"><legend>${label}</legend>
   <div class="dimension-controls">
    ${fixedRows?'':select(square?'Size':'Rows',sizes(1,augmented?3:4),String(r),val=>resize(+val,square?+val:c))}
    ${square?'':select(augmented?'Unknowns':'Columns',sizes(1,augmented?3:4),String(c-Number(augmented)),val=>resize(r,+val+Number(augmented)))}
   </div>
   <div class="entry-grid" style="--cols:${c}">${grid.map((row,i)=>row.map((_,j)=>field(row,j,label+' row '+(i+1)+', '+(augmented&&j===c-1?'constant':'column '+(j+1)),'',0,true)).join('')).join('')}</div>
   ${augmented?'<small>Last column holds the constants.</small>':''}
  </fieldset>`
 }
 function matrixFields(t){
  const mode=select('Operation',[['product','Multiply'],['transpose','Transpose'],['determinant','Determinant']],t.op,op=>{
   t.op=op
   if(op==='product')t.right=resizeGrid([],t.left[0].length,1)
   else delete t.right
   if(op==='determinant')t.left=resizeGrid(t.left,t.left.length,t.left.length)
   redraw()
  })
  return mode+gridFields(t,'left',t.right?'Left matrix':'Matrix')+(t.right?gridFields(t,'right','Right matrix'):'')
 }
 function scalarFields(obj,keys,depth=0){
  if(depth>6)return ''
  return keys.map(k=>{
   const v=obj[k],label=Array.isArray(obj)?String(Number(k)+1):k.replace(/([A-Z])/g,' $1')
   if(v===undefined)return ''
   if(v===null)return field(obj,k,label,'',0,true)
   if(typeof v==='object')return `<fieldset class="nested"><legend>${esc(label)}</legend>${scalarFields(v,Object.keys(v),depth+1)}</fieldset>`
   if(typeof v==='boolean')return select(label,[['true','Yes'],['false','No']],String(v),s=>obj[k]=s==='true')
   return field(obj,k,label,'',typeof v==='string'&&(v.length>70||v.includes('\n'))?3:0,typeof v==='number')
  }).join('')
 }
 function optionFields(t,i){
  const pick=['choice','multi'].includes(t.type),many=t.type==='multi',match=t.type==='match'
  const list=pick?t.options:t.answer
  const min=['text','cloze'].includes(t.type)?1:2
  const label=pick?'Option':match?'Pair':t.type==='order'?'Step':'Accepted answer'
  const instruction=pick?'Mark the correct '+(many?'options':'option'):match?'Enter matching pairs':t.type==='order'?'Enter steps in the correct order':'Accepted answers'
  return `<fieldset class="answers"><legend>${instruction}</legend>${list.map((_,j)=>{
   const check=el=>{t.answer=many?(el.checked?[...t.answer,j]:t.answer.filter(n=>n!==j)):j}
   return `<div class="option-line">
    ${pick?`<label class="correct-mark"><input aria-label="Mark option ${j+1} correct" type="${many?'checkbox':'radio'}" name="correct-${i}" data-bind="${handlers.push(check)-1}" ${[t.answer].flat().includes(j)?'checked':''}></label>`:''}
    ${match?field(t.left,j,'Term '+(j+1),'Term'):''}
    ${field(list,j,label+' '+(j+1),match?'Match':label+' '+(j+1))}
    ${list.length>min?action('×',()=>{removeBuilderOption(t,j);redraw()},'mini',`aria-label="Remove ${label.toLowerCase()} ${j+1}"`):''}
   </div>`
  }).join('')}
  ${list.length<12?action('+ Add '+label.toLowerCase(),()=>{list.push('');if(match)t.left.push('');redraw()},'outline-add'):''}</fieldset>`
 }
 function activityPicker(choose,initial=''){
  const box=$('#builder-popup')
  box.onclose=null
  box.innerHTML=`<div class="row"><h2>Exercise library</h2><button id="picker-close">Cancel</button></div>
   <label class="field">Search exercises<input id="picker-search" type="search" placeholder="Try Python, fractions or routes" maxlength="100"></label>
   <div class="picker-tabs" role="group" aria-label="Exercise categories">
    ${['',...groups.map(g=>g.name)].map(name=>`<button data-category="${esc(name)}">${esc(name||'All')}</button>`).join('')}
   </div>
   <small id="picker-count" role="status"></small><div class="picker-list"></div>`
  const search=$('#picker-search')
  let active=initial
  function update(){
   const list=box.querySelector('.picker-list')
   box.querySelectorAll('[data-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.category===active)))
   let count=0
   list.innerHTML=groups.map(({name,items})=>{
    if(active&&active!==name)return ''
    const hits=findTools(search.value,items.map(s=>({...s,tags:[...s.tags,s.label,name,s.example.q]})))
    if(!hits.length)return ''
    count+=hits.length
    return `<h3>${esc(name)}</h3>`+hits.map(s=>`<button data-hit="${esc(s.id)}"><strong>${esc(s.label)}</strong><small>${esc(s.example.q)}</small></button>`).join('')
   }).join('')
   $('#picker-count').textContent=count?counted(count,'exercise type'):'No results. Try a different word or select All.'
   for(const btn of list.querySelectorAll('button'))btn.onclick=()=>{
    box.close()
    choose(btn.dataset.hit)
   }
  }
  box.querySelectorAll('[data-category]').forEach(btn=>btn.onclick=()=>{active=btn.dataset.category;update()})
  search.oninput=()=>{active='';update()}
  $('#picker-close').onclick=()=>box.close()
  update();box.showModal();box.scrollTop=0;search.focus({preventScroll:true})
 }
 function typePicker(t,replace){
  const handler=handlers.push(el=>{
   if(el.value.startsWith(':')){
    const name=el.value.slice(1)
    el.value=t.type
    activityPicker(replace,name)
   }else replace(el.value)
  })-1
  const quick=groups.flatMap(g=>g.items).filter(s=>commonTypes.includes(s.id)||s.id===t.type)
  return `<label class="field">Exercise type<select data-pick="${handler}">
   ${quick.map(s=>`<option value="${esc(s.id)}" ${t.type===s.id?'selected':''}>${esc(s.label)}</option>`).join('')}
   <optgroup label="Browse by subject">${groups.slice(1).map(g=>`<option value=":${esc(g.name)}">${esc(g.name)}…</option>`).join('')}</optgroup>
  </select></label>`
 }
 function partFields(t,i){
  const tiles=t.type==='sequence.build',parts=tiles?t.tiles:t.lines,label=tiles?'Tile':'Line'
  const target='#exercise-'+i
  function removePart(j){
   const id=parts[j][0]
   if(t.answers.some(key=>key.includes(id))&&!confirm('Remove this '+label.toLowerCase()+' from all accepted answers? Check the remaining answers before saving.'))return
   parts.splice(j,1)
   t.answers=t.answers.map(key=>key.filter(v=>v!==id))
   redraw(target)
  }
  return `<fieldset class="part-bank"><legend>${tiles?'Available tiles':'Source lines'}</legend>
   <p>${tiles?'Put tiles in the order learners should see them. Leave decoys out of your answers.':'Use one sentence, code line or log entry per field. Learners will see line numbers.'}</p>
   ${parts.map((pair,j)=>`<div class="part-row">${field(pair,1,label+' '+(j+1),label+' text')}
    <div class="tools">${arrows(parts,pair,label.toLowerCase())}
    ${parts.length>2?action('×',()=>removePart(j),'mini',`aria-label="Remove ${label.toLowerCase()} ${j+1}"`):''}</div></div>`).join('')}
   ${parts.length<(tiles?16:24)?action('+ Add '+label.toLowerCase(),()=>{
    parts.push([freshId(tiles?'tile':'line',parts.map(([id])=>({id}))),''])
    redraw(target+' .part-row:last-of-type input')
   },'outline-add'):''}
   </fieldset>
   <p>${tiles?'Build each valid answer below. Identical tiles can trade places.':'Mark the lines learners must select together. Use “No lines match” only for a passage with no correct lines.'}</p>
   ${t.answers.map((_,j)=>`<fieldset class="part-key"><legend>Accepted answer ${j+1}</legend>
    <div data-key="${j}"></div>
    ${t.answers.length>1?action('Remove answer '+(j+1),()=>{t.answers.splice(j,1);redraw(target)},'quiet-btn'):''}
   </fieldset>`).join('')}
   ${t.answers.length<8?action('+ Alternative answer',()=>{
    t.answers.push([])
    redraw(target+' [data-key="'+(t.answers.length-1)+'"] '+(tiles?'button':'input'))
   },'outline-add'):''}`
 }
 // Keep author and learner controls identical. Edits are scoped to the key
 // being changed and never written to the learner's attempt history.
 function mountKeys(card){
  if(!card.querySelector('[data-key]'))return
  const t=selected().tasks[Number(card.id.slice('exercise-'.length))]
  const field=t.type==='sequence.build'?'tiles':'lines'
  const shown={...t,[field]:t[field].map(([id,s],j)=>[id,s.trim()?s:'(empty '+(j+1)+')'])}
  card.querySelectorAll('[data-key]').forEach(box=>{
   const j=Number(box.dataset.key)
   views.get(t.type)(shown,box,esc,{initial:t.answers[j],onChange(ids){
    t.answers[j]=ids
    checkTasks()
    persistDraft()
   }})
  })
 }
 function scenarioFields(t,i){
  const scenes=t.scenes
  const label=s=>s.id+' · '+(s.text.trim().slice(0,45)||'New scene')
  const starter=select('Starting decision',scenes.filter(s=>s.choices).map(s=>[s.id,label(s)]),t.start,v=>t.start=v)
  const nextChoice=list=>({id:freshId('option',list),label:'',next:'',feedback:''})
  function add(ending){
   const id=freshId(ending?'ending':'decision',scenes)
   const choices=[nextChoice([])]
   choices.push(nextChoice(choices))
   scenes.push(ending?{id,text:'',pass:false}:{id,text:'',choices})
   redraw('#exercise-'+i+' .scenario-edit:last-of-type textarea')
  }
  function removeScene(scene){
   if(!confirm('Remove this scene? You will need to reconnect any choices that led to it.'))return
   scenes.splice(scenes.indexOf(scene),1)
   if(t.start===scene.id)t.start=scenes.find(s=>s.choices).id
   for(const s of scenes)for(const c of s.choices||[])if(c.next===scene.id)c.next=''
   redraw('#exercise-'+i)
  }
  function sceneFields(scene,j){
   const destinations=[['','Choose a destination'],...scenes.filter(s=>s!==scene).map(s=>[s.id,label(s)])]
   const rows=scene.choices
   const canRemove=scenes.length>3&&scenes.some(s=>s!==scene&&s.choices)
   return `<fieldset class="scenario-edit" data-scene="${esc(scene.id)}"><legend>${rows?'Decision':'Ending'} · ${esc(scene.id)}</legend>
    ${field(scene,'text',rows?'Situation':'Outcome','Describe this moment',2)}
    ${rows?rows.map((c,k)=>`<section class="scene-edge">
      ${field(c,'label','Choice '+(k+1),'What could the learner do?')}
      ${select('Go to',destinations,c.next,v=>c.next=v)}
      ${field(c,'feedback','Feedback','What happens after this choice?',2)}
      ${rows.length>2?action('Remove choice '+(k+1),()=>{rows.splice(k,1);redraw('#exercise-'+i)},'quiet-btn'):''}
     </section>`).join(''):select('Result',[['pass','Pass'],['retry','Try again']],scene.pass?'pass':'retry',v=>scene.pass=v==='pass')}
    <div class="tools">
     ${rows&&rows.length<5?action('+ Add choice',()=>{
      rows.push(nextChoice(rows))
      redraw('#exercise-'+i+' .scenario-edit:nth-of-type('+(j+1)+') .scene-edge:last-of-type input')
     }):''}
     ${canRemove?action('Remove scene',()=>removeScene(scene),'quiet-btn'):''}
    </div>
   </fieldset>`
  }
  return `<div class="scenario-fields">
   <p>Connect each choice to another decision or an ending. Include a passing route and a route to retry. Every scene must be reachable without looping.</p>
   ${starter}${scenes.map(sceneFields).join('')}
   ${scenes.length<16?`<div class="tools">${action('+ Add decision',()=>add(false))}${action('+ Add ending',()=>add(true))}</div>`:''}
  </div>`
 }
 function codeFields(t,i){
  const arm=t.type==='arm.words'
  return `<div class="code-author">
   ${arm?`<p>Start with the input in w0. Return an unsigned 32-bit word in w0 using mov, add and sub. Learners start with a blank editor.</p>
   ${field(t,'answer','Reference solution','add w0, w0, w0',4)}`:`<p>Write one function with a single integer input. The solution must pass every test. Leave something for the learner to fix.</p>
   ${field(t,'starter','Starter code','def double(n):',4)}
   ${field(t,'answer','Reference solution','def double(n):',5)}`}
   <fieldset><legend>Test cases</legend>
   ${t.cases.map((row,j)=>`<div class="case-row">${field(row,0,'Input '+(j+1),'Integer',0,true)}${field(row,1,'Expected '+(j+1),'Integer',0,true)}
    ${t.cases.length>2?action('×',()=>{t.cases.splice(j,1);redraw('#exercise-'+i)},'mini',`aria-label="Remove test ${j+1}"`):''}</div>`).join('')}
   ${t.cases.length<10?action('+ Add test',()=>{t.cases.push([null,null]);redraw();$('#exercise-'+i+' .case-row:last-of-type input').focus()},'outline-add'):''}
   </fieldset>
  </div>`
 }
 function taskCard(l,t,i){
  const advanced=!commonTypes.includes(t.type)
  const spec=specs.find(x=>x.id===t.type)
  function replace(type){
   if(type===t.type)return
   if((t.q||t.why||t.options?.some(Boolean)||t.answer?.some?.(Boolean)||Number.isFinite(t.answer)&&t.answer>=0)&&!confirm('Change exercise type? This replaces the current question and answers.')){redraw();return}
   l.tasks[i]={...blankExercise(type),id:t.id}
   redraw('#exercise-'+i)
  }
  return `<section class="practice-card" id="exercise-${i}" tabindex="-1">
   <div class="row"><h3>Exercise ${i+1}</h3><div class="tools">${arrows(l.tasks,t,'exercise')}${action('Duplicate',()=>{
    l.tasks.splice(i+1,0,{...structuredClone(t),id:freshId('exercise',l.tasks)})
    redraw('#exercise-'+(i+1))
   },'quiet-btn')}${action('Remove',()=>remove(l.tasks,t,'this exercise'),'quiet-btn')}</div></div>
   <div class="type-row">${typePicker(t,replace)}${action('Browse types',()=>activityPicker(replace))}</div>
   ${advanced?`<details><summary>How to configure this activity</summary><p>${esc(spec?.usage||'')}</p></details>`:''}
   ${field(t,'q','Question',t.type==='cloze'?'Use ___ for the missing word':'What would you like to ask?',2)}
   ${['code.python','arm.words'].includes(t.type)?codeFields(t,i):t.type==='math.matrix'?matrixFields(t):t.type==='scenario.path'?scenarioFields(t,i):['sequence.build','text.select'].includes(t.type)?partFields(t,i):advanced?scalarFields(t,spec?.fields||[]):t.type==='number'?`<div class="field-grid">${field(t,'answer','Correct answer','Enter a number',0,true)}${field(t,'tolerance','Allowed error','0',0,true)}</div>`:optionFields(t,i)}
   ${field(t,'why','Explanation','Explain why the answer is correct.',2)}
   <div class="row"><small class="task-state"></small>${action('Try exercise',()=>preview(l,i,true),'quiet-btn')}</div>
  </section>`
 }
 function labFields(w){
  if(!w)return ''
  const prompt=field(w,'prompt','Lab instructions','',2)
  const help=`<p class="quiet">${esc(labSpecs.find(s=>s.id===w.type)?.usage||'')}</p>`
  if(w.type==='math.rows')return prompt+gridFields(w,'rows','Augmented matrix',true)
  if(w.type!=='math.plane')return prompt+help+scalarFields(w,Object.keys(w).filter(k=>!['type','version','prompt'].includes(k)))
  const mode=select('Plane activity',[['map','Transform a vector'],['combine','Combine vectors'],['project','Project onto a line']],w.mode,v=>{
   w.mode=v
   if(v==='project')delete w.v
   else w.v??=[0,1]
   redraw('#lab-options')
  })
  return mode+prompt+help+scalarFields(w,['u','v','start'])
 }
 function requirements(l){
  const lessons=all()
  if(lessons.length<2)return ''
  if(state.sequential)return '<p class="quiet">Lessons unlock in outline order. Change this in Course details to choose prerequisites individually.</p>'
  const blocked=blockedRequirements(lessons,l)
  const options=lessons.filter(x=>x!==l).flatMap(x=>{
   const taught=x.teaches??[x.id]
   return taught.map(skill=>{
    const locked=blocked.has(skill)||l.assesses?.includes(skill)
    const index=handlers.push(input=>{
     const needs=new Set(l.needs??[])
     if(input.checked)needs.add(skill)
     else needs.delete(skill)
     l.needs=[...needs]
     $('#needs-count').textContent=String(l.needs.length)
    })
    return `<label class="check-line"><input type="checkbox" data-bind="${index}" ${l.needs?.includes(skill)?'checked':''} ${locked?'disabled':''}>
     ${esc(x.title||'Untitled lesson')}${taught.length>1?' · '+esc(skill):''}${locked?(blocked.has(skill)?' (depends on this lesson)':' (assessed here)'):''}</label>`
   })
  })
  return `<details class="requirements"><summary>Prerequisites (<span id="needs-count">${l.needs?.length||0}</span>)</summary>
    <p class="quiet">Choose what learners must complete first.</p>${options.join('')}</details>`
 }
 function lessonForm(l){
  const u=owner(l)
  function deleteLesson(){
   const skills=l.teaches??[l.id]
   const dependent=all().find(x=>x.needs?.some(n=>skills.includes(n)))
   if(dependent)throw Error('This lesson is required by '+dependent.title+'. Remove that dependency before deleting it.')
   if(!confirm('Remove this lesson and its exercises from the draft?'))return
   u.lessons.splice(u.lessons.indexOf(l),1)
   if(!u.lessons.length)d.units.splice(d.units.indexOf(u),1)
   choose(all()[0])
  }
  function addTask(type){
   l.tasks.push(blankExercise(type,l.tasks))
   redraw('#exercise-'+(l.tasks.length-1))
  }
  function setLab(v){
   if(l.widget&&!confirm('Replace the current interactive lab?')){redraw();return}
   if(v)l.widget=structuredClone(labSpecs.find(x=>x.id===v).example)
   else delete l.widget
   redraw('#lab-options')
  }
  return `<div class="row"><h2 id="work-title" tabindex="-1">Lesson ${all().indexOf(l)+1}</h2>
   <div class="tools">${arrows(u.lessons,l,'lesson')}${action('Duplicate lesson',()=>choose(duplicateLesson(d,l)),'quiet-btn')}${all().length>1?action('Delete lesson',deleteLesson,'quiet-btn'):''}</div></div>
   <div class="field-grid">${field(u,'title','Unit name')}${field(l,'title','Lesson title','Name this lesson')}</div>
   ${field(l,'goal','Learning goal (optional)','What will learners practice?')}
   ${requirements(l)}
   ${field(l,'body','Reading','Explain the main idea. Leave a blank line between paragraphs.',5)}
   ${field(l,'example','Worked example (optional)','Show the steps or a concrete example.',2)}
   ${(l.sections||[]).map(s=>`<section class="extra-block">${field(s,'title','Section heading')}${field(s,'text','Section reading','',4)}${s.example!==undefined?field(s,'example','Example','',2):''}${action('Remove section',()=>remove(l.sections,s,'this section'),'quiet-btn')}</section>`).join('')}
   ${(l.writing||[]).map(w=>`<section class="extra-block">${field(w,'prompt','Written practice','',2)}${field(w,'solution','Model solution','',3)}${action('Remove prompt',()=>remove(l.writing,w,'this prompt'),'quiet-btn')}</section>`).join('')}
   <div class="tools">
    ${(l.sections?.length||0)<12?action('+ Reading section',()=>{(l.sections??=[]).push({title:'',text:''});redraw('#lab-options')}):''}
    ${(l.writing?.length||0)<8?action('+ Written practice',()=>{(l.writing??=[]).push({prompt:'',solution:''});redraw('#lab-options')}):''}
   </div>
   <div id="lab-options" tabindex="-1">${select('Interactive lab',[['','No lab'],...labSpecs.map(s=>[s.id,s.summary])],l.widget?.type||'',setLab)}
    ${labFields(l.widget)}</div>
   <hr><h2>Practice</h2>
   ${l.tasks.map((t,i)=>taskCard(l,t,i)).join('')}
   <div class="row"><div class="tools">${action('+ Add exercise',()=>addTask('choice'))}${action('Add from library',()=>activityPicker(addTask),'quiet-btn')}</div>${action('Preview lesson →',()=>preview(l,0),'primary')}</div>
   <hr><div class="row">${action('+ New lesson in this unit',()=>addLesson(u),'outline-add')}${action('Review course',review)}</div>`
 }
 function preview(l,i,single=false){
  // Check only this lesson. Other units may still be blank.
  const draft=single?{...d,units:[{id:'sample',title:'Sample',lessons:[{id:l.id,title:l.title||'Exercise preview',body:l.body||'Try your question below.',tasks:[l.tasks[i]]}]}]}:d
  if(single)i=0
  const c=buildVisualCourse(draft,state.sequential,l.id)
  const item=c.lessons[0],a=instance(item.tasks[i],0)
  const fmt=isMathCourse(c)?mathText:esc
  editing=window.scrollY
  const box=$('#builder-popup')
  box.innerHTML=`<div class="row"><strong>Lesson preview</strong><button id="back-editor">Back to editor</button></div>
   <hr><h2>${esc(item.title)}</h2>${lessonMaterial(c,item)}${item.graph?'<div class="lab"></div>':''}
   <hr><label class="field" ${single?'hidden':''}>Exercise<select id="preview-jump">${item.tasks.map((t,j)=>`<option value="${j}" ${j===i?'selected':''}>${j+1} · ${esc(t.q.slice(0,75))}</option>`).join('')}</select></label>
   <h3>${fmt(a.q)}</h3><form id="try-task"><div id="controls"></div><div class="feedback" role="status"></div>
   <button class="primary">Check answer</button></form>`
  if(!box.open)box.showModal()
  box.onclose=()=>{exploration.clear();box.innerHTML='';window.scrollTo(0,editing)}
  $('#back-editor').onclick=()=>box.close()
  $('#preview-jump').onchange=e=>preview(l,Number(e.target.value))
  mountExploration(item)
  if(item.graph)graphLab($('.lab'),item.graph)
  const read=views.get(registry.get(a.type).view)(a,$('#controls'),fmt)
  $('#controls').oninput=()=>{
   const note=box.querySelector('.feedback')
   note.classList.remove('good')
   note.textContent=''
  }
  $('#try-task').onsubmit=e=>{
   e.preventDefault()
   const note=box.querySelector('.feedback')
   try{
    const r=assess(a,read())
    note.classList.toggle('good',r.correct)
    note.textContent=(r.correct?'Correct! ':'Try again. ')+r.feedback
   }catch(err){note.classList.remove('good');note.textContent=err.message}
  }
  box.scrollTop=0
  if(i)$('#preview-jump').focus()
 }
 function review(){
  const c=buildVisualCourse(d,state.sequential)
  const copy=old&&!compatibleEdition(old,c)
  const final=copy?forkCourse(c,c.title.slice(0,105)+' · Revised',new Set([...catalog.map(x=>x.id),...Object.keys(store),...retained.map(x=>x?.id)])):c
  const notes=practiceWarnings(c)
  const box=$('#builder-popup')
  box.onclose=null
  box.innerHTML=`<div class="row"><h2>Review course</h2><button id="back-editor">Keep editing</button></div>
   <h3>${esc(final.title)}</h3>
   <p>${counted(final.units.length,'unit')} · ${counted(final.lessons.length,'lesson')} · ${counted(final.lessons.reduce((n,l)=>n+l.tasks.length,0),'exercise')}</p>
   ${copy?'<p>Existing exercises changed or were removed. This saves a separate copy with fresh progress and keeps the previous edition.</p>':old?'<p>Saving updates your local edition and keeps completed exercises.</p>':'<p>This course will be saved in your browser. Download a file to keep a backup or share it.</p>'}
   ${notes.length?'<details><summary>Review '+notes.length+' suggestions</summary>'+notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</details>':''}
   ${old?reviewChanges(old,c):''}
   <div class="actions"><button id="commit-draft" class="primary">${copy?'Save separate copy':old?'Update course':'Save to library'}</button>
   <button id="export-draft">Download JSON</button></div>
   <p id="save-problem" role="alert"></p>`
  box.showModal()
  $('#back-editor').onclick=()=>box.close()
  $('#export-draft').onclick=()=>download(final.id+'.json',studioAuthor(final))
  $('#commit-draft').onclick=()=>{
   try{
    guard(!offline&&localStorage.getItem(key)===snapshot,'This draft changed elsewhere. Download a copy before reloading.')
    const saved=JSON.parse(localStorage.getItem('ck.courses.1')||'[]')
    guard(canSaveCourses&&JSON.stringify(saved)===librarySnapshot,'Your library changed in another tab or is unavailable. Download a copy before reloading.')
    guard(!old||copy||old.version===state.draft.version-1,'A newer edition exists. Download this draft to preserve it.')
    guard(!old||copy||catalog.find(x=>x.id===old.id)===old,'Reload the latest edition first.')
    addLocalCourse(final,!!old&&!copy,true)
    forget();box.close();location.hash=path(final)
   }catch(e){$('#save-problem').textContent=e.message+' You can still download the JSON.'}
  }
 }
 function checkTasks(){
  const l=selected()
  if(!l)return
  main.querySelectorAll('.task-state').forEach((node,i)=>{
   const issue=exerciseIssue(l.tasks[i])
   node.textContent=issue||'Ready to try'
   node.classList.toggle('good',!issue)
  })
 }
 function display(){
  handlers=[]
  const l=selected()
  main.innerHTML=`<section class="builder">
   ${authorTabs(true)}
   <div class="builder-top row">
    <div><h1>${l?esc(d.title||'Untitled course'):'Course editor'}</h1><small id="draft-status">${offline?'Storage unavailable · download before leaving':snapshot?'Draft saved on this device':'Changes save on this device'}</small></div>
    <div class="tools edit-tools">
     ${action('Undo',()=>travel('undo'),'','id="undo" '+(history.canUndo?'':'disabled'))}
     ${action('Redo',()=>travel('redo'),'','id="redo" '+(history.canRedo?'':'disabled'))}
     ${action('Preview',()=>preview(l||all()[0],0))}
     ${action('Review &amp; save',review,'primary')}
    </div>
   </div>
   <div class="builder-grid">
    ${outline(l)}
    <div class="panel workspace">
     <div id="builder-error" role="alert" tabindex="-1"></div>
     ${l?lessonForm(l):setup()}
    </div>
   </div>
   <dialog id="builder-popup" aria-label="Course review and preview"></dialog>
  </section>`
  const root=$('.builder')
  root.querySelectorAll('.practice-card').forEach(mountKeys)
  const toggle=$('.show-outline')
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
  root.querySelectorAll('[data-do]').forEach(el=>el.onclick=()=>{
   try{handlers[el.dataset.do]()}catch(e){
    const target=e.lessonId&&all().find(x=>x.id===e.lessonId)
    if(target&&target!==l)choose(target)
    else if(!target&&e.message.includes('Course details'))choose(null)
    message(e)
   }
  })
  root.querySelectorAll('[data-bind]').forEach(el=>el.oninput=()=>{
   handlers[el.dataset.bind](el)
   if(el.matches('.scenario-edit [data-property=text]')){
    const id=el.closest('.scenario-edit').dataset.scene
    for(const o of el.closest('.scenario-fields').querySelectorAll('option'))if(o.value===id)o.textContent=id+' · '+(el.value.trim().slice(0,45)||'New scene')
   }
   if(el.closest('.part-bank'))mountKeys(el.closest('.practice-card'))
   $('#builder-error').textContent=''
   root.querySelectorAll('.issue').forEach(n=>n.classList.remove('issue'))
   root.querySelectorAll('[aria-invalid=true]').forEach(n=>{n.removeAttribute('aria-invalid');n.removeAttribute('aria-describedby')})
   checkTasks();persistDraft(el.matches('input[type=text],input[type=number],textarea')?el:undefined)
  })
  root.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{
   handlers[el.dataset.pick](el)
   if(el.isConnected){
    $('#builder-error').textContent=''
    checkTasks()
   }
   persistDraft()
  })
  checkTasks();draw()
 }
 display()
}
