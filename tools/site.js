import {copyFileSync,writeFileSync,readFileSync} from 'node:fs'
import {builderGuide} from '../src/studio.js'
copyFileSync('dist/index.html','dist/CourseKit.html')
writeFileSync('dist/CourseKit-authoring-kit.txt',builderGuide)
const pkg=JSON.parse(readFileSync('package.json','utf8'))
writeFileSync('dist/version.json',JSON.stringify({version:pkg.version},null,2)+'\n')
console.log('Public site, offline player and authoring kit ready in dist/')
