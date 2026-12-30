import {widgetSpecs} from './widgets.js'
// Author metadata lives beside the trusted plugin factory. Built-ins use this
// small adapter. No downloaded catalog can register a capability.
import {registry} from './activities.js'

export const CATALOG_FORMAT=1
export const PUBLIC_DOCS='https://coursekit.onrender.com'
export const REPO_DOCS='https://github.com/dfromm91/CourseKit/blob/main'
export const commonTypes=['choice','multi','number','text','cloze','order','match']
const simple=(summary,usage,task,tags=['general'])=>({summary,usage,task,tags})
const builtInSpecs={
 choice:simple('Choose one option.','2–12 unique options; answer is a zero-based integer index.',{q:'Which is even?',options:['3','4','5'],answer:1,why:'4 is divisible by 2.'}),
 multi:simple('Choose several options.','2–12 unique options; answer is a nonempty array of distinct zero-based indices.',{q:'Select the even numbers.',options:['2','3','4'],answer:[0,2],why:'2 and 4 are divisible by 2.'}),
 number:simple('Enter a number.','Finite numeric answer; optional nonnegative tolerance. Decimal input, not expressions or fractions.',{q:'What is 6 × 7?',answer:42,why:'Six groups of seven total 42.'},['general','math']),
 text:simple('Enter a short answer.','answer is a nonempty array of accepted string aliases; case and repeated spaces ignored.',{q:'What is the capital of France?',answer:['Paris'],why:'Paris is the capital.'}),
 cloze:simple('Fill a blank.','As text, but q must contain ___.',{q:'The opposite of hot is ___.',answer:['cold'],why:'Cold describes the opposite temperature.'}),
 order:simple('Arrange a fixed sequence.','answer is 2–12 distinct labels in correct order. Partial credit per correct position.',{q:'Sort the integers.',answer:['1','2','3'],why:'1 < 2 < 3.'}),
 match:simple('Match terms with unique labels.','left and answer are aligned lists of 2–12 unique strings. Partial credit per correct pair.',{q:'Match each term to its definition.',left:['square','triangle'],answer:['four equal sides','three sides'],why:'Match the defining number of sides.'}),
 'math.scale':simple('Generate multiplication practice from a seed.','max 2–1000; q must include {x} and {y}. Derived answer.',{q:'{x} groups of {y}. How many?',max:12,why:'Multiply the number of groups by the size of each group.'},['math','general']),
 'plan.basket':simple('Build a feasible basket of items.','items: 2–10 [name,cost in cents,amount] rows; all numeric entries integers, cost 1–100000 and amount 0–10000. budget/target 1–100000, variety 1–item count. unit labels the target; answer is a feasible array of counts 0–12.',{q:'Get 6 units with at least two item types, spending at most $5.',items:[['A',100,3],['B',150,3],['C',300,5]],budget:500,target:6,variety:2,unit:'units',answer:[1,1,0],why:'Combine two types without exceeding the budget.'},['business','finance','cooking','logistics']),
 'arm.words':simple('Write tiny register-machine programs against input/output cases.','cases: 2–10 [initial w0,expected w0] unsigned 32-bit integer pairs. answer: reference instruction string with up to 10 lines. Only mov wD,#N or mov wD,wS; add/sub wD,wS,#N or wT; w0–w3 and unsigned immediate 0–999. Arithmetic wraps to 32 bits. Not native assembly execution.',{q:'Double w0.',cases:[[1,2],[4,8]],answer:'add w0, w0, w0',why:'Add the input to itself.'},['programming','engineering'])
}
const existingSpecs={
 'math.fraction':{tags:['math','science','cooking'],usage:'answer: signed integer fraction string a/b; ≤6 digits per component, nonzero denominator. Equivalent fractions accepted via exact cross products.'},
 'sets.intersection':{tags:['math','logic','general'],usage:'left/right distinct string arrays of at most 12 each, with at least one common element. Answer derived; select every common element. Partial credit only for subsets without extras.'},
 'logic.table':{tags:['logic','math','programming'],usage:'variables: 1–4 distinct lowercase single letters. expr: valid postfix expression ≤32 tokens of variables, Boolean literals, not/and/or/xor/implies/iff. Derived truth table, T-first row order.'},
 'math.congruence':{tags:['math','logic','programming'],usage:'min/max integers ±1000000; rules: 1–8 ["mod",modulus,residue] or ["coprime",modulus] arrays, modulus 2–1000000. answer: valid integer witness, any valid solution accepted.'},
 'graph.select':{tags:['math','logic','engineering'],usage:'vertices: 2–10 distinct uppercase single letters. edges: unique sorted simple edge strings like AB. rules one or more connected:true, acyclic:true, matching:true, edgeCount, degrees:[["A",2]]. answer verified edge subset; accepts any satisfying rules.'},
 'data.contract':{tags:['programming','data'],usage:'starter and answer are JSON strings (≤5000 chars); answer valid object or array; comparison independent of property order, exact values and types. Starter must be invalid or differ from answer. No code execution.'},
 'author.course':{tags:['education','programming'],usage:'starter and answer JSON strings (≤5000 chars) describing id/title/goal/body, a task (choice/multi/text/cloze/number/match/order), pass and fail. Reference compiles and both tests pass; starter must fail. Creates a downloadable artifact after success.'}
}
export function capabilitySpecs(){
 return [...registry].sort(([a],[b])=>a.localeCompare(b,'en')).map(([id,d])=>{
  const source=builtInSpecs[id]??d.authoring??existingSpecs[id]??{}
  const task=builtInSpecs[id]?.task??d.example?.task
  return {id,version:d.version,summary:d.summary??source.summary??id,fields:d.fields,
   tags:source.tags??['general'],usage:source.usage??'Consult the trusted plugin source and fixture for its contract.',
   example:task?{id:'practice',type:id,...task}:null,
   ...(d.example?{conformance:{accept:d.example.accept,reject:d.example.reject,invalid:d.example.invalid}}:{})}
 })
}
export const themes=[
 {id:'adventure',label:'Adventure',description:'Warm game-like quest theme.'},
 {id:'academia',label:'Academia',description:'Quiet study and reading theme.'},
 {id:'terminal',label:'Terminal',description:'Dark technical theme.'}
]
export const covers=['geometry','castle','chip','bowl','workshop','vectors']
const topics={
 math:/\b(math|algebra|arithmetic|geometry|calculus|number|fraction|equation|probability|statistic|discrete|trigonometry)\b/i,
 statistics:/\b(statistics?|data|probability|survey|analytics|spreadsheet|research)\b/i,
 science:/\b(science|physics|chemistry|biology|nutrition|astronomy|measurement|units|lab)\b/i,
 logic:/\b(logic|boolean|proof|discrete|set|reasoning)\b/i,
 programming:/\b(programming|coding|code|algorithm|computer|software|assembly|rust|python|javascript|java|sql|network|linux|json|api)\b/i,
 engineering:/\b(engineering|electronics|circuit|robot|mechanic|systems)\b/i,
 language:/\b(language|spanish|french|german|english|grammar|vocabulary|linguistics|music|guitar|theory|jazz)\b/i,
 business:/\b(business|management|shopping|budget|economics|finance|logistics|planning|accounting|project)\b/i,
 cooking:/\b(cooking|food|vegan|recipe|nutrition|grocery|baking)\b/i,
 education:/\b(coursekit|teaching|course author|education)\b/i
}
const cues={
 'scenario.path':/\b(scenarios?|branching|decisions?|troubleshooting|customer service|role play)\b/i,
 'text.select':/\b(logs?|debugging|evidence|source analysis|fact|opinion|reading comprehension|bug)\b/i,
 'sequence.build':/\b(tiles?|decoys?|syntax|sentences?|grammar|command line|word order)\b/i,
 'code.python':/\b(python|coding|programming|loops?|functions?)\b/i,
 'scale.place':/\b(number line|estimat(?:e|es|ion)|chronology|timeline|temperature)\b/i,
 'math.matrix':/\b(linear algebra|matrices|matrix|vectors?|determinants?|eigen\w*|linear systems?|row reduction|rref)\b/i,
 'math.polynomial':/\b(polynomials?|algebra|expand|equations?)\b/i,
 'math.quantity':/\b(units?|measurements?|conversions?|cooking|nutrition|chemistry|physics|grocery)\b/i,
 'math.range':/\b(inequalit(?:y|ies)|bounds?|intervals?)\b/i,
 'math.operation':/\b(arithmetic|addition|multiplication|division)\b/i,
 'data.aggregate':/\b(statistics?|mean|median|analytics)\b/i,
 'data.table':/\b(tables?|spreadsheets?|data|trace)\b/i,
 'classify.groups':/\b(classification|categor(?:y|ies)|grammar|vocabulary|biology)\b/i,
 'sequence.dependencies':/\b(prerequisites?|dependencies|workflow|planning|algorithm)\b/i,
 'process.trace':/\b(trace|state|algorithm|programming|python)\b/i,
 'graph.route':/\b(shortest|routes?|logistics|graph)\b/i,
 'graph.select':/\b(graph|trees?|connectivity)\b/i,
 'plan.constraints':/\b(budget|grocery|resources?|logistics|planning)\b/i,
 'arm.words':/\b(arm|arm64|aarch64|assembly|registers?)\b/i,
 'author.course':/\b(coursekit|course author)\b/i,
 'data.contract':/\b(json|api|contracts?|schema)\b/i,
 'logic.table':/\b(logic|boolean|truth table)\b/i,
 'math.fraction':/\b(fractions?|ratios?|cooking|recipes?)\b/i,
 'math.congruence':/\b(modular|congruence|number theory)\b/i
}
export function selectCapabilities({mode='smart',selected=[],topic='',prior=[]}={}){
 const specs=capabilitySpecs().filter(s=>!commonTypes.includes(s.id))
 if(mode==='basic')return []
 if(mode==='full')return specs
 if(mode==='custom')return specs.filter(s=>Array.isArray(selected)&&selected.includes(s.id))
 const tags=Object.keys(topics).filter(k=>topics[k].test(topic))
 const ranked=specs.map(s=>({s,score:s.tags.filter(t=>tags.includes(t)).length*3+(cues[s.id]?.test(topic)?20:0)-(['code.python','arm.words','author.course'].includes(s.id)&&!cues[s.id]?.test(topic)?30:0)+
   (prior.includes(s.id)?2:0)+(['classify.groups','sequence.dependencies'].includes(s.id)?1:0)}))
 return ranked.filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id,'en')).slice(0,5).map(x=>x.s)
}
export function toolCatalog(){
 return [...capabilitySpecs().map(s=>({...s,kind:commonTypes.includes(s.id)?'basic':'activity'})),
  ...widgetSpecs().map(s=>({...s,kind:'widget',tags:[]}))]
}
export function findTools(query='',all=toolCatalog()){
 const terms=String(query).toLowerCase().split(/[\s,]+/).filter(Boolean)
 return all.filter(s=>{
  const haystack=[s.id,s.kind,s.summary,...s.tags,...s.fields,s.usage].join(' ').toLowerCase()
  return terms.every(t=>haystack.includes(t))
 })
}
export function selectedWidgets({mode='smart',selected=[],topic='',prior=[]}={}){
 const all=widgetSpecs()
 if(mode==='basic')return []
 if(mode==='full')return all
 if(mode==='custom')return all.filter(w=>selected.includes(w.id))
 return all.filter(w=>prior.includes('widget:'+w.id)||
  (w.id==='math.plane'&&/\b(linear algebra|vectors?|matri(?:x|ces)|eigen\w*|span|transformations?|projections?)\b/i.test(topic))||
  (w.id==='math.rows'&&/\b(linear algebra|matri(?:x|ces)|rref|row reduction|linear systems?|elimination)\b/i.test(topic)))
}
export function capabilityInstructions(options={}){
 const mode=options.mode||'smart'
 if(mode==='basic')return 'Use only the seven standard tasks. Omit optional plugins, lesson widgets and module references.'
 const specs=selectCapabilities(options),labs=selectedWidgets(options)
 const lines=[]
 const describe=s=>s.id+'@'+s.version+' — '+s.summary+' '+s.usage+'\n'+JSON.stringify(s.example)
 if(mode==='smart'){
   const named=new Set([...specs,...labs].map(s=>s.id))
   const others=toolCatalog().filter(s=>s.kind!=='basic'&&!named.has(s.id))
   lines.push('OTHER INSTALLED TOOLS · discovery only. Use a listed tool only after retrieving its matching specification. If offline, use the detailed examples below or standard questions.')
   for(const s of others)lines.push((s.kind==='widget'?'widget ':'')+s.id+'@'+s.version+' '+s.summary)
 }
 if(mode==='custom')lines.push('Limit optional tools to the explicit selections below. Standard questions are always allowed.')
 if(specs.length)lines.push('OPTIONAL GRADED TASKS · use task.type, include q and why. Use only when useful.',...specs.map(describe))
 if(labs.length)lines.push('OPTIONAL UNGRADED WIDGETS · one lesson.widget object per lesson. Include type, version, prompt and fields exactly as specified. Keep a separate graded task. Ask for a prediction and explain how to interpret the result.',...labs.map(describe))
 return lines.join('\n')+'\n'
}

