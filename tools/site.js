import {copyFileSync,writeFileSync,readFileSync,mkdirSync,existsSync,lstatSync,mkdtempSync,renameSync,rmSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {fullAuthoringKit} from '../src/studio.js'
import {writeCatalog,publicCourses,mods} from './catalog.js'
import {writePlayer} from './player.js'

// Assemble from the public input directories alone. A previous local build can
// contain personal course packages that must never enter a static deploy.
function hasExtras(oldDir,nextDir) {
  return readdirSync(oldDir,{withFileTypes:true}).some(entry=>{
    const next=join(nextDir,entry.name)
    if(entry.isSymbolicLink()||!existsSync(next))return true
    if(entry.isDirectory())return !lstatSync(next).isDirectory()||hasExtras(join(oldDir,entry.name),next)
    return !entry.isFile()||!lstatSync(next).isFile()
  })
}

const work=mkdtempSync('.ck-site-')
const stage=join(work,'public')
const previous=join(work,'previous')
try {
  const {version}=JSON.parse(readFileSync('package.json','utf8'))
  writePlayer(stage,publicCourses(),mods)
  copyFileSync(join(stage,'index.html'),join(stage,'CourseKit.html'))
  writeFileSync(join(stage,'CourseKit-authoring-kit.txt'),fullAuthoringKit())
  writeFileSync(join(stage,'version.json'),JSON.stringify({version},null,2)+'\n')
  writeCatalog(stage)
  if(existsSync('dist')){
    if(!lstatSync('dist').isDirectory())throw Error('Expected a local dist directory')
    if(hasExtras('dist',stage)){
      mkdirSync('.private',{recursive:true})
      const backup=join(mkdtempSync('.private/local-build-'),'dist')
      renameSync('dist',backup)
      console.log('Preserved previous build with extra files in '+backup)
    }else renameSync('dist',previous)
  }
  renameSync(stage,'dist')
  console.log('CourseKit '+version+' ready in dist/')
} catch(error) {
  if(existsSync(previous)&&!existsSync('dist'))renameSync(previous,'dist')
  throw error
} finally {
  rmSync(work,{recursive:true,force:true})
}
