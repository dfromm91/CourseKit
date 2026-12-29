import {register,guard,whole,isText,instance,assess} from './activities.js'
import {compile,readPackage} from './model.js'
import {views,matrixView,esc} from '../web/views.js'

// This is the trusted build boundary. Imported course JSON cannot call install.
export function install(id,version,factory){
  guard(typeof factory==='function'&&whole(version,1,100),'CK15 invalid plugin entry')
  const p=factory({guard,whole,isText,esc,matrixView,compile,readPackage,instance,assess})
  guard(p?.id===id&&p.version===version&&isText(p.summary),'CK15 plugin identity or version mismatch '+id)
  guard(Array.isArray(p.fields)&&p.fields.every(f=>typeof f==='string'&&/^[a-z][a-zA-Z0-9]*$/.test(f)&&
    !['id','type','q','why','cite','constructor'].includes(f)),'CK15 invalid fields '+id)
  if(p.render!==undefined){
    guard(typeof p.render==='function'&&!views.has(id)&&!p.view,'CK15 invalid renderer '+id)
    register(id,{...p,view:id})
    views.set(id,p.render)
  }else{
    guard(views.has(p.view),'CK15 unknown view '+id)
    register(id,p)
  }
  return p
}
