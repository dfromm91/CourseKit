import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdtempSync,cpSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const refresh=process.argv[2]==='--refresh'
const dir=mkdtempSync(join(tmpdir(),'ck-release-'))
const run=(...args)=>execFileSync(process.execPath,['tools/ck.js',...args],{cwd:dir,stdio:'pipe'})
const built=f=>readFileSync(join(dir,'dist',f))
const sha=data=>createHash('sha256').update(data).digest('hex')
const json=path=>JSON.parse(readFileSync(path))
try{
  for(const name of ['src','web','plugins','modules','tools','examples','courses','package.json'])
    cpSync(name,join(dir,name),{recursive:true})
  run('plugins')
  run('build','examples/plugin-lab.json')
  const lab=built('plugin-lab.coursekit')
  run('build')
  const player=built('index.html')
  const pins=json('plugins/enabled.json')
  const plugins=Object.fromEntries(Object.keys(pins).sort().map(id=>[id,{
    version:pins[id],sha256:sha(readFileSync('plugins/'+id+'.js'))
  }]))
  const widgetPins=json('plugins/widgets.json')
  const widgets=Object.fromEntries(Object.keys(widgetPins).sort().map(id=>[id,{
    version:widgetPins[id],sha256:sha(readFileSync('plugins/'+id+'.js'))
  }]))
  const modules={}
  for(const f of readdirSync('modules').filter(f=>f.endsWith('.json')).sort()){
    const path='modules/'+f,m=json(path)
    modules[m.id+'@'+m.v]=sha(readFileSync(path))
  }
  const courses={}
  for(const file of readdirSync(join(dir,'dist')).filter(f=>f.endsWith('.coursekit')).sort()){
    const data=built(file),c=JSON.parse(data)
    courses[c.id]={version:c.version,lock:c.lock,sha256:sha(data)}
  }
  assert.equal(sha(lab),courses['plugin-lab'].sha256,'Pilot name collision')
  const lock={release:json('package.json').version,plugins,widgets,modules,courses,player:sha(player)}
  const files={'CourseKit.html':player,'plugin-lab.coursekit':lab,'release.json':Buffer.from(JSON.stringify(lock,null,2)+'\n')}
  for(const [name,bytes] of Object.entries(files)){
    const path='demo/'+name
    if(refresh)writeFileSync(path,bytes)
    else assert.equal(sha(readFileSync(path)),sha(bytes),'Distribution drift in '+path)
  }
  console.log(lock.release,refresh?'refreshed':'verified',lock.player)
}finally{
 rmSync(dir,{force:true,recursive:true})
}
