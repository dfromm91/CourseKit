import '../tools/plugins.js'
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
 for(const f of ['plugins','web','src','tools','modules','examples','courses','package.json'])cpSync(f,join(cwd,f),{recursive:true})
 return {run:(...args)=>execFileSync(process.execPath,['tools/ck.js',...args],{cwd,stdio:'pipe'}),
  get:f=>readFileSync(join(cwd,f),'utf8'),put:(f,v)=>writeFileSync(join(cwd,f),v)}
}
test('repeat builds match and validation failures leave the previous catalog intact',t=>{
 const {run,get,put}=project(t)
 run('build')
 const outputs=['index.html','academy.coursekit','linear-algebra.coursekit','discrete.coursekit'].map(f=>'dist/'+f)
 const first=outputs.map(get)
 first.slice(1).forEach(readPackage)
 run('build')
 assert.deepEqual(outputs.map(get),first)
 put('courses/discrete.json','{}')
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
   if(!elements.has(k))elements.set(k,{classList:{add(){}},insertAdjacentHTML(){},replaceChildren(){},firstChild:{focus(){}},focus(){},querySelectorAll(){return []}})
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

test('scope and patch generate a new unit and revise only that unit',t=>{
 const {run,get,put}=project(t)
 const file='courses/academy.json'
 const initial=JSON.parse(get(file))
 const patch=JSON.parse(run('scope',file,'practice'))
 assert.ok(!JSON.stringify(patch).includes(initial.units[0].lessons[0].body))
 patch.unit.title='Practice'
 patch.unit.lessons=[{id:'product',goal:'Compute a total',title:'Stacks',body:'Count equal groups.',
  needs:['final'],tasks:[{id:'count',type:'math.scale',q:'{x} groups of {y}?',max:8,why:'Multiply.'}]}]
 put('patch.json',JSON.stringify(patch))
 run('patch',file,'patch.json','next.json')
 const next=JSON.parse(get('next.json'))
 assert.deepEqual(next.units.slice(0,-1),initial.units)
 assert.equal(next.version,initial.version+1)
 assert.throws(()=>run('patch','next.json','patch.json','stale.json'),/CK13/)
 const revised=JSON.parse(run('scope','next.json','practice'))
 revised.unit.title='Review'
 put('patch.json',JSON.stringify(revised))
 run('patch','next.json','patch.json','updated.json')
 assert.deepEqual(JSON.parse(get('updated.json')).units.at(-1),revised.unit)
 assert.throws(()=>run('patch','next.json','patch.json','updated.json'),/EEXIST/)
 revised.unit.lessons[0].needs=['oops']
 put('patch.json',JSON.stringify(revised))
 assert.throws(()=>run('patch','next.json','patch.json','bad.json'),/CK07/)
 assert.throws(()=>get('bad.json'),/ENOENT/)
 run('build','updated.json')
})
import {usage} from '../tools/author.js'
test('inclusive usage totals count cached and reasoning subsets once',()=>{
 const row={id:'one',input:100,output:50,cached:60,reasoning:25}
 assert.deepEqual(usage([row,{...row,id:'two'}]),{requests:2,input:200,output:100,cached:120,
  reasoning:50,uncached:80,total:300})
 assert.equal(usage([row,{id:'two',input:5,output:8}]).uncached,null)
 for(const bad of [[row,row],[{...row,input:10}],[{...row,reasoning:70}],[{}],[]])
   assert.throws(()=>usage(bad),/CK14/)
})

test('evidence report catches missing and stale references and excludes private fields',t=>{
 const {run,get,put}=project(t)
 const file='examples/packing.json',path='examples/packing.txt'
 const c=JSON.parse(get(file)),l=c.units[0].lessons[0]
 const secret='PRIVATE MATERIAL 58493'
 for(const obj of [c,c.units[0],c.sources[0],l,l.claims[0],l.tasks[0],l.tasks[0].cite])obj.extracted=secret
 put(file,JSON.stringify(c))
 run('build',file)
 for(const artifact of ['dist/packing.coursekit','dist/index.html']){
  assert.ok(!get(artifact).includes(secret))
  assert.ok(!get(artifact).includes('A sealed sample tray'))
 }
 const audit=()=>JSON.parse(run('evidence',file,'guide',path))
 assert.equal(audit().rows.length,3)
 assert.equal(audit().complete,true)
 assert.match(String(run('verify',path,file,'guide')),/3 verified/)
 const report=()=>{
   try{audit()}catch(err){assert.equal(err.status,2);return JSON.parse(err.stdout)}
   assert.fail('Expected incomplete coverage')
 }
 put(path,get(path)+'changed')
 assert.ok(report().rows.every(r=>r.status==='stale'))
 c.sources[0].edition=JSON.parse(run('find',path)).digest
 delete l.ref
 delete l.locator
 l.claims[0].locator='p9-1'
 delete l.tasks[0].cite
 put(file,JSON.stringify(c))
 assert.deepEqual(report().rows.map(r=>r.status),['missing','invalid','missing'])
 assert.deepEqual(report().uncovered,['trays/goal'])
 l.claims[0].ref='missing'
 put(file,JSON.stringify(c))
 assert.throws(()=>run('build',file),/CK06/)
})

test('new validator installs through the manifest alone and runs offline',t=>{
 const {run,get,put}=project(t)
 const enabled=JSON.parse(get('plugins/enabled.json'))
 const original=get('tools/ck.js')
 const course=JSON.parse(get('examples/minimal.json'))
 const id='text.palindrome'
 course.requires={[id]:1}
 const l=course.units[0].lessons[0]
 l.tasks=[{id:'word',type:id,minimum:5,q:'Enter a palindrome.',why:'Read the same both ways.'}]
 put('words.json',JSON.stringify(course))
 put('plugins/'+id+'.js',get('examples/text.palindrome.js'))
 assert.throws(()=>run('build','words.json'),/CK12/)
 const pin=(name,v)=>put('plugins/enabled.json',JSON.stringify({...enabled,[name]:v}))
 pin('../untrusted',1)
 assert.throws(()=>run('plugins'),/CK15 invalid plugin name/)
 pin(id,2)
 assert.throws(()=>run('plugins'),/CK15 plugin identity/)
 pin(id,1)
 assert.match(String(run('plugins',id)),/text.palindrome@1 passed/)
 run('build','words.json')
 assert.equal(get('tools/ck.js'),original)
 const pkg=JSON.parse(get('dist/stacks.coursekit'))
 assert.deepEqual(pkg.lock,{[id]:1})
 assert.doesNotMatch(get('dist/stacks.coursekit'),/function palindrome/)
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const nodes=new Map()
 const el=k=>{
   if(!nodes.has(k))nodes.set(k,{classList:{add(){}},insertAdjacentHTML(){},replaceChildren(){},firstChild:{focus(){}},focus(){},querySelectorAll:()=>[]})
   return nodes.get(k)
 }
 const ctx={document:{querySelector:el,querySelectorAll:()=>[],body:{dataset:{}}},
   location:{hash:'#course/stacks/count'},window:{addEventListener(){},scrollTo(){}},
   localStorage:{getItem(){},setItem(){}}}
 runInNewContext(script,ctx,{timeout:1000})
 for(const [value,feedback] of [['eye',/longer/],['level',/Correct! \+10 XP/]]){
   el('#controls').firstChild.value=value
   el('#exercise').onsubmit({preventDefault(){}})
   assert.match(el('.feedback').textContent,feedback)
 }
})

// Run the generated modules through a minimal DOM adapter. This exercises
// the actual router, readers, form callbacks, download and import logic.
test('all Academy activities, no-credit preview, course export and reimport',async t=>{
 const {run,get}=project(t)
 run('build')
 const c=readPackage(get('dist/academy.coursekit'))
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const saved=new Map(),location={hash:''},elements=new Map()
 let render,blob,downloaded,fields,selected,buttons,inputs,tiles=[]
 const scale=[{setAttribute(){}},{value:""}]
 const el=k=>{
  if(!elements.has(k))elements.set(k,{
   classList:{add(){},toggle(){}},children:[],focus(){},firstChild:{focus(){}},style:{},
   querySelector:el,insertAdjacentHTML(){},replaceChildren(){},click(){this.onclick?.()},append(){},prepend(child){this.save=child},
   querySelectorAll(sel){
    if(sel===':checked')return selected
    if(sel==='select')return fields
    if(sel==='button')return buttons
    if(sel==='input')return inputs??scale
    if(sel==='[data-tile]')return tiles
    return []
   }
  })
  return elements.get(k)
 }
 const ctx={location,document:{body:{dataset:{}},querySelector:el,querySelectorAll:()=>[],
   createElement:()=>({click(){downloaded=this.download}})},
   window:{addEventListener:(event,cb)=>{render=cb},scrollTo(){}},
   Blob,URL:{createObjectURL(b){blob=b;return 'blob:test'}},setTimeout(){},
   alert:msg=>assert.fail(msg),localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}}
 runInNewContext(script,ctx,{timeout:2000})
 function go(hash){location.hash=hash;render()}
 function submit(){el('#exercise').onsubmit({preventDefault(){}})}
 function complete(l,preview=false){
   buttons=[{},{}]
   // The next activity renders immediately upon Continue. Prepare its bank first.
   function prepare(a){
    inputs=a?.lines?.map(([value])=>({value})).concat({value:''})
    tiles=(a?.tiles||[]).map(([tile,textContent])=>({dataset:{tile},textContent,focus(){}}))
   }
   prepare(l.tasks[0])
   go('#'+(preview?'preview':'course')+'/academy/'+l.id)
   assert.match(el('main').innerHTML,/Check answer/)
   for(const [j,a] of l.tasks.entries()){
    selected=[];fields=[]
    const controls=el('#controls')
    if(a.type==='choice')selected=[{value:String(a.answer)}]
    else if(a.type==='multi')selected=a.answer.map(value=>({value}))
    else if(a.type==='sets.intersection')selected=[{value:'1'},{value:'2'}]
    else if(['order','match'].includes(a.type))fields=a.answer.map(value=>({value}))
    else if(a.type==='scenario.path'){
     for(const route of ['check','count']){
      controls.onclick({target:{closest:()=>({dataset:{route},hasAttribute:()=>false})}})
     }
    }
    else if(a.type==='arm.words')el('textarea').value=a.answer
    else if(a.type==='text.select'){
     for(const b of inputs)b.checked=a.answers[0].length?a.answers[0].includes(b.value):!b.value
    }else if(a.type==='sequence.build'){
     for(const id of a.answers[0])tiles.find(b=>b.dataset.tile===id).onclick()
    }
    else if(a.type==='scale.place')scale[1].value=String(a.target)
    else if(['data.contract','author.course','code.python'].includes(a.type)){
      assert.equal(el('textarea').value,a.starter)
      submit()
      assert.match(el('.feedback').textContent,/Try again/)
      el('textarea').value=a.answer
      if(a.type==='author.course'){
        buttons[0].onclick()
        assert.match(el('output').textContent,/Compiled/)
        assert.deepEqual(JSON.parse(el('pre').textContent).lock,{choice:1})
      }
    }else controls.firstChild.value=String(a.type==='math.scale'?6:a.type==='math.fraction'?'9/12':
      Array.isArray(a.answer)?a.answer[0]:a.answer)
    submit()
    assert.match(el('.feedback').textContent,/Correct!/,l.id+' '+a.id+' '+el('.feedback').textContent)
    if(preview)assert.doesNotMatch(el('.feedback').textContent,/XP/)
    prepare(l.tasks[j+1])
    if(j+1<l.tasks.length)el('.actions button').onclick()
   }
 }
 go('#guide/academy/publish')
 assert.match(el('main').innerHTML,/Try without credit/)
 complete(c.lessons.at(-1),true)
 assert.equal(saved.size,0)
 go('#course/academy/publish')
 assert.match(el('main').innerHTML,/Learning path/)
 for(const l of c.lessons)complete(l)
 assert.match(el('.feedback').textContent,/Course complete/)
 const n=c.lessons.reduce((count,l)=>count+l.tasks.length,0)
 assert.equal(Object.keys(JSON.parse(saved.get('ck.progress.1')).academy).length,n)
 assert.ok(el('#points').innerHTML.endsWith(n*10+' XP'))
 el('.actions').save.onclick()
 assert.equal(downloaded,'my-trays.coursekit')
 const pkg=readPackage(await blob.text())
 assert.deepEqual(pkg.lock,{choice:1})
 assert.ok(!Object.hasOwn(pkg,'pass'))
 go('#library')
 const upload=el('#upload')
 upload.click=()=>{}
 el('#open').onclick()
 upload.files=[blob]
 await upload.onchange()
 assert.equal(location.hash,'course/my-trays')
 go('#course/my-trays/intro')
 assert.match(el('main').innerHTML,/How many tiles fill two trays/)
 selected=[{value:'0'}];submit()
 assert.match(el('.feedback').textContent,/Try again/)
 selected=[{value:'1'}];submit()
 assert.match(el('.feedback').textContent,/Course complete/)
})

test('public Studio creates a prompt, imports and persists a course, then adds one unit',t=>{
 const {run,get}=project(t)
 run('build')
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const saved=new Map(),elements=new Map(),location={hash:'#create'}
 let rerender
 const el=k=>{
  if(!elements.has(k))elements.set(k,{value:'',classList:{add(){},remove(){}},focus(){},firstChild:{focus(){}},
   querySelectorAll:()=>[],insertAdjacentHTML(){},replaceChildren(){}})
  return elements.get(k)
 }
 const ctx={location,document:{body:{dataset:{}},querySelector:el,querySelectorAll:()=>[]},
   window:{addEventListener:(event,cb)=>{rerender=cb},scrollTo(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
   alert:msg=>assert.fail(msg)}
 runInNewContext(script,ctx,{timeout:2000})
 assert.match(el('main').innerHTML,/Create a course/)
 el('#studio-topic').value='Music theory'
 el('#studio-level').value='Beginner'
 el('#studio-depth').value='Practical foundations'
 el('#studio-generate').onclick()
 assert.match(el('#studio-request').value,/Topic: Music theory/)
 const f=JSON.parse(get('examples/minimal.json'));f.id='music-test';f.title='Music test'
 el('#studio-raw').value=JSON.stringify(f)
 el('#studio-check').onclick()
 assert.match(el('#studio-results').innerHTML,/Add to my courses/)
 el('#studio-add').onclick()
 assert.equal(location.hash,'course/music-test')
 assert.equal(JSON.parse(saved.get('ck.courses.1'))[0].id,'music-test')
 location.hash='#create';rerender()
 el('#extend-mode').onclick();el('#studio-target').value='music-test'
 el('#studio-topic').value='Next steps'
 el('#studio-generate').onclick()
 assert.match(el('#studio-request').value,/Extend my existing CourseKit course/)
 const lesson=JSON.parse(JSON.stringify(f.units[0].lessons[0]));lesson.id='next';lesson.needs=['count']
 el('#studio-raw').value=JSON.stringify({courseId:'music-test',baseVersion:1,unit:{id:'two',title:'Next unit',lessons:[lesson]}})
 el('#studio-check').onclick()
 assert.match(el('#studio-results').innerHTML,/Save new unit/)
 el('#studio-add').onclick()
 assert.equal(JSON.parse(saved.get('ck.courses.1'))[0].lessons.length,2)
 // New runtime with the same localStorage should immediately restore that course.
 location.hash='#course/music-test'
 runInNewContext(script,{...ctx},{timeout:2000})
 assert.match(el('main').innerHTML,/Music test/)
 assert.match(el('main').innerHTML,/Next unit/)
})
test('debugging unlocks all courses and task navigation without touching progress',t=>{
 const {run,get}=project(t)
 run('build')
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const location={hash:'#course/academy'},elements=new Map(),session=new Map(),saved=new Map()
 const el=k=>{
  if(!elements.has(k))elements.set(k,{classList:{add(){},toggle(){}},focus(){},close(){},
    firstChild:{focus(){}},querySelector:el,querySelectorAll:s=>s==='button'?[{},{}]:[],insertAdjacentHTML(){},replaceChildren(){}})
  return elements.get(k)
 }
 let render
 const storage=m=>({getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)})
 const boot=()=>runInNewContext(script,{location,document:{body:{dataset:{}},querySelector:el,querySelectorAll:()=>[]},
  window:{addEventListener:(e,f)=>{render=f},scrollTo(){}},localStorage:storage(saved),sessionStorage:storage(session),structuredClone},{timeout:3000})
 boot()
 assert.match(el('main').innerHTML,/Locked/)
 el('#debug-all').onchange({target:{checked:true}})
 assert.doesNotMatch(el('main').innerHTML,/Locked/)
 assert.equal(el('#debug-bar').hidden,false)
 location.hash='#course/academy/publish';boot()
 assert.match(el('main').innerHTML,/debug-task/)
 el('#debug-task').onchange({target:{value:'1'}})
 assert.match(el('main').innerHTML,/Activity 2 of/)
 location.hash='#course/discrete';render()
 assert.doesNotMatch(el('main').innerHTML,/Locked/)
 location.hash='#course/academy/publish';render()
 el('#exercise').onsubmit({preventDefault(){}})
 assert.equal(saved.size,0)
 el('#debug-exit').onclick()
 assert.match(el('main').innerHTML,/Locked/)
 assert.equal(el('#debug-bar').hidden,true)
})
test('a third-party lesson widget installs through a pin and ships only configuration',t=>{
 const {run,get,put}=project(t)
 const c=JSON.parse(get('examples/minimal.json'))
 const widget={type:'draw.count',version:1,prompt:'Count the marks.',count:3}
 c.units[0].lessons[0].widget=widget
 put('count.json',JSON.stringify(c))
 assert.throws(()=>run('build','count.json'),/unknown widget/)
 put('plugins/draw.count.js',`export default function marks({guard,whole}){
 return {id:'draw.count',version:1,fields:['count'],summary:'Show marks',usage:'Use count 1–8',
 validate(c){guard(whole(c.count,1,8),'bad count')},
 mount(c,box){box.textContent='•'.repeat(c.count)},
 example:{config:{count:3,prompt:'Count the marks.'},invalid:{count:99}}}
}`)
 const pins=JSON.parse(get('plugins/widgets.json'))
 put('plugins/widgets.json',JSON.stringify({...pins,'draw.count':1}))
 run('plugins','draw.count')
 run('build','count.json')
 const source=get('dist/stacks.coursekit')
 const pkg=JSON.parse(source)
 assert.deepEqual(pkg.lessons[0].widget,widget)
 assert.equal(pkg.lock['widget:draw.count'],1)
 assert.doesNotMatch(source,/function marks/)
 assert.match(get('dist/index.html'),/function marks/)
})
test('personal editing previews before persisting and preserves conflicting previous imports',t=>{
 const {run,get}=project(t)
 run('build')
 const script=get('dist/index.html').split('<script type="module">')[1].split('</script>')[0]
 const location={hash:'#copy/linear-algebra'},els=new Map()
 const original=JSON.parse(get('dist/linear-algebra.coursekit'))
 const local={...original,title:'Earlier personal edition',version:2}
 const saved=new Map([['ck.courses.1',JSON.stringify([local])]])
 const el=k=>{
  if(!els.has(k))els.set(k,{value:'',focus(){},querySelectorAll:()=>[],classList:{toggle(){},add(){}}})
  return els.get(k)
 }
 let render
 const context={URL,document:{body:{dataset:{}},querySelector:el,querySelectorAll:()=>[]},location,
  localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
  window:{addEventListener:(event,cb)=>{render=cb},scrollTo(){}},structuredClone}
 runInNewContext(script,context,{timeout:2000})
 assert.match(el('#retained').innerHTML,/Earlier personal edition/)
 el('#copy-title').value='Study group'
 el('#copy-start').onclick()
 assert.equal(location.hash,'edit/linear-algebra-copy',el('#copy-error').textContent)
 const courses=()=>JSON.parse(saved.get('ck.courses.1'))
 assert.equal(courses().length,2)
 assert.deepEqual(courses()[1],local)
 location.hash='#'+location.hash;render()
 el('#edit-target').value='fields';el('#edit-mode').value='pace'
 el('#edit-generate').onclick()
 assert.match(el('#edit-prompt').value,/baseVersion/)
 el('#edit-draft').onclick()
 const draft=JSON.parse(el('#edit-reply').value)
 draft.body='First predict the effect of each coordinate.'
 el('#edit-reply').value=JSON.stringify(draft)
 el('#edit-check').onclick()
 assert.match(el('#edit-preview').innerHTML,/First predict/)
 assert.equal(courses()[0].version,1)
 el('#edit-save').onclick()
 assert.equal(courses()[0].version,2)
 assert.equal(courses()[0].lessons[0].body,draft.body)
 assert.equal(saved.has('ck.progress.1'),false)
 assert.deepEqual(courses()[1],local)
})
