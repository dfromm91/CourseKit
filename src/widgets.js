import {guard,whole,isText} from './activities.js'
import {esc,matrixView} from '../web/views.js'

// Trusted build-time extensions. A lesson selects one installed ID and supplies data.
export const widgets=new Map()
export function installWidget(id,version,factory){
 guard(typeof factory==='function'&&whole(version,1,100)&&!widgets.has(id),'CK15 invalid widget entry')
 const p=factory({guard,whole,isText,esc,matrixView})
 guard(p?.id===id&&p.version===version&&isText(p.summary)&&isText(p.usage)&&
  typeof p.validate==='function'&&typeof p.mount==='function','CK15 widget contract mismatch '+id)
 guard(Array.isArray(p.fields)&&new Set(p.fields).size===p.fields.length&&p.fields.every(f=>
  typeof f==='string'&&/^[a-z][a-zA-Z0-9]*$/.test(f)&&!['type','version','prompt','constructor'].includes(f)),'CK15 invalid widget fields')
 widgets.set(id,p)
 return p
}
export function validateWidget(w){
 const p=widgets.get(w?.type)
 guard(p&&p.version===w.version,'unknown widget or incompatible version')
 guard(isText(w.prompt)&&w.prompt.length<=600,'include a brief widget prompt')
 guard(Object.keys(w).every(k=>['type','version','prompt',...p.fields].includes(k)),'unexpected widget field')
 guard(JSON.stringify(w).length<=8000,'widget configuration too large')
 p.validate(w)
 return p
}
export function widgetSpecs(){
 return [...widgets.values()].map(({id,version,summary,usage,fields,example})=>
  ({id,version,summary,usage,fields,example:{type:id,version,...example.config}}))
}
export function widgetHost(){
 let dispose
 function clear(){
   const prior=dispose
   dispose=undefined
   if(prior)try{prior()}catch{ /* A failed cleanup must not block navigation. */ }
 }
 function show(w,box){
   clear()
   if(!w)return
   try{
     const p=validateWidget(w)
     const cleanup=p.mount(structuredClone(w),box)
     guard(cleanup===undefined||typeof cleanup==='function','invalid cleanup')
     dispose=cleanup
   }catch{
     box.textContent='Interactive view unavailable. You can continue with the worked example and practice.'
   }
 }
 return {show,clear}
}
