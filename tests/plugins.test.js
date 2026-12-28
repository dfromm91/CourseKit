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

test('contract diagnostics identify nested paths and reject wrong types and extras',()=>{
 const t={type:'data.contract',answer:'{"rows":[{"count":2}],"ok":true}',why:'yes'}
 assert.ok(assess(t,'{"ok":true,"rows":[{"count":2}]}').correct)
 assert.match(assess(t,'{"rows":[{"count":"2"}],"ok":true}').feedback,/rows\[0\].count expects number/)
 for(const s of ['null','{','{"rows":[]}','{"rows":[{}]}','{"rows":[{"count":2}],"ok":true,"extra":0}',
  '{"rows":[{"count":2}],"ok":true,"__proto__":1}','['.repeat(14)+']'.repeat(14)])assert.equal(assess(t,s).correct,false)
})
test('workshop can teach other subjects and rejects invalid or circular drafts',()=>{
 const a={type:'author.course'},p=registry.get(a.type)
 const draft={id:'music',title:'Intervals',goal:'Count semitones.',body:'An octave spans twelve semitones.',
  task:{type:'number',q:'How many semitones are in an octave?',answer:12,why:'Count the twelve steps.'},pass:12,fail:11}
 const raw=JSON.stringify(draft)
 assert.ok(assess(a,raw).correct)
 const c=readPackage(JSON.stringify(p.artifact(a,raw)))
 assert.equal(c.id,'music')
 assert.ok(assess(c.lessons[0].tasks[0],'12').correct)
 assert.ok(!assess(c.lessons[0].tasks[0],'11').correct)
 for(const bad of [{pass:11},{fail:12},{id:'../local'},{task:{type:'author.course'}},{task:{type:'choice',options:['a','b'],answer:5}}])
   assert.equal(assess(a,JSON.stringify({...draft,...bad})).correct,false)
})
test('walkthroughs are bounded, projected onto public fields and escaped',async()=>{
 const {flowView}=await import('../web/views.js')
 const c=JSON.parse(readFileSync('examples/minimal.json'))
 const l=c.units[0].lessons[0]
 l.flow=[{name:'<x>',detail:'<script>',privateNote:'hidden'},{name:'Step two',detail:'Read',sample:'<img>'}]
 const flow=compile(c).lessons[0].flow
 assert.equal(flow[0].privateNote,undefined)
 assert.match(flowView(flow),/&lt;script&gt;/)
 assert.doesNotMatch(flowView(flow),/<x>|<img>/)
 l.flow=[l.flow[0]]
 assert.throws(()=>compile(c),/invalid flow/)
})

