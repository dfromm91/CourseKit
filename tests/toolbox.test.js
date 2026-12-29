import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {registry,assess,instance} from '../src/activities.js'
import {compile} from '../src/model.js'
import {capabilitySpecs,selectCapabilities} from '../src/catalog.js'
import {studioCompile,studioAppend,studioRepair,studioWarnings,makeCourseRequest} from '../src/studio.js'
const get=p=>JSON.parse(readFileSync(p))
const mods=new Map(readdirSync('modules').map(f=>{const m=get('modules/'+f);return [m.id+'@'+m.v,m]}))
test('every catalog example compiles with its exact enabled version',()=>{
 for(const s of capabilitySpecs()){
  const c=get('examples/minimal.json')
  c.units[0].lessons[0].tasks=[s.example]
  assert.deepEqual(compile(c,mods).lock,{[s.id]:s.version})
  assert.ok(s.summary&&s.usage&&s.tags.length)
 }
})
test('recommendations are scoped and direct keywords win',()=>{
 const ids=topic=>selectCapabilities({topic}).map(s=>s.id)
 assert.ok(ids('Algebra and polynomial equations').includes('math.polynomial'))
 assert.ok(ids('Vegan cooking and grocery shopping').includes('math.quantity'))
 assert.ok(!ids('Python algorithm design').includes('arm.words'))
 assert.equal(selectCapabilities({mode:'basic'}).length,0)
 const q=makeCourseRequest({topic:'math',capabilities:{mode:'custom',selected:['math.polynomial']}})
 assert.match(q,/math.polynomial@1/);assert.doesNotMatch(q,/graph.route@1/)
 assert.match(q,/catalog\/index\.json/)
})
test('toolbox covers each new capability and every witness passes',()=>{
 const c=compile(get('courses/toolbox.json'),mods)
 assert.equal(c.lessons.length,10)
 const types=['math.quantity','math.range','math.polynomial','math.operation','classify.groups','data.table','process.trace','graph.route','plan.constraints','data.aggregate','sequence.dependencies']
 assert.ok(types.every(id=>Object.hasOwn(c.lock,id)))
 for(const l of c.lessons)for(const a of l.tasks){
  const item=instance(a,212)
  const answer=registry.get(a.type).reference?.(item)??item.answer
  assert.ok(assess(item,answer).correct,l.id+'/'+a.type)
 }
})
test('small finite numeric witnesses and no false zero substitution',()=>{
 const quantity={type:'math.quantity',units:[['m',1]],answer:1e-100,tolerance:0}
 assert.ok(assess(quantity,['1e-100','m']).correct)
 assert.ok(!assess(quantity,['0','m']).correct)
 assert.ok(assess({type:'data.table',answers:[1e-100]},['1e-100']).correct)
 assert.ok(assess({type:'math.range',min:1e-100,max:1e-100},'1e-100').correct)
})
test('fenced prose, unknown config warnings, targeted invalid task and bound extensions',()=>{
 const f=get('examples/minimal.json')
 const raw=JSON.stringify(f),c=studioCompile(raw,mods)
 const fence=String.fromCharCode(96).repeat(3)
 assert.deepEqual(studioCompile('Here is your course:\n'+fence+'json\n'+raw+'\n'+fence+'\nEnjoy!',mods),c)
 const bad=structuredClone(f);delete bad.units[0].lessons[0].tasks
 assert.throws(()=>studioCompile(JSON.stringify(bad),mods),/CK06 count missing tasks/)
 assert.ok(studioRepair(JSON.stringify(bad),'CK06 count missing tasks'))
 f.theme='made-up';f.units[0].lessons[0].tasks[0].maxx=4
 assert.equal(studioWarnings(JSON.stringify(f),studioCompile(JSON.stringify(f),mods)).length,2)
 assert.throws(()=>studioAppend(c,JSON.stringify({courseId:'wrong',baseVersion:1,unit:{}}),mods),/selected course/)
})
test('arithmetic seeds always produce exact bounded quotients',()=>{
 const a={type:'math.operation',operation:'divide',left:[-20,20],right:[1,15],q:'{x} divided by {y}',why:'Divide.'}
 const seen=new Set()
 for(let seed=0;seed<1000;seed++){
  const item=instance(a,seed);const [x,y]=item.q.match(/-?\d+/g).map(Number)
  assert.equal(x/y,item.answer);assert.ok(assess(item,String(item.answer)).correct)
  seen.add(item.q)
 }
 assert.ok(seen.size>100)
})
