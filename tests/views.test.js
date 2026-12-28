import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {arrayLab,graphLab,traceView} from '../web/views.js'
import {machine} from '../src/activities.js'
import {compile,status,record} from '../src/model.js'
const json=f=>JSON.parse(readFileSync(f))
test('interactive graph exposes edges and highlights incident lines',()=>{
 const nodes=[...'ABCD'].map(textContent=>({textContent,setAttribute(k,v){this[k]=v}}))
 const diagram={},out={}
 graphLab({querySelectorAll:()=>nodes,querySelector:s=>s==='output'?out:diagram},['AB','AC','BC','CD'])
 nodes[2].onclick()
 assert.equal(out.textContent,'Touches AC, BC, CD')
 assert.equal(diagram.innerHTML.match(/stroke-width="6"/g).length,3)
 assert.equal(nodes[2]['aria-pressed'],'true')
 nodes[3].onclick()
 assert.equal(nodes[2]['aria-pressed'],'false')
 assert.equal(out.textContent,'Touches CD')
})
test('equal-groups control and trace report computed values',()=>{
 const diagram={style:{}},out={},inputs=[{value:3},{value:4}]
 const ui={querySelectorAll:()=>inputs,querySelector:s=>s==='output'?out:diagram}
 arrayLab(ui)
 assert.match(out.textContent,/12 items/)
 inputs[0].value=7
 ui.oninput()
 assert.equal(diagram.innerHTML.match(/<i>/g).length,28)
 const html=traceView('add w1, w0, w0\nadd w0, w1, #4',9,machine)
 assert.match(html,/<strong>18<\/strong>/)
 assert.match(html,/<strong>22<\/strong>/)
})
test('each pilot capstone combines prior competencies and requires every task',()=>{
 const m=json('modules/groups.json')
 for(const name of ['academy','armquest','plant','discrete']){
  const input=json('courses/'+name+'.json')
  const c=compile(input,new Map([['groups@1',m]])),l=c.lessons.at(-1)
  assert.ok(l.assesses.length>=2&&l.tasks.length>=2)
  assert.ok(['project','assessment'].includes(l.kind))
  assert.equal(status(c,{}).available(l),false)
  const state={}
  for(const task of l.tasks.slice(1))record(state,l.id+'/'+task.id,true,0)
  assert.ok(!status(c,state).done.has(l.id))
  input.units.at(-1).lessons.at(-1).assesses=['unknown']
  assert.throws(()=>compile(input,new Map([['groups@1',m]])),/prerequisites/)
 }
})
