import {compile,validKey} from './model.js'
import {capabilitySpecs,commonTypes} from './catalog.js'
import {guard,isText,registry} from './activities.js'
import {studioAuthor} from './studio.js'
import {validateWidget} from './widgets.js'

export function freshId(prefix,items){
 const taken=new Set(items.map(x=>x.id))
 let n=1
 while(taken.has(prefix+'-'+n))n++
 return prefix+'-'+n
}

export function blankExercise(type,tasks=[]){
 const id=freshId('exercise',tasks)
 const task={id,type,q:'',why:''}
 if(type==='choice'||type==='multi')return {...task,options:['',''],answer:type==='multi'?[]:-1}
 if(type==='number')return {...task,answer:null,tolerance:0}
 if(type==='order'||type==='match')return {...task,answer:['',''],...(type==='match'?{left:['','']}:{})}
 if(commonTypes.includes(type))return {...task,answer:['']}
 const example=capabilitySpecs().find(x=>x.id===type)?.example
 guard(example,'Choose an installed activity with an example.')
 return {...structuredClone(example),id}
}
export function addBuilderLesson(draft,unit){
 const all=draft.units.flatMap(u=>u.lessons)
 const id=freshId('lesson',[...all,...all.flatMap(l=>(l.teaches||[]).map(id=>({id})))])
 const l={id,title:'',goal:'',body:'',tasks:[blankExercise('choice')]}
 unit.lessons.push(l)
 return l
}
export function newBuilderDraft(course){
 if(course)return {...studioAuthor(structuredClone(course)),version:course.version+1}
 const unit={id:'unit-1',title:'Unit 1',lessons:[]}
 const draft={format:1,version:1,id:'course-'+[...crypto.getRandomValues(new Uint8Array(8))].map(n=>n.toString(16).padStart(2,'0')).join(''),title:'',category:'General',level:'Beginner',description:'',minutes:15,author:'Independent author',rights:'All rights reserved',theme:'adventure',cover:'castle',sources:[],units:[unit]}
 addBuilderLesson(draft,unit)
 return draft
}
export function removeBuilderOption(task,i){
 const list=task.options??task.answer
 list.splice(i,1)
 if(task.left)task.left.splice(i,1)
 if(task.type==='choice')task.answer=task.answer===i?-1:task.answer>i?task.answer-1:task.answer
 if(task.type==='multi')task.answer=task.answer.filter(k=>k!==i).map(k=>k>i?k-1:k)
}

export function exerciseIssue(t){
 if(!isText(t.q))return 'Write a question.'
 if(t.options){
  if(t.options.some(v=>!isText(v)))return 'Fill in each option or remove unused options.'
  if(new Set(t.options).size!==t.options.length)return 'Make each option distinct.'
  if(t.type==='choice'&&t.answer<0||t.type==='multi'&&!t.answer.length)return 'Mark the correct answer.'
 }
 if(t.type==='number'&&!Number.isFinite(t.answer))return 'Enter a numeric answer.'
 if(t.type==='cloze'&&!t.q.includes('___'))return 'Use three underscores (___) to mark the blank.'
 if(!isText(t.why))return 'Explain the answer.'
 try{registry.get(t.type).validate(t)}catch(e){return e.message}
 return ''
}

