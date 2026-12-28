import '../tools/plugins.js'
// Measure serialization only. Inference usage requires provider records.
import {readFileSync} from 'node:fs'
import {instance} from '../src/activities.js'
import {compile} from '../src/model.js'
import assert from 'node:assert/strict'
const json=path=>JSON.parse(readFileSync(path))
const bytes=x=>Buffer.byteLength(JSON.stringify(x))
const lesson=json('modules/groups.json'),ref=lesson.id+'@'+lesson.v
const modules=new Map([[ref,lesson]])
const catalog=['discrete','plant'].map(name=>json('courses/'+name+'.json'))
const inline=catalog.map(c=>({...c,units:c.units.map(u=>({...u,lessons:u.lessons.map(l=>l===ref?lesson:l)}))}))
assert.deepEqual(catalog.map(c=>compile(c,modules)),inline.map(c=>compile(c)))
const template=lesson.tasks[0]
const explicit=Array.from({length:24},(_,seed)=>{
 const {max,...a}=instance(template,seed)
 return {...a,id:'exercise-'+seed,type:'number'}
})
const compact={template,seeds:[0,23]}
console.log(JSON.stringify({unit:'UTF-8 bytes, minified JSON',twoCourses:{
 inlined:bytes(inline),withExistingModule:bytes(catalog),includingNewModule:bytes(catalog)+bytes(lesson)},
 first24Seeds:{explicit:bytes(explicit),templateAndInclusiveRange:bytes(compact),
 distinctQuestions:new Set(explicit.map(a=>a.q)).size}},null,2))
