import {checkSave,validKey,status} from './model.js'
import {guard} from './activities.js'

// Only queue exercises the current edition still contains and can unlock.
export function reviewQueue(courses,store,now){
 const items=[]
 for(const c of courses){
  const state=store[c.id]
  if(!state)continue
  const st=status(c,state)
  for(const l of c.lessons){
   if(!st.available(l))continue
   for(const [i,t] of l.tasks.entries()){
    const saved=state[l.id+'/'+t.id]
    if(saved)items.push({c,l,i,t,due:saved.due,missed:!saved.first,ready:saved.due<=now})
   }
  }
 }
 return items.sort((a,b)=>Number(b.ready)-Number(a.ready)||
  (a.ready?Number(b.missed)-Number(a.missed):0)||a.due-b.due)
}

export function validateNotes(notes){
 guard(notes&&typeof notes==='object'&&!Array.isArray(notes),'Invalid notes')
 for(const [k,v] of Object.entries(notes)){
  const parts=k.split('/')
  guard(parts.length===2&&parts.every(validKey)&&typeof v==='string'&&v.length<=20000,'Invalid lesson note')
 }
 return notes
}
export function studyBackup(progress,notes){
 return {coursekitBackup:2,progress:checkSave(progress),notes:validateNotes(notes)}
}
export function readStudyBackup(obj){
 if(!Number.isInteger(obj?.coursekitBackup))return {progress:checkSave(obj)}
 guard(obj.coursekitBackup===2,'Unsupported backup version')
 return studyBackup(obj.progress,obj.notes)
}

// Commit both storage keys or roll progress back if there is no space for notes.
export function restoreStudy(storage,backup){
 const key='ck.progress.1',old=storage.getItem(key)
 storage.setItem(key,JSON.stringify(backup.progress))
 if(backup.notes)try{
  storage.setItem('ck.notes.1',JSON.stringify(backup.notes))
 }catch(e){
  if(old===null)storage.removeItem(key)
  else storage.setItem(key,old)
  throw e
 }
}
