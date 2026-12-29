import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile,readPackage} from '../src/model.js'
import {registry,assess} from '../src/activities.js'
import {views,mathText} from '../web/views.js'
import {selectCapabilities} from '../src/catalog.js'

function task(type,data){
 const s=JSON.parse(readFileSync('examples/minimal.json'))
 s.units[0].lessons[0].tasks=[{type,id:'test',q:'Compute.',why:'Check.',...data}]
 return readPackage(JSON.stringify(compile(s))).lessons[0].tasks[0]
}
test('matrix typesetting preserves literal text and escapes markup',()=>{
 assert.match(mathText('A=[[1,−2],[3,4]]'),/2 by 2 matrix/)
 assert.equal(mathText('[[a,b],[1]] <img>'), '[[a,b],[1]] &lt;img&gt;')
 assert.doesNotMatch(mathText('[[<svg>,1]]'),/<svg>/)
})
test('matrix operations, row and column labels, malformed responses and safe arithmetic',()=>{
 const make=(op,left,right)=>task('math.matrix',{op,left,right})
 const a=make('product',[[1,2,3],[4,5,6]],[[0,1],[1,0],[-1,2]])
 assert.ok(assess(a,[[-1,7],[-1,16]]).correct)
 assert.equal(assess(a,[[-1,7],[-1,0]]).score,.75)
 for(const v of [null,[],[[true,7],[-1,16]],[[-1,7],[-1,16,0]],[[-1,'7.0'],[-1,16]]])assert.ok(!assess(a,v).correct)
 const t=make('transpose',[[0,1,2]])
 const box={querySelectorAll:()=>['0','1','2'].map(value=>({value}))}
 const read=views.get('math.matrix')(t,box)
 assert.match(box.innerHTML,/Row 3, column 1/)
 assert.ok(assess(t,read()).correct)
 assert.ok(!assess(t,[[''],[1],[2]]).correct)
 for(const [m,n] of [[[[0]],0],[[[3,5],[7,11]],-2],[[[1,2,3],[4,5,6],[7,8,9]],0],
   [[[1000,1,2,3],[0,1000,4,5],[0,0,1000,6],[0,0,0,1000]],1e12]]){
   assert.ok(assess(make('determinant',m),[[n]]).correct)
 }
 for(const m of [[],[[]],[[1,2]],[[1],[2,3]],[[1.5]],[[1001]],[[1e30]],Array(5).fill([1])])assert.throws(()=>make('determinant',m),/CK06/)
 assert.throws(()=>make('product',[[1]],[[1],[2]]),/CK06/)
 assert.ok(selectCapabilities({topic:'linear algebra'}).some(s=>s.id==='math.matrix'))
})
test('number lines use exact reachable steps, with keyboard and numeric parity',()=>{
 const cfg={min:-1,max:1,tick:.5,step:.1,interval:[-.1,.3],openLeft:true,unit:'m'}
 const a=task('scale.place',cfg)
 const accepts=x=>assess(a,x).correct
 for(const x of [null,false,NaN,Infinity,'0x0','0.00e1','1.00001','',-.1,.11,-1.1,1.1])assert.ok(!accepts(x))
 for(const x of [0,'.1',.3])assert.ok(accepts(x))
 assert.ok(!assess({...a,openRight:true},.3).correct)
 assert.equal(registry.get(a.type).reference(a),0)
 for(const diff of [{max:0,min:1},{tick:0},{step:0},{step:.03},{interval:[.1,.2],openRight:true},{interval:[0,5]},{target:0},{tick:.01},{min:NaN}])
   assert.throws(()=>task(a.type,{...cfg,...diff}),/CK06/)
 const b=task(a.type,{min:1800,max:2000,tick:20,step:1,target:1900,tolerance:5,unit:'year'})
 for(const year of [1895,1905])assert.ok(assess(b,year).correct)
 assert.ok(!assess(b,1906).correct)
 const slider={value:'1900',setAttribute(k,v){this[k]=v}},input={value:''}
 const read=views.get(a.type)(b,{querySelectorAll:()=>[slider,input]})
 assert.throws(read)
 slider.oninput();assert.equal(read(),'1900')
 input.value='1895';input.oninput();assert.equal(slider['aria-valuetext'],'1895 year')
})
