import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile,validateCourse,readPackage,record,checkSave,status} from '../src/model.js'
import {instance,registry,assess,register,machine} from '../src/activities.js'
const minimal=()=>JSON.parse(readFileSync('examples/minimal.json'))
const lesson=()=>minimal().units[0].lessons[0]
const task=()=>lesson().tasks[0]
test('stable data round trip, locked version and limit',()=>{
  const c=compile(minimal())
  assert.deepEqual(readPackage(JSON.stringify(c)),c)
  assert.throws(()=>validateCourse({...c,lock:{}}),/CK09/)
  assert.throws(()=>readPackage('x'.repeat(1000001)),/limit/)
  assert.throws(()=>readPackage('{"format":1}'),/lock/)
})
test('external capability composes via a new module',()=>{
  register('demo.same',{view:'input',validate:a=>assert.equal(typeof a.answer,'string'),grade:(a,v)=>a.answer===v})
  const m={...lesson(),v:1,tasks:[{...task(),type:'demo.same',answer:'yes'}]}
  let input=minimal()
  input.units[0].lessons=['count@1']
  assert.throws(()=>compile(input),/CK10/)
  const c=compile(input,new Map([['count@1',m]]))
  assert.ok(assess(c.lessons[0].tasks[0],'yes').correct)
  assert.throws(()=>compile(input,new Map([['count@1',{...m,v:2}]])),/CK10/)
})
test('blocked invalid dependencies, locators and active URLs',()=>{
  const c=compile(minimal()), l=c.lessons[0]
  for (const [edit,err] of [[{needs:['count']},/cycle/],[{needs:['abc']},/missing/],[{ref:'x'},/source/],
    [{tasks:[{...task(),type:'../../untrusted'}]},/unknown/],[{tasks:[{...task(),max:0}]},/max/]]) {
    assert.throws(()=>validateCourse({...c,lessons:[{...l,...edit}]}),err)
  }
  assert.throws(()=>validateCourse({...c,lessons:[l,l]}),/unique/)
  assert.throws(()=>validateCourse({...c,sources:[{id:'x',title:'a',url:'javascript:void(0)',edition:'1',rights:'private'}]}),/HTTPS/)
})
test('1,000 seeds repeat with correct products and reject malformed answers',()=>{
  let seen=new Set()
  for(let i=0;i<1000;i++){
    const a=instance(task(),i)
    seen.add(a.q)
    assert.deepEqual(instance(task(),i),a)
    const [x,y]=a.q.match(/\d+/g).map(Number)
    assert.equal(a.answer,x*y)
    assert.equal(assess(a,' '+a.answer+'.0 ').score,1)
    for(const v of ['',null,[],true,'NaN',a.answer+1])assert.equal(assess(a,v).score,0)
  }
  assert.ok(seen.size>100)
})
test('partial credit, alias and unordered answers',()=>{
  assert.equal(assess({type:'order',answer:['a','b']},['x','b']).score,0.5)
  assert.ok(assess({type:'text',answer:['Alpha']},' ALPHA ').correct)
  assert.ok(assess({type:'multi',answer:[0,1]},[1,0]).correct)
  assert.ok(!assess({type:'multi',answer:[0,1]},[1,1]).correct)
})
test('memory-free integer model',()=>{
  assert.deepEqual(machine('sub w0, w0, #1')[0],[4294967295,0,0,0])
  assert.equal(machine('mov w2, #3\nadd w0, w0, w2',7)[1][0],10)
  for(const x of ['ret','mov x0, #42','alert(1)','add w2,#0','mov w1, w0, #1']) assert.throws(()=>machine(x))
})
test('basket accepts equivalent plans and rejects overspend',()=>{
  const a={type:'plan.basket',items:[['A',50,5],['B',100,10]],variety:1,target:10,budget:100,unit:'g',answer:[2,0]}
  registry.get(a.type).validate(a)
  assert.ok(assess(a,[0,1]).correct)
  for(const v of [[1,1],[0,0],[-2,2],[0.5,0]])assert.ok(!assess(a,v).correct)
})
test('progress survives insertion, retries, reviews and JSON export',()=>{
  const c=compile(minimal()), s={}
  const b={...c.lessons[0],id:'second',teaches:['two'],needs:['count']}
  c.lessons.unshift(b)
  assert.equal(status(c,s).next.id,'count')
  record(s,'count/blocks',false,0)
  record(s,'count/blocks',true,1000)
  const restored=checkSave(JSON.parse(JSON.stringify({stacks:s}))).stacks
  assert.equal(status(c,restored).next.id,'second')
  assert.equal(restored['count/blocks'].first,false)
  record(restored,'count/blocks',true,86400000)
  assert.equal(restored['count/blocks'].stage,1)
  assert.throws(()=>checkSave({stacks:{'/':{}}}))
})
import {readdirSync} from 'node:fs'
const readJSON=f=>JSON.parse(readFileSync(f))
test('all shipped activities accept their reference answers and have resolvable sources',()=>{
  const mods=new Map(readdirSync('modules').filter(f=>f.endsWith('.json')).map(f=>{const m=readJSON('modules/'+f);return [m.id+'@'+m.v,m]}))
  let count=0,uses=0
  for (const f of readdirSync('courses')) {
    const c=compile(readJSON('courses/'+f),mods)
    const state={}
    while(status(c,state).next){
      const l=status(c,state).next
      if(l.id==='groups')uses++
      if(c.id!=='toolbox')assert.ok(l.ref&&l.locator)
      for(const t of l.tasks){
        const a=instance(t,1),v=registry.get(t.type).reference?.(a)??(['cloze','text'].includes(t.type)?t.answer[0]:a.answer)
        assert.ok(assess(a,v).correct,l.id+' '+a.q)
        record(state,l.id+'/'+a.id,true,1)
      }
      count++
    }
    assert.equal(status(c,state).done.size,c.lessons.length)
  }
  assert.ok(count>=29&&uses>=2)
})

test('template precedence, independent IDs, pinned capabilities and expansion',()=>{
  const c=minimal()
  c.defaults={max:8,why:'default'}
  c.templates={product:{type:'math.scale',max:9,q:'{x} times {y}?'}}
  c.requires={'math.scale':1}
  c.units[0].lessons[0].tasks=[{id:'one',use:'product'},{id:'two',use:'product',max:11}]
  const pkg=compile(c)
  assert.deepEqual(pkg.lessons[0].tasks.map(t=>[t.max,t.why,t.use]),[[9,'default',undefined],[11,'default',undefined]])
  assert.ok(!pkg.templates&&!pkg.requires&&!pkg.defaults)
  assert.deepEqual(pkg.lock,{'math.scale':1})
  for(const requires of [{'math.scale':2},{'absent.type':1}])assert.throws(()=>compile({...c,requires}),/CK12/)
  for(const templates of [{},{product:{use:'product'}},{product:{id:'bad'}}])assert.throws(()=>compile({...c,templates}),/CK11/)
  assert.throws(()=>register('unsafe..name',{}),/invalid capability/)
})
