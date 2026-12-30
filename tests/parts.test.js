import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assess,registry} from '../src/activities.js'
import {readPackage,compile} from '../src/model.js'
import {findTools,selectCapabilities,capabilityInstructions} from '../src/catalog.js'
import {studioCompile,studioWarnings} from '../src/studio.js'

const evidence={type:'text.select',lines:[['a','up'],['b','down'],['c','up']],answers:[['c','b']]}
const tiles={type:'sequence.build',tiles:[['a','very'],['b','good'],['c','very'],['d','nice']],answers:[['a','c','b'],['a','d']]}
const check=(a,v)=>assess(a,v).correct
const validate=a=>registry.get(a.type).validate(a)

test('line selection is unordered, distinguishes duplicate lines and reports nearest differences',()=>{
 validate(evidence)
 assert.ok(check(evidence,['b','c']))
 assert.match(assess(evidence,['a','b']).feedback,/Extra lines: 1.*Missing lines: 3/)
 const either={...evidence,answers:[['a','b'],['c']]}
 assert.ok(check(either,['c']))
 assert.ok(check(either,['b','a']))
 assert.match(assess(either,['b']).feedback,/Missing lines: 1/)
 const none={...evidence,answers:[[]]}
 validate(none)
 assert.ok(check(none,[]))
 assert.ok(!check(none,['b']))
 assert.throws(()=>validate({...none,answers:[[],['a']]}))
 assert.throws(()=>validate({...evidence,answers:[['a','b'],['b','a']]}))
})
test('tile IDs are single-use, equal labels interchangeable, distractors and wrong order rejected',()=>{
 validate(tiles)
 for(const v of [['a','c','b'],['c','a','b'],['c','d'],['a','d']])assert.ok(check(tiles,v))
 for(const v of [['a','a','b'],['b','c','a'],['a','c'],['a','d','b'],['b'],['d','c']])assert.ok(!check(tiles,v))
 assert.match(assess(tiles,['c','b']).feedback,/position 2/)
 assert.throws(()=>validate({...tiles,answers:[[]]}))
 assert.throws(()=>validate({...tiles,answers:[['a','b'],['c','b']]}))
})
for(const [a,field,limit,len] of [[evidence,'lines',24,500],[tiles,'tiles',16,100]]){
 test(a.type+' bounds, malformed IDs and portable version locking',()=>{
  const full=Array.from({length:limit},(_,i)=>['id-'+i,'x'.repeat(len)])
  const whole={...a,[field]:full,answers:[full.map(x=>x[0])]}
  validate(whole)
  assert.ok(check(whole,whole.answers[0]))
  for(const bad of [null,[],[['x','one']],full.concat([['more','x']]),[['id-0','y'],...full.slice(0,2)]])
   assert.throws(()=>validate({...whole,[field]:bad}))
  for(const row of [null,[],['id-0','x',0],['1','x'],['A','x'],['a'.repeat(33),'x'],['id-0','a\nb'],['id-0',' '],['id-0','x'.repeat(len+1)]]){
   assert.throws(()=>validate({...whole,[field]:[row,...full.slice(1)]}))
  }
  for(const v of [undefined,'a',{},['unknown'],['a','a'],['b',1],[null],Array(99).fill('a')]){
   assert.ok(!check(a,v))
   assert.throws(()=>validate({...a,answers:[v]}))
  }
  for(const answers of [[],null,['a'],Array(9).fill(['a'])])assert.throws(()=>validate({...a,answers}))
  const draft=JSON.parse(readFileSync('examples/minimal.json'))
  draft.units[0].lessons[0].tasks=[{...a,id:'parts',q:'Choose',why:'Review your reasoning.'}]
  const raw=JSON.stringify(draft),c=studioCompile(raw)
  assert.deepEqual(studioWarnings(raw,c),[])
  assert.deepEqual(c.lock,{[a.type]:1})
  assert.deepEqual(readPackage(JSON.stringify(c)),c)
  draft.units[0].lessons[0].tasks[0].answers=[['missing']]
  assert.throws(()=>compile(draft),/CK06/)
 })
}
test('catalog discovery, ARM64 recommendations and scoped prompts',()=>{
 for(const [topic,id] of [['reading comprehension','text.select'],['logs','text.select'],['grammar','sequence.build'],['ARM64','arm.words']]){
  assert.ok(selectCapabilities({topic}).some(s=>s.id===id),topic)
 }
 assert.ok(findTools('decoys').some(s=>s.id==='sequence.build'))
 assert.ok(findTools('debugging').some(s=>s.id==='text.select'))
 const q=capabilityInstructions({mode:'custom',selected:['text.select']})
 assert.match(q,/text\.select@1/)
 assert.doesNotMatch(q,/sequence\.build/)
})
