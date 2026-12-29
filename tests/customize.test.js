import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../tools/plugins.js'
import {compile,readPackage} from '../src/model.js'
import {compatibleEdition} from '../src/studio.js'
import {forkCourse,lessonRequest,reviseLesson} from '../src/customize.js'

const original=compile(JSON.parse(readFileSync('courses/linear-algebra.json')))
const fork=forkCourse(original,'My algebra lab',new Set([original.id,original.id+'-copy']))
const base={courseId:fork.id,lessonId:'fields',baseVersion:1}
const extra={id:'another',type:'number',q:'What is 1 + 1 in the real numbers?',answer:2,why:'Count two units.'}
const change=patch=>reviseLesson(fork,'fields',JSON.stringify({...base,...patch}))

test('personal copies keep source metadata, are independent and avoid reserved progress IDs',()=>{
 assert.equal(fork.id,'linear-algebra-copy-2')
 assert.deepEqual(fork.forkOf,{id:original.id,version:original.version,title:original.title})
 assert.deepEqual(fork.sources,original.sources)
 assert.equal(fork.rights,original.rights)
 assert.deepEqual(fork.lessons,original.lessons)
 assert.equal(fork.version,1)
 assert.deepEqual(readPackage(JSON.stringify(fork)),fork)
 assert.throws(()=>forkCourse(original,' ',new Set()))
 const id='a'.repeat(48)
 assert.equal(forkCourse({...original,id},'Long title',new Set([id])).id.length,48)
})
test('a scoped edit retains existing task identities, other lessons and widget locks',()=>{
 const revised=change({addTasks:[extra],sections:[{title:'Review',text:'Read this first.'}],body:'Slower explanation'})
 assert.equal(revised.version,2)
 assert.ok(compatibleEdition(fork,revised))
 assert.deepEqual(revised.lessons.slice(1),fork.lessons.slice(1))
 assert.deepEqual(revised.lessons[0].tasks.at(-1),extra)
 assert.equal(revised.lessons[0].tasks.length,1+fork.lessons[0].tasks.length)
 assert.notEqual(original.lessons[0].body,'Slower explanation')
 const lab=change({widget:{type:'math.rows',version:1,rows:[[1,2,3]],prompt:'Which column has a pivot?'}})
 assert.equal(lab.lessons[0].widget.type,'math.rows')
 assert.deepEqual(lab.lock,fork.lock)
})
test('misdirected, stale, redundant and destructive edits are rejected',()=>{
 for(const bad of [{courseId:original.id},{lessonId:'eigen'},{baseVersion:2},{},{body:fork.lessons[0].body},
  {title:'New course'},{tasks:[]},{needs:[]},{sections:[]},{widget:{type:'external.code'}},{addTasks:[]},
  {addTasks:[{...extra,id:fork.lessons[0].tasks[0].id}]},{addTasks:[{...extra,answer:'two'}]}]){
   assert.throws(()=>change(bad))
 }
})
test('lesson requests exclude other course readings, progress and irrelevant activity examples',()=>{
 const request=lessonRequest(fork,'fields','lab','Explain using one diagram.')
 assert.ok(request.includes('math.plane'))
 assert.ok(request.includes(fork.lessons[0].title))
 assert.ok(!request.includes(fork.lessons.at(-1).body))
 assert.ok(!request.includes('arm.words'))
 assert.ok(lessonRequest(fork,'fields','pace').length<request.length)
 assert.throws(()=>lessonRequest(fork,'fields','custom',''))
})
