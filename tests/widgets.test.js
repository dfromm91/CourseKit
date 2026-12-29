import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {widgetSpecs,widgetHost,widgets,installWidget} from '../src/widgets.js'
import {compile,readPackage} from '../src/model.js'
import {studioAuthor,makeCourseRequest} from '../src/studio.js'

const build=widget=>{
 const s=JSON.parse(readFileSync('examples/minimal.json'))
 s.units[0].lessons[0].widget=widget
 return compile(s)
}
test('locked widgets round-trip as data, reject extra fields and follow Studio scope',()=>{
 for(const {example} of widgetSpecs()){
   const c=build(example)
   assert.deepEqual(compile(studioAuthor(c)),c)
   assert.equal(c.lock['widget:'+example.type],1)
   delete c.lock['widget:'+example.type]
   assert.throws(()=>readPackage(JSON.stringify(c)),/CK09/)
   for(const change of [{type:'unknown.lab'},{version:2},{prompt:''},{url:'https://example.org'},{mount:'alert(1)'}])
     assert.throws(()=>build({...example,...change}),/CK06/)
 }
 const topic='Linear algebra'
 assert.match(makeCourseRequest({topic}),/math\.plane/)
 assert.doesNotMatch(makeCourseRequest({topic,capabilities:{mode:'basic'}}),/math\.plane/)
})
test('widget lifecycle disposes once, catches failure and isolates course input',()=>{
 let count=0
 installWidget('test.sim',1,()=>({id:'test.sim',version:1,fields:['steps'],summary:'Test',usage:'Test',
   validate(){},mount(c){if(!c.steps)throw Error('Test');c.steps=2;return ()=>count++}}))
 try{
   const w={type:'test.sim',version:1,steps:1,prompt:'Try it.'},host=widgetHost(),box={}
   host.show(w,box);host.show(w,box);assert.equal(count,1);assert.equal(w.steps,1)
   host.show({...w,steps:0},box);assert.match(box.textContent,/unavailable/)
   host.clear();host.clear();assert.equal(count,2)
 }finally{widgets.delete('test.sim')}
})
test('plane outputs, orthogonality, zero vectors and interactive reset',()=>{
 const p=widgets.get('math.plane')
 assert.deepEqual(p.compute({mode:'combine',u:[1,2],v:[2,-1]},[2,3]).out,[8,1])
 const proj=p.compute({mode:'project',u:[1,1]},[2,0])
 assert.deepEqual(proj.out,[1,1]);assert.deepEqual(proj.b,[1,-1])
 assert.throws(()=>build({type:p.id,version:1,mode:'project',u:[0,0],start:[2,0],prompt:'Test'}),/CK06/)
 const c=p.example.config,inputs=[{value:1},{value:1}],els={svg:{},output:{},button:{}}
 p.mount(c,{querySelectorAll:k=>k==='input'?inputs:[{},{}],querySelector:k=>els[k]})
 assert.match(els.output.innerHTML,/Image \(3, 1\)/)
 assert.match(els.svg.innerHTML,/polyline/)
 inputs[0].value=inputs[1].value=0;inputs[1].oninput()
 assert.match(els.output.innerHTML,/undefined at zero/);assert.doesNotMatch(els.svg.innerHTML,/NaN|Infinity/)
 els.button.onclick();assert.match(els.output.innerHTML,/Image \(3, 1\)/)
})
test('row reduction handles swaps, fractions, free variables and contradictions',()=>{
 const solve=rows=>widgets.get('math.rows').compute({rows}).at(-1)
 assert.deepEqual(solve([[0,3,1],[2,0,-1]]).grid,[['1','0','-1/2'],['0','1','1/3']])
 assert.match(solve([[1,2,4],[2,4,8]]).label,/Infinitely/)
 assert.match(solve([[1,2,4],[2,4,7]]).label,/No solution/)
})
import {compatibleEdition} from '../src/studio.js'
test('updated editions keep existing tasks under their original progress keys',()=>{
 const course=build(widgetSpecs()[0].example)
 const next=structuredClone(course)
 assert.ok(!compatibleEdition(course,next))
 next.version++
 next.lessons[0].body='Changed reading'
 next.lessons[0].tasks.push({...next.lessons[0].tasks[0],id:'extra'})
 assert.ok(compatibleEdition(course,next))
 next.lessons[0].tasks[0].q='A different task'
 assert.ok(!compatibleEdition(course,next))
 next.lessons=[]
 assert.ok(!compatibleEdition(course,next))
})