// A trusted plugin without a curated label remains available in Other.
const exerciseSections=[
 ['Basics',{choice:'Multiple choice',multi:'Select all that apply',text:'Short answer',number:'Number',cloze:'Fill in the blank',order:'Put in order',match:'Match pairs'}],
 ['Reading & writing',{'text.select':'Select lines','sequence.build':'Build from tiles'}],
 ['Programming',{'code.python':'Python sandbox · integers','arm.words':'ARM register lab','process.trace':'Trace a program','data.contract':'Repair JSON','author.course':'Build a mini-course'}],
 ['Math & measurement',{'math.operation':'Arithmetic','math.scale':'Multiplication','math.fraction':'Equivalent fractions','math.quantity':'Convert units','scale.place':'Number line','math.range':'Intervals'}],
 ['Algebra',{'math.polynomial':'Polynomials','math.matrix':'Matrix operations'}],
 ['Logic & graphs',{'logic.table':'Truth table','math.congruence':'Modular arithmetic','sets.intersection':'Set intersection','graph.route':'Find a route','graph.select':'Build a graph'}],
 ['Data & planning',{'scenario.path':'Branching scenario','data.table':'Fill a table','data.aggregate':'Summarize data','classify.groups':'Sort into groups','plan.basket':'Shopping basket','plan.constraints':'Plan with constraints','sequence.dependencies':'Order dependent steps'}]
]
export function exerciseGroups(specs=capabilitySpecs()){
 const remaining=new Map(specs.filter(s=>s.example).map(s=>[s.id,s]))
 const groups=[]
 for(const [name,labels] of exerciseSections){
  const items=[]
  for(const [id,label] of Object.entries(labels)){
   if(!remaining.has(id))continue
   items.push({...remaining.get(id),label})
   remaining.delete(id)
  }
  if(items.length)groups.push({name,items})
 }
 if(remaining.size)groups.push({name:'Other',items:[...remaining.values()].map(s=>({...s,label:s.summary}))})
 return groups
}
