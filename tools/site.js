import {copyFileSync,writeFileSync,readFileSync} from 'node:fs'
import {fullAuthoringKit} from '../src/studio.js'
import {writeCatalog} from './catalog.js'
copyFileSync('dist/index.html','dist/CourseKit.html')
writeFileSync('dist/CourseKit-authoring-kit.txt',fullAuthoringKit())
const pkg=JSON.parse(readFileSync('package.json','utf8'))
writeFileSync('dist/version.json',JSON.stringify({version:pkg.version},null,2)+'\n')
writeCatalog('dist')
console.log('Public site, offline player and authoring kit ready in dist/')
