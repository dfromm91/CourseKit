import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {previewResponse} from '../tools/preview.js'

function scratch(t){
  const cwd=mkdtempSync(join(tmpdir(),'ck-public-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  return cwd
}
test('preview distinguishes real downloads, JSON, missing paths and disallowed files',t=>{
  const dir=scratch(t)
  writeFileSync(join(dir,'index.html'),'local player')
  writeFileSync(join(dir,'version.json'),'{}')
  writeFileSync(join(dir,'private.txt'),'local')
  symlinkSync(join(dir,'private.txt'),join(dir,'link.coursekit'))
  const request=(path,method)=>previewResponse(dir,path,method)
  assert.equal(String(request('/').body),'local player')
  assert.equal(String(request('/CourseKit.html').body),'local player')
  assert.equal(String(request('/version.json?cache=1').body),'{}')
  assert.equal(request('/','HEAD').body,'')
  assert.equal(request('/','POST').status,405)
  for(const path of ['/private.txt','/../version.json','/%2e%2e/index.html','/missing.coursekit','/link.coursekit','/catalog/index.json']){
    assert.equal(request(path).status,404,path)
  }
})
test('public site excludes previous private outputs and resolves every published catalog entry',t=>{
  const cwd=scratch(t)
  for(const name of ['plugins','web','src','tools','modules','examples','courses','package.json'])cpSync(name,join(cwd,name),{recursive:true})
  const run=(...args)=>execFileSync(process.execPath,args,{cwd,stdio:'pipe'})
  const dist=join(cwd,'dist')
  run('tools/ck.js','build','courses/toolbox.json')
  assert.ok(existsSync(join(dist,'toolbox.coursekit')))
  run('tools/ck.js','build','examples/minimal.json')
  const local=readFileSync(join(dist,'stacks.coursekit'))
  run('tools/site.js')
  assert.ok(!existsSync(join(dist,'stacks.coursekit')))
  const [backup]=readdirSync(join(cwd,'.private'))
  assert.deepEqual(readFileSync(join(cwd,'.private',backup,'dist','stacks.coursekit')),local)
  const read=path=>{
    const r=previewResponse(dist,path)
    assert.equal(r.status,200,path)
    assert.equal(r.headers['Content-Type'],'application/json; charset=utf-8')
    return JSON.parse(r.body)
  }
  const index=read('/catalog/index.json')
  for(const s of index.capabilities)assert.equal(read('/catalog/'+s.spec).capability.id,s.id)
  for(const key of ['widgets','courses','themes','modules'])assert.equal(read('/catalog/'+index[key]).release,index.release)
  const published=read('/catalog/courses.json').courses
  assert.deepEqual(published.map(c=>c.id),['academy','discrete','linear-algebra'])
  assert.deepEqual(readdirSync(dist).filter(f=>f.endsWith('.coursekit')).sort(),published.map(c=>c.id+'.coursekit'))
  for(const c of published){
    const path=new URL(c.package,'https://example.org/catalog/courses.json').pathname
    assert.equal(read(path).id,c.id)
  }
  assert.deepEqual(readFileSync(join(dist,'index.html')),readFileSync(join(dist,'CourseKit.html')))
  assert.equal(read('/version.json').version,index.release)
  run('tools/site.js')
  assert.equal(readdirSync(join(cwd,'.private')).length,1)
  assert.equal(JSON.parse(run('tools/ck.js','inspect','examples/minimal.json')).id,'stacks')
})
