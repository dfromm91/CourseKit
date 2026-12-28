import test from 'node:test'
import assert from 'node:assert/strict'
import {testPlugins} from '../tools/plugins.js'
import {assess,registry} from '../src/activities.js'
import {views} from '../web/views.js'
test('all enabled plugins pass reference, alternative, negative and invalid cases',()=>{
 testPlugins()
})
test('intersection renders untrusted labels as text and gives partial credit',()=>{
 const a={type:'sets.intersection',left:['<img>','a','b'],right:['b','a','z']}
 const box={querySelectorAll:()=>[{value:'1'},{value:'2'}]}
 const read=views.get(registry.get(a.type).view)(a,box)
 assert.match(box.innerHTML,/&lt;img&gt;/)
 assert.doesNotMatch(box.innerHTML,/<img>/)
 assert.equal(assess(a,read()).correct,true)
 const partial=assess(a,['b'])
 assert.equal(partial.score,0.5)
 assert.equal(partial.correct,false)
 assert.match(partial.feedback,/1 of 2/)
})
test('fraction grading rejects denominator zero and bounds precision',()=>{
 const a={type:'math.fraction',answer:'2/3'}
 for(let n=1;n<=1000;n++)assert.ok(assess(a,2*n+'/'+3*n).correct)
 for(const bad of ['0/0','2/0','-2/3','2/3x','0.667','2000000/3000000',NaN])assert.equal(assess(a,bad).score,0)
})

import {readFileSync} from 'node:fs'
import {readPackage,compile} from '../src/model.js'
test('Plugin Lab package is current, pinned and portable',()=>{
 const raw=readFileSync('demo/plugin-lab.coursekit','utf8')
 const c=readPackage(raw)
 assert.equal(JSON.stringify(compile(JSON.parse(readFileSync('examples/plugin-lab.json')))),raw)
 assert.deepEqual(c.lock,{'math.fraction':1,'sets.intersection':1})
 assert.equal(assess(c.lessons[0].tasks[0],'6/8').correct,true)
 assert.equal(assess(c.lessons[1].tasks[0],['Hints','Review']).correct,true)
 c.lock['math.fraction']=2
 assert.throws(()=>readPackage(JSON.stringify(c)),/CK09/)
})
