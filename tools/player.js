import {readFileSync,writeFileSync as write,mkdirSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {bundledPlugins} from './plugins.js'

const load=file=>readFileSync(file,'utf8')

export function writePlayer(out,courses,mods){
  const release=JSON.parse(load('package.json')).version
  // Trusted project modules only. Keep imports single-line and named exports.
  const js=['src/activities.js','src/widgets.js','src/model.js','src/study.js','web/study.js','src/catalog.js','src/studio.js','src/customize.js','src/builder.js','web/art.js','web/views.js','web/library.js','web/editor.js','web/builder.js','web/customize.js','src/plugins.js']
    .map(f=>load(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
  const player=js+'\n'+bundledPlugins+'\n'+load('web/studio.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')+'\n'+load('web/app.js').replace(/^import .*$/gm,'')
  const payload=JSON.stringify(JSON.stringify(courses)).replaceAll('<','\\u003c')
  const modulePayload=JSON.stringify(JSON.stringify([...mods])).replaceAll('<','\\u003c')
  const html=load('web/shell.html').replace('/*STYLES*/',()=>load('web/reader.css')+load('web/style.css'))
    .replace('/*APP*/',()=>'const releaseVersion='+JSON.stringify(release)+';\nconst catalog=JSON.parse('+payload+');\nconst browserModules=new Map(JSON.parse('+modulePayload+'));\n'+player)
  mkdirSync(out,{recursive:true})
  for(const [f,data] of [...courses.map(c=>[c.id+'.coursekit',JSON.stringify(c)]),['index.html',html]]) {
    write(join(out,f)+'.tmp',data)
    renameSync(join(out,f)+'.tmp',join(out,f))
  }
}
