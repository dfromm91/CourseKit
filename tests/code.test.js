import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {assess,registry} from '../src/activities.js'
import {exerciseGroups,capabilitySpecs,selectCapabilities} from '../src/catalog.js'
const plugin=registry.get('code.python')
const a={type:'code.python',...plugin.example.task}
const trial=(body,data=a)=>assess(data,'def double(n):\n    '+body)
test('integer programs accept equivalent algorithms, nested returns and signed floor arithmetic',()=>{
 for(const s of ['return (+n) * 2','x = n\n    x += n\n    return x',
 'if n < 0:\n        return n+n\n    else:\n        return 2*n',
 's = 0\n    for j in range(2):\n        s += n\n    return s',
 'i = 2\n    while i > 0:\n        print(i)\n        i -= 1\n    return n*2'])
  assert.equal(trial(s).correct,true,s)
 assert.equal(trial('return n//3',{...a,cases:[[-4,-2],[4,1]]}).correct,true)
 assert.equal(trial('return n % -3',{...a,cases:[[-4,-1],[4,-2]]}).correct,true)
 assert.equal(trial('return 2 + 3 * n',{...a,cases:[[2,8],[3,11]]}).correct,true)
})
test('reject unsupported syntax, invalid control flow and host APIs even on untaken paths',()=>{
 for(const s of ['import os','return n.real','return n()','return input()','return n[0]','return n**2','return n/2','return "n"','return missing','if n:\n    pass','if 0:\n        print(open(n))\n    return n+n','return n+n\n    else:\n        pass'])
  assert.equal(trial(s).correct,false,s)
 assert.equal(assess(a,'def different(n):\n    return n*2').correct,false)
 assert.throws(()=>plugin.validate({...a,cases:[[1,2],[1,2]]}),/different input/)
 assert.throws(()=>plugin.validate({...a,starter:a.answer}),/learner/)
 assert.throws(()=>plugin.validate({...a,cases:[[1,2],[2,3]]}),/expected 3/)
})
test('bounded steps, output, arithmetic, source and nesting',()=>{
 for(const [s,msg] of [['while 1:\n        pass',/step limit/],['for i in range(1000000000):\n        print(i)',/40 values/],['return n // 0',/divide by zero/],['return 1000000000 + 1',/outside/],['return '+'1+'.repeat(70)+'2',/80 tokens/],['#'.repeat(2500),/2,400/],['if 1:\n'+Array.from({length:9},(_,i)=>' '.repeat(5+i)+'if 1:\n').join('')+'               pass',/eight indentation/]])
  assert.match(trial(s).feedback,msg)
})
test('each exercise has a category, third party starters remain discoverable and Python prompts stay scoped',()=>{
 const specs=capabilitySpecs()
 const ids=exerciseGroups().flatMap(g=>g.items.map(i=>i.id))
 assert.deepEqual(ids.sort(),specs.map(s=>s.id).sort())
 assert.equal(exerciseGroups([{id:'new.plugin',example:{},summary:'New'}])[0].name,'Other')
 const recommends=topic=>selectCapabilities({topic}).some(s=>s.id===a.type)
 assert.ok(recommends('Python for beginners'))
 assert.ok(!recommends('Learn JavaScript'))
})
import {machine} from '../src/activities.js'
test('ARM lab diagnoses the failed case and preserves unsigned v1 programs',()=>{
 const arm=registry.get('arm.words')
 const task={type:'arm.words',cases:[[0,4294967295],[1,0]],answer:'sub w0, w0, #1'}
 arm.validate(task)
 assert.equal(assess(task,'mov w3, #1\nsub w0, w0, w3').correct,true)
 assert.throws(()=>arm.validate({...task,answer:'mov w0, #0'}),/returned 0 for 0, expected 4294967295/)
 assert.throws(()=>machine('mov w1, #7\nadd w4, w0, w1'),/Line 2/)
 assert.throws(()=>machine('mov w0, #7',4294967296),/unsigned/)
 assert.throws(()=>machine('mov w2, #7\n'.repeat(11)),/ten lines/)
 assert.deepEqual(machine('add w0, w0, #1',4294967295),[[0,0,0,0]])
})