// Compilation always works on a copy. Drafts can be incomplete and never enter the player.
export function buildVisualCourse(draft,sequential=false,only=null){
 const c=structuredClone(draft)
 const lessons=c.units.flatMap(u=>u.lessons)
 if(only){
  const l=lessons.find(l=>l.id===only)
  guard(l,'Select a lesson to preview.')
  c.units=[{id:'preview',title:'Preview',lessons:[l]}]
  l.needs=[];delete l.assesses
  c.title=c.title||'Untitled course'
  c.minutes=15
 }else{
  guard(isText(c.title),'Enter a course title in Course details.')
  guard(Number.isInteger(c.minutes)&&c.minutes>=1&&c.minutes<=5000,'Enter a duration of 1 to 5,000 minutes in Course details.')
 }
 let previous
 for(const [ui,u] of c.units.entries()){
  if(!isText(u.title))throw Object.assign(Error('Name unit '+(ui+1)+'.'),{lessonId:u.lessons[0].id})
  for(const [i,l] of u.lessons.entries()){
   const at=u.title+' / '+(l.title||'Lesson '+(i+1))+' · '
   const require=(ok,msg,taskId)=>{if(!ok)throw Object.assign(Error(at+msg),{lessonId:l.id,taskId})}
   require(isText(l.title),'Enter a lesson title.')
   require(isText(l.body),'Write the reading.')
   if(!l.goal?.trim())l.goal=l.title
   if(!l.example?.trim())delete l.example
   for(const s of l.sections??[])require(isText(s.title)&&isText(s.text),'Complete the section heading and reading.')
   for(const w of l.writing??[])require(isText(w.prompt)&&isText(w.solution),'Complete the written practice prompt and solution.')
   if(l.widget)try{validateWidget(l.widget)}catch(e){require(false,e.message)}
   require(l.tasks.length,'Add at least one exercise.')
   for(const [j,t] of l.tasks.entries()){
    if(t.type==='number'&&t.tolerance===null)delete t.tolerance
    const msg=exerciseIssue(t)
    require(!msg,'Exercise '+(j+1)+' · '+msg,t.id)
   }
   if(sequential)l.needs=previous?[previous]:[]
   previous=l.id
  }
 }
 if(!c.description?.trim())c.description=c.units[0].lessons[0].goal
 for(const [key,value] of Object.entries({category:'General',level:'Beginner',author:'Independent author',rights:'All rights reserved'}))
  if(!isText(c[key]))c[key]=value
 guard(validKey(c.id),'Invalid draft ID.')
 return compile(c)
}

// History is transient and bounded. A typing session is one edit. Moving
// through the outline alone should never consume an undo step.
export function draftHistory(initial){
 const past=[],future=[]
 const snapshot=({selected,...content})=>({selected,json:JSON.stringify(content)})
 let current=snapshot(initial),group=null
 function change(state,token){
  const next=snapshot(state)
  if(next.json!==current.json){
   if(!token||group!==token)past.push(current)
   future.length=0
   group=token
   let chars=0
   for(let i=past.length-1;i>=0;i--){
    chars+=past[i].json.length
    if(i<past.length-30||chars>4000000){past.splice(0,i+1);break}
   }
  }else if(next.selected!==current.selected)group=null
  current=next
 }
 function restore(from,to){
  if(!from.length)return
  group=null
  to.push(current)
  current=from.pop()
  return {...JSON.parse(current.json),selected:current.selected}
 }
 return {change,undo:()=>restore(past,future),redo:()=>restore(future,past),
  get canUndo(){return past.length>0},get canRedo(){return future.length>0}}
}
export function duplicateLesson(draft,lesson){
 const u=draft.units.find(x=>x.lessons.includes(lesson))
 const newLesson=addBuilderLesson(draft,u)
 const copy={...structuredClone(lesson),id:newLesson.id,title:(lesson.title||'Untitled lesson').slice(0,4980)+' · Copy'}
 delete copy.teaches
 delete copy.v
 u.lessons.pop()
 u.lessons.splice(u.lessons.indexOf(lesson)+1,0,copy)
 return copy
}

export function resizeGrid(grid,rows,columns,augmented=false){
 guard(Number.isInteger(rows)&&rows>=1&&rows<=(augmented?3:4)&&
  Number.isInteger(columns)&&columns>=(augmented?2:1)&&columns<=4,'Check grid dimensions.')
 return Array.from({length:rows},(_,r)=>Array.from({length:columns},(_,c)=>{
  const src=grid[r]
  if(!src)return 0
  if(augmented&&c===columns-1)return src.at(-1)
  return c<src.length-Number(augmented)?src[c]:0
 }))
}

// Requiring a lesson that already depends on us would create a cycle.
export function blockedRequirements(lessons,lesson){
 const blocked=new Set(lesson.teaches??[lesson.id])
 const dependents=new Map()
 for(const l of lessons)for(const k of l.needs??[]){
  if(!dependents.has(k))dependents.set(k,[])
  dependents.get(k).push(l)
 }
 for(const k of blocked)for(const l of dependents.get(k)??[])
  for(const taught of l.teaches??[l.id])blocked.add(taught)
 return blocked
}
