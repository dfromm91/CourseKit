import {esc} from './views.js'
import {parseStudioText} from '../src/studio.js'
import {registry,isText} from '../src/activities.js'

// Compare stable IDs, including incomplete drafts that failed validation.
export function changeList(before,after){
 const changes=[]
 function fields(scope,a,b,skip){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
   if(skip.includes(key)||JSON.stringify(a[key])===JSON.stringify(b[key]))continue
   const label=['answer','answers','cases','target','rules','expr','start','scenes'].includes(key)?'Answer key · '+key:key
   changes.push([scope+' · '+label,a[key],b[key]])
  }
 }
 function compare(scope,oldList,newList,child){
  const index=list=>new Map((Array.isArray(list)?list:[]).filter(Boolean).map(x=>[x.id,x]))
  const a=index(oldList),b=index(newList)
  for(const id of new Set([...a.keys(),...b.keys()])){
   const label=scope+' '+id
   if(!a.has(id)||!b.has(id))changes.push([(a.has(id)?'Removed ':'Added ')+label,a.get(id),b.get(id)])
   else child(label,a.get(id),b.get(id))
  }
  if(a.size===b.size&&[...a.keys()].every(k=>b.has(k))&&JSON.stringify([...a.keys()])!==JSON.stringify([...b.keys()]))
   changes.push([scope+' order',[...a.keys()],[...b.keys()]])
 }
 fields('Course',before,after,['lessons','lock'])
 compare('Lesson',before.lessons,after.lessons,(name,a,b)=>{
  fields(name,a,b,['tasks'])
  compare(name+' · exercise',a.tasks,b.tasks,(n,x,y)=>fields(n,x,y,[]))
 })
 return changes
}
export function reviewChanges(a,b){
 const changes=changeList(a,b)
 const value=x=>esc(typeof x==='string'?x:JSON.stringify(x,null,2))
 return '<details class="changes" open><summary>Preview changes ('+changes.length+')</summary>'+
 changes.map(([name,x,y])=>'<div><strong>'+esc(name)+'</strong>'+
 (x===undefined?'':'<del>Before · '+value(x)+'</del>')+
 (y===undefined?'':'<ins>After · '+value(y)+'</ins>')+'</div>').join('')+'</details>'
}

