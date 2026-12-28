import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,cpSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'
import {readPackage} from '../src/model.js'

function project(t){
 const cwd=mkdtempSync(join(tmpdir(),'coursekit-'))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 for(const f of ['web','src','tools','modules','examples','courses','package.json'])cpSync(f,join(cwd,f),{recursive:true})
 return {run:(...args)=>execFileSync(process.execPath,['tools/ck.js',...args],{cwd,stdio:'pipe'}),
  get:f=>readFileSync(join(cwd,f),'utf8'),put:(f,v)=>writeFileSync(join(cwd,f),v)}
}
test('repeat builds match and validation failures leave the previous catalog intact',t=>{
 const {run,get,put}=project(t)
 run('build')
 const outputs=['index.html','academy.coursekit','armquest.coursekit','plant.coursekit','discrete.coursekit'].map(f=>'dist/'+f)
 const first=outputs.map(get)
 first.slice(1).forEach(readPackage)
 run('build')
 assert.deepEqual(outputs.map(get),first)
 put('courses/plant.json','{}')
 assert.throws(()=>run('build'),/CK03/)
 assert.deepEqual(outputs.map(get),first)
})
test('package content stays data inside the standalone document',t=>{
 const {run,get,put}=project(t)
 run('new','demo.json')
 const c=JSON.parse(get('demo.json'))
 c.title='</script><script>alert(1)</script>'
 put('demo.json',JSON.stringify(c))
 run('build','demo.json')
 assert.equal(get('dist/index.html').match(/<\/script>/gi).length,1)
 assert.equal(readPackage(get('dist/stacks.coursekit')).title,c.title)
 for(const id of ['constructor','../../test','a/b']){
  put('demo.json',JSON.stringify({...c,id}))
  assert.throws(()=>run('build','demo.json'),/CK01/)
 }
})
// Simulate the DOM boundary only. Layout and native control behavior need browser QA.
test('standalone player starts, grades the first lesson, restores and unlocks the second',t=>{
 const {run,get}=project(t)
 run('build')
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const course=readPackage(get('dist/academy.coursekit'))
 const [first,second]=course.lessons
 const saved=new Map()
 function boot(hash){
  const elements=new Map()
  const el=k=>{
   if(!elements.has(k))elements.set(k,{classList:{add(){}},firstChild:{focus(){}},focus(){},querySelectorAll(){return []}})
   return elements.get(k)
  }
  const context={location:{hash},document:{body:{dataset:{}},querySelector:el,querySelectorAll:()=>[]},
   window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}}
  runInNewContext(script,context,{timeout:1000})
  return el
 }
 assert.match(boot('')('.grid').innerHTML,/CourseKit Academy/)
 const ui=boot('#course/academy/'+first.id)
 assert.match(ui('main').innerHTML,/Check answer/)
 ui('#controls').querySelectorAll=sel=>sel===':checked'?[{value:first.tasks[0].answer}]:[]
 ui('#exercise').onsubmit({preventDefault(){}})
 assert.match(ui('.feedback').textContent,/Correct!/)
 const next=boot('#course/academy/'+second.id)
 assert.match(next('#points').innerHTML,/10 XP/)
 assert.ok(next('main').innerHTML.includes(second.title))
 assert.match(next('main').innerHTML,/Check answer/)
})
