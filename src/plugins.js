import {register,guard,whole,isText,instance,assess} from './activities.js'
import {compile,readPackage} from './model.js'
import {views,matrixView,esc,codeLab} from '../web/views.js'

// This is the trusted build boundary. Imported course JSON cannot call install.
export function install(id,version,factory){
  guard(typeof factory==='function'&&whole(version,1,100),'CK15 invalid plugin entry')
  const p=factory({guard,whole,isText,esc,matrixView,codeLab,checkParts,validSelection,compile,readPackage,instance,assess})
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

// Selection and construction tasks share stable, single-use IDs. The label
// is the visible value for tiles. A line also has its numbered position.
function validSelection(parts,ids){
 if(!Array.isArray(ids)||ids.length>parts.length||new Set(ids).size!==ids.length)return false
 const known=new Map(parts)
 return Array.from(ids).every(id=>known.has(id))
}
function checkParts(parts,answers,ordered){
 const max=ordered?16:24,limit=ordered?100:500,what=ordered?'tile':'line'
 guard(Array.isArray(parts)&&whole(parts.length,2,max),'Use 2–'+max+' '+what+'s.')
 const labels=new Map()
 for(const item of parts){
  guard(Array.isArray(item)&&item.length===2,'Each '+what+' needs an ID and text.')
  const [id,text]=item
  guard(typeof id==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(id)&&!labels.has(id),'Use unique lowercase '+what+' IDs of up to 32 characters.')
  guard(isText(text)&&text.length<=limit&&!/[\r\n]/.test(text),'Enter each '+what+' on one line, up to '+limit+' characters.')
  labels.set(id,text)
 }
 guard(Array.isArray(answers)&&whole(answers.length,1,8),'Provide 1–8 accepted answers.')
 const seen=new Set()
 for(const ids of answers){
  guard(validSelection(parts,ids),'Choose existing '+what+' IDs at most once per answer.')
  guard(ids.length||!ordered&&answers.length===1,ordered?'Add a tile to each sequence.':'Use “No lines match” only as the sole answer.')
  const value=JSON.stringify(ordered?ids.map(id=>labels.get(id)):ids.slice().sort())
  guard(!seen.has(value),'Remove duplicate accepted answers.')
  seen.add(value)
 }
}
