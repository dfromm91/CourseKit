import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {newBuilderDraft,addBuilderLesson,removeBuilderOption,blankExercise,buildVisualCourse} from '../src/builder.js'
import {capabilitySpecs,commonTypes} from '../src/catalog.js'
import {studioAuthor,studioCompile} from '../src/studio.js'
import {status} from '../src/model.js'
function fill(l){
 Object.assign(l,{title:'Quick check',body:'Count pairs.'})
 Object.assign(l.tasks[0],{q:'How many in a pair?',options:['One','Two'],answer:1,why:'A pair contains two.'})
}
test('build a course without input files and round-trip through Studio',()=>{
 const d=newBuilderDraft()
 d.title='Pairs'
 const u=d.units[0],l=u.lessons[0]
 fill(l)
 const next=addBuilderLesson(d,u)
 assert.throws(()=>buildVisualCourse(d),/lesson title/)
 assert.equal(buildVisualCourse(d,false,l.id).lessons.length,1)
 fill(next)
 const c=buildVisualCourse(d,true)
 assert.deepEqual(c.lessons[1].needs,[l.id])
 assert.equal(status(c,{}).available(c.lessons[1]),false)
 assert.equal(d.units[0].lessons[0].goal,'')
 assert.deepEqual(studioCompile(JSON.stringify(studioAuthor(c))),c)
 u.lessons.reverse()
 assert.deepEqual(buildVisualCourse(d,true).lessons[1].needs,[next.id])
 const revision=newBuilderDraft(c)
 revision.units[0].lessons[0].tasks[0].answer=0
 assert.equal(c.lessons[0].tasks[0].answer,1)
 assert.equal(revision.version,2)
})
test('removing options keeps the intended answers or requires a new one',()=>{
 const a={type:'multi',options:['A','B','C'],answer:[1,2]}
 removeBuilderOption(a,1)
 assert.deepEqual(a.answer,[1])
 const b={type:'choice',options:['A','B','C'],answer:0}
 removeBuilderOption(b,0)
 assert.equal(b.answer,-1)
 const m={type:'match',left:['A','B','C'],answer:['1','2','3']}
 removeBuilderOption(m,1)
 assert.deepEqual(m.left,['A','C'])
 assert.deepEqual(m.answer,['1','3'])
})
test('installed activity starters are independent and compile with the visual editor',()=>{
 const d=newBuilderDraft(),l=d.units[0].lessons[0]
 d.title='Exercise gallery';fill(l)
 for(const s of capabilitySpecs().filter(s=>s.example)){
  l.tasks=[commonTypes.includes(s.id)?structuredClone(s.example):blankExercise(s.id)]
  assert.equal(buildVisualCourse(d).lock[s.id],s.version)
  l.tasks[0].q='edited'
  assert.notEqual(blankExercise(s.id).q,'edited')
 }
})
