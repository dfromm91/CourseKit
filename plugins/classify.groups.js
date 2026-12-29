export default function classify({guard,whole,isText,esc}){
  const labels=(xs,max)=>Array.isArray(xs)&&whole(xs.length,2,max)&&xs.every(s=>isText(s)&&s.length<=200)&&new Set(xs).size===xs.length
  return {
    id:'classify.groups',version:1,summary:'Assign each item to a category; categories may repeat and multiple labels can be valid.',
    fields:['groups','items','answers'],
    authoring:{tags:['language','science','history','business','general'],usage:'groups and items: distinct label arrays (2–12 groups, 2–30 items). answers is aligned with items: each element is a zero-based group index or an array of acceptable indices. Learner chooses one group per item. Partial credit counts correct rows.'},
    validate(a){
      guard(labels(a.groups,12)&&labels(a.items,30)&&Array.isArray(a.answers)&&a.answers.length===a.items.length&&a.answers.every(x=>{
        const v=Array.isArray(x)?x:[x];return v.length>0&&v.every(i=>whole(i,0,a.groups.length-1))&&new Set(v).size===v.length
      }),'use groups, items and aligned valid category indices')
    },
    reference:a=>a.answers.map(x=>Array.isArray(x)?x[0]:x),
    render(a,box){
      box.innerHTML=a.items.map(s=>'<label class="row"><span>'+esc(s)+'</span><select class="answer"><option value="">Choose…</option>'+a.groups.map((g,i)=>'<option value="'+i+'">'+esc(g)+'</option>').join('')+'</select></label>').join('')
      return ()=>[...box.querySelectorAll('select')].map(n=>n.value===''?-1:Number(n.value))
    },
    grade(a,v){
      if(!Array.isArray(v)||v.length!==a.items.length||!v.every(i=>whole(i,-1,a.groups.length-1)))return false
      const n=a.answers.filter((x,i)=>(Array.isArray(x)?x:[x]).includes(v[i])).length
      return {score:n/v.length,feedback:n+' of '+v.length+' categories correct.'}
    },
    example:{task:{q:'Classify each word.',groups:['noun','verb','adjective'],items:['cat','run','blue','idea'],answers:[0,[0,1],[0,2],0],why:'Some words belong to more than one part of speech depending on context.'},accept:[[0,1,2,0],[0,0,0,0]],reject:[[0,1,0,1],[0,1,2],[-1,1,2,0],null],invalid:{answers:[0,8,2,0]}}
  }
}
