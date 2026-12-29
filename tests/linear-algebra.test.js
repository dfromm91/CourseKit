import '../tools/plugins.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {compile,readPackage} from '../src/model.js'
import {widgets} from '../src/widgets.js'
import {registry} from '../src/activities.js'
const c=compile(JSON.parse(readFileSync('courses/linear-algebra.json')))
test('published Linear Algebra includes the visual course and retains portable widget locks',()=>{
 assert.deepEqual(readPackage(JSON.stringify(c)),c)
 assert.equal(c.lessons.length,37)
 assert.equal(c.lessons.flatMap(l=>l.tasks).length,153)
 assert.equal(c.lessons.flatMap(l=>l.writing).length,41)
 assert.equal(c.lessons.filter(l=>l.widget).length,35)
 assert.ok(c.lessons.every(l=>l.sections.length>=2))
 for(const l of c.lessons){
  if(!l.widget)continue
  const w=l.widget,p=widgets.get(w.type)
  assert.equal(c.lock['widget:'+w.type],p.version)
  if(w.type==='math.plane'){
   for(const start of [w.start,[0,0],[-5,5],[5,-5]]){
    const {out}=p.compute(w,start)
    assert.ok(out.every(Number.isFinite),l.id)
   }
  }
 }
})
test('worked geometry, applications and elimination agree with independent examples',()=>{
 const lesson=id=>c.lessons.find(l=>l.id===id)
 for(const [id,result] of [['combinations',[8,1]],['projection',[2,2]],['change-basis',[5,-1]],['markov',[.8,.2]],['eigen',[3,3]]]){
  const w=lesson(id).widget
  assert.deepEqual(widgets.get(w.type).compute(w,w.start).out,result,id)
 }
 const rows=widgets.get('math.rows').compute(lesson('elimination').widget)
 assert.deepEqual(rows.at(-1).grid,[['1','0','1'],['0','1','2']])
 const matrix=id=>registry.get('math.matrix').reference(lesson(id).tasks.find(t=>t.type==='math.matrix'))
 assert.deepEqual(matrix('adjacency'),[[1,0,1],[0,2,0],[1,0,1]])
 assert.deepEqual(matrix('capstone'),[[5,4],[4,5]])
})
