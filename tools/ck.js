import {bundledPlugins,testPlugins} from './plugins.js'
import {scope,applyUnit,usage} from './author.js'
import {indexSource,search,verifyRefs,evidence} from './source.js'
import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync, renameSync} from 'node:fs'
import {createServer} from 'node:http'
import {compile,readPackage} from '../src/model.js'
import {registry,manifests} from '../src/activities.js'
import {widgetSpecs} from '../src/widgets.js'
import {capabilitySpecs,findTools} from '../src/catalog.js'

const load=file=>read(file,'utf8')
const json=file=>JSON.parse(load(file))
const list=dir=>readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>dir+'/'+f)
const mods=new Map()
const [cmd='check',file]=process.argv.slice(2)
const buildCourse=f=>{
  try {
    return f.endsWith('.coursekit')?readPackage(load(f)):compile(json(f),mods)
  } catch(e) {throw Error(f+' '+e.message)}
}
try {
  for(const f of list('modules')) {
    const m=json(f), k=m.id+'@'+m.v
    if(mods.has(k))throw Error('duplicate module '+k)
    mods.set(k,m)
  }
  if(cmd==='plugins')testPlugins(file)
  else if(cmd==='evidence'){
    const args=process.argv.slice(4),indexes=new Map()
    if(args.length%2)throw Error('Specify source ID and file in pairs')
    for(let i=0;i<args.length;i+=2)indexes.set(args[i],indexSource(args[i+1]))
    const report=evidence(buildCourse(file),indexes)
    console.log(JSON.stringify(report,null,2))
    if(!report.complete)process.exitCode=2
  }
  else if(cmd==='scope')console.log(JSON.stringify(scope(json(file),process.argv[4],mods)))
  else if(cmd==='patch'){
    const output=applyUnit(json(file),json(process.argv[4]),mods)
    write(process.argv[5],JSON.stringify(output,null,2)+'\n',{flag:'wx'})
  }
  else if(cmd==='usage')console.log(JSON.stringify(usage(json(file))))
  else if(cmd==='find')console.log(JSON.stringify(search(indexSource(file),process.argv.slice(4).join(' '))))
  else if(cmd==='verify')console.log(verifyRefs(indexSource(file),buildCourse(process.argv[4]),process.argv[5]),'verified references')
  else if(cmd==='capabilities')console.log(JSON.stringify(file?findTools(process.argv.slice(3).join(' ')):{widgets:widgetSpecs(),types:[...registry.keys()],manifests:manifests(),specifications:capabilitySpecs(),modules:[...mods.keys()]}))
  else if(cmd==='new')write(file,load('examples/minimal.json'),{flag:'wx'})
  else if(cmd==='preview') {
    const html=load('dist/index.html')
    createServer((req,res)=>{
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
      res.end(html)
    }).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
  } else if(['check','build','inspect'].includes(cmd)) {
    const courses=(file?[file]:list('courses')).map(buildCourse)
    if(new Set(courses.map(c=>c.id)).size!==courses.length) throw Error('duplicate course ID')
    for(const c of courses) {
      const gaps=c.lessons.filter(l=>!l.ref).map(l=>l.id)
      console.log(c.id,c.lessons.length,'lessons · no source:',gaps.join(', ')||'none')
      if(cmd==='inspect')console.log(JSON.stringify(c,null,2))
    }
    if(cmd==='build') {
      // Trusted project modules only. Keep imports single-line and named exports.
      const js=['src/activities.js','src/widgets.js','src/model.js','src/catalog.js','src/studio.js','web/art.js','web/views.js','src/plugins.js']
        .map(f=>load(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
      const player=js+'\n'+bundledPlugins+'\n'+load('web/studio.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')+'\n'+load('web/app.js').replace(/^import .*$/gm,'')
      const payload=JSON.stringify(JSON.stringify(courses)).replaceAll('<','\\u003c')
      const modulePayload=JSON.stringify(JSON.stringify([...mods])).replaceAll('<','\\u003c')
      const html=load('web/shell.html').replace('/*STYLES*/',()=>load('web/reader.css')+load('web/style.css'))
        .replace('/*APP*/',()=>'const catalog=JSON.parse('+payload+');\nconst browserModules=new Map(JSON.parse('+modulePayload+'));\n'+player)
      mkdirSync('dist',{recursive:true})
      for(const [f,data] of [...courses.map(c=>[c.id+'.coursekit',JSON.stringify(c)]),['index.html',html]]) {
        write('dist/'+f+'.tmp',data)
        renameSync('dist/'+f+'.tmp','dist/'+f)
      }
    }
  } else throw Error('Usage: node tools/ck.js new|check|inspect|build|capabilities|preview|find|verify|scope|patch|usage|evidence|plugins [path]')
} catch(e) {
  console.error('CourseKit:',e.message)
  process.exitCode=1
}
