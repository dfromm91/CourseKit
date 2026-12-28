export default function contract({guard,isText}){
  // Exact structured comparison, independent of whitespace and object key order.
  function parse(raw){
    guard(isText(raw),'Enter a JSON object or array of at most 5,000 characters.')
    const root=JSON.parse(raw)
    guard(root&&typeof root==='object','Start with an object or array.')
    function visit(v,depth){
      guard(depth<=12,'Limit JSON nesting to 12 levels.')
      if(typeof v==='number')guard(Number.isFinite(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER,'Number out of range.')
      if(v&&typeof v==='object')for(const x of Object.values(v))visit(x,depth+1)
    }
    visit(root,0)
    return root
  }
  function diff(want,got,path='$'){
    if(want===got)return ''
    const type=v=>v===null?'null':Array.isArray(v)?'array':typeof v
    if(type(want)!==type(got))return path+' expects '+type(want)+', received '+type(got)+'.'
    if(!want||typeof want!=='object')return 'Check the value at '+path+'.'
    if(Array.isArray(want)&&want.length!==got.length)return path+' needs '+want.length+' entries.'
    for(const key of Object.keys(want)){
      const child=path+(Array.isArray(want)?'['+key+']':'.'+key)
      if(!Object.hasOwn(got,key))return 'Missing '+child+'.'
      const issue=diff(want[key],got[key],child)
      if(issue)return issue
    }
    for(const key of Object.keys(got))if(!Object.hasOwn(want,key))return 'Unexpected field '+path+'.'+key+'.'
    return ''
  }
  return {
    id:'data.contract',version:1,summary:'Repair a JSON payload. Diagnose types, fields and values by path.',
    fields:['starter','answer'],
    validate(a){
      guard(isText(a.starter),'missing starter JSON')
      const expected=parse(a.answer)
      let first
      try{first=parse(a.starter)}catch{return}
      guard(diff(expected,first),'starter already solves the exercise')
    },
    render(a,box){
      box.innerHTML='<label class="editor">Edit the JSON<textarea rows="8" spellcheck="false" autocomplete="off"></textarea></label><button type="button">Reset example</button>'
      const area=box.querySelector('textarea')
      area.value=a.starter
      box.querySelector('button').onclick=()=>{area.value=a.starter;area.focus()}
      return ()=>area.value
    },
    grade(a,raw){
      try{
        const issue=diff(parse(a.answer),parse(raw))
        return issue?{score:0,feedback:issue.slice(0,240)}:true
      }catch(e){return {score:0,feedback:'JSON check · '+e.message.slice(0,180)}}
    },
    example:{
      task:{q:'Return two seats and an empty waiting list.',starter:'{"seats":"2"}',answer:'{"seats":2,"waiting":[]}',why:'Return a number and an array.'},
      accept:['{"seats":2,"waiting":[]}','{ "waiting": [], "seats": 2 }'],
      reject:['{}','{"seats":"2","waiting":[]}','{',null],invalid:{answer:'bad'}
    }
  }
}
