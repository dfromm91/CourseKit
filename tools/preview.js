import {createServer} from 'node:http'
import {lstatSync,readFileSync} from 'node:fs'
import {join} from 'node:path'

const types = {
  html:'text/html', json:'application/json', coursekit:'application/json',
  md:'text/markdown', txt:'text/plain'
}

// Serve generated artifacts only. Never fall through to the source checkout.
export function previewResponse(root, requestPath, method = 'GET') {
  const fail = (status, body) => ({status, headers:{'Content-Type':'text/plain; charset=utf-8'}, body})
  if (!['GET','HEAD'].includes(method)) return fail(405, 'Method not allowed')
  let path = requestPath.split('?')[0]
  if (path === '/' || path === '/CourseKit.html') path = '/index.html'
  const allowed = /^\/(?:index\.html|AI\.md|CourseKit-authoring-kit\.txt|version\.json|[a-z][a-z0-9-]*\.coursekit|catalog\/(?:(?:specs|modules)\/)?[a-z0-9.@-]+\.json)$/
  if (!allowed.test(path)) return fail(404, 'Not found')
  try {
    let file = root
    for (const part of path.slice(1).split('/')) {
      file = join(file, part)
      if (lstatSync(file).isSymbolicLink()) return fail(404, 'Not found')
    }
    if (!lstatSync(file).isFile()) return fail(404, 'Not found')
    const headers = {'Content-Type':types[path.split('.').at(-1)]+'; charset=utf-8',
      'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}
    return {status:200, headers, body:method==='HEAD' ? '' : readFileSync(file)}
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return fail(404, 'Not found')
    throw error
  }
}

export function preview(root) {
  if (previewResponse(root,'/','HEAD').status !== 200) throw Error('Run npm run build or npm run build:site first.')
  const server = createServer((req,res)=>{
    try {
      const {status,headers,body} = previewResponse(root,req.url,req.method)
      res.writeHead(status,headers)
      res.end(body)
    } catch {
      res.writeHead(500)
      res.end('Preview could not read this file.')
    }
  })
  server.on('error',error=>{
    console.error('Preview failed. '+error.message)
    process.exitCode=1
  })
  server.listen(4173,'127.0.0.1',()=>console.log('CourseKit preview at http://127.0.0.1:4173'))
}