export function bindEditor(get,raw,note){
 const box=get('form-fields'),toggle=get('form-toggle'),plain=get('raw-toggle')
 let index=0
 function mode(active){
  raw.hidden=active;box.hidden=!active
  toggle.setAttribute('aria-pressed',String(active));plain.setAttribute('aria-pressed',String(!active))
 }
 const reset=()=>{mode(false);index=0;box.innerHTML=''}
 plain.onclick=()=>mode(false)
 toggle.onclick=()=>{
  try{
   const draft=parseStudioText(raw.value)
   const lessons=(draft.lock?draft.lessons:(draft.unit?[draft.unit]:draft.units).flatMap(u=>u.lessons))
   if(!lessons.length||lessons.some(l=>!l||typeof l!=='object'||!Array.isArray(l.tasks)))
    throw Error('Use a course with complete lessons. Expand any shared modules first.')
   function render(){
    index=Math.min(index,lessons.length-1)
    const l=lessons[index],bindings=[]
    function field(obj,key,label,rows=1){
     const original=obj[key],num=typeof original==='number'
     const id=bindings.push({obj,key,num})-1
     const attr=' data-edit="'+id+'" required'
     const v=esc(original??'')
     return '<label class="field">'+esc(label)+(rows>1?'<textarea rows="'+rows+'"'+attr+'>'+v+'</textarea>':'<input '+(num?'type="number" step="any" ':'')+attr+' value="'+v+'">')+'</label>'
    }
    function task(t,i){
     const base=structuredClone({...draft.defaults,...draft.templates?.[t.use],...t})
     const group=bindings.length
     let html=field(base,'q','Question',2)+field(base,'why','Explanation',2)
     if(Array.isArray(base.options)){
      html+=base.options.map((_,j)=>field(base.options,j,'Option '+(j+1))).join('')
      if(['choice','multi'].includes(base.type)){
       html+='<fieldset><legend>Correct options</legend>'+base.options.map((_,j)=>
        '<label class="check-line"><input data-key="'+i+'" type="'+(base.type==='choice'?'radio':'checkbox')+'" name="key-'+i+'" value="'+j+'" '+([base.answer].flat().includes(j)?'checked':'')+'>Option '+(j+1)+'</label>').join('')+'</fieldset>'
      }
     }
     for(const key of registry.get(base.type)?.fields??[]){
      if(key==='options'||key==='answer'&&['choice','multi'].includes(base.type))continue
      const v=base[key]
      if(typeof v==='string'||typeof v==='number')html+=field(base,key,key==='answer'?'Answer':key,typeof v==='string'?2:1)
      else if(Array.isArray(v)&&v.every(x=>typeof x==='string'||typeof x==='number'))
       html+=v.map((_,j)=>field(v,j,key+' '+(j+1))).join('')
     }
     for(const b of bindings.slice(group)){
      // Override inherited values on this exercise only.
      b.save=()=>{const k=b.obj===base?b.key:Object.keys(base).find(k=>base[k]===b.obj);t[k]=base[k]}
     }
     return '<details class="exercise-edit"><summary>Exercise '+(i+1)+' · '+esc(base.type)+'</summary>'+html+'<p role="alert"></p></details>'
    }
    box.innerHTML='<label class="field">Lesson<select id="form-lesson">'+lessons.map((x,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+esc(x.title||x.id)+'</option>').join('')+'</select></label>'+
     field(l,'title','Lesson title')+field(l,'goal','Learning goal',2)+field(l,'body','Reading',6)+
     (l.example!==undefined?field(l,'example','Example',3):'')+
     (l.sections??[]).map(s=>field(s,'title','Section title')+field(s,'text','Section text',4)+(s.example!==undefined?field(s,'example','Example',2):'')).join('')+
     l.tasks.map(task).join('')+'<p class="quiet">Use Raw JSON for nested tables, rules and advanced settings.</p>'
    get('form-lesson').onchange=e=>{index=Number(e.target.value);render()}
    function validate(){
     for(const input of box.querySelectorAll('[data-edit]')){
      const b=bindings[input.dataset.edit]
      input.setAttribute('aria-invalid',String(b.num?!input.value||!input.validity.valid:!isText(input.value)))
     }
     box.querySelectorAll('.exercise-edit').forEach((el,i)=>{
      const t=l.tasks[i],a={...draft.defaults,...draft.templates?.[t.use],...t}
      let error=''
      try{
       if(!isText(a.q)||!isText(a.why))throw Error('Enter a question and explanation.')
       registry.get(a.type).validate(a)
      }catch(e){error=e.message}
      el.classList.toggle('invalid',!!error);el.querySelector('p').textContent=error
     })
    }
    box.oninput=e=>{
     const input=e.target
     if(input.dataset.edit!==undefined){
      const b=bindings[input.dataset.edit]
      b.obj[b.key]=b.num?(input.value===''?null:Number(input.value)):input.value
      b.save?.()
      if(b.obj===l&&b.key==='title')get('form-lesson').options[index].textContent=l.title
     }else if(input.dataset.key!==undefined){
      const i=input.dataset.key,t=l.tasks[i]
      t.answer=input.type==='radio'?Number(input.value):[...box.querySelectorAll('[data-key="'+i+'"]:checked')].map(x=>Number(x.value))
     }else return
     raw.value=JSON.stringify(draft,null,2);raw.oninput();validate()
    }
    validate()
   }
   render();mode(true)
  }catch(e){mode(false);note.textContent='Form View needs readable lesson JSON. '+e.message}
 }
 return reset
}
