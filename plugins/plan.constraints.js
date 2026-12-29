export default function constraints({guard,whole,isText,esc}){
  const label=s=>isText(s)&&s.length<=120
  function grade(a,v){
    if(!Array.isArray(v)||new Set(v).size!==v.length||!v.every(i=>whole(i,0,a.items.length-1)))return false
    for(const rule of a.rules){
      const [name,op,amount]=rule
      const i=a.metrics.indexOf(name),sum=v.reduce((n,k)=>n+a.items[k][i+1],0)
      if(op==='min'&&sum<amount||op==='max'&&sum>amount||op==='eq'&&sum!==amount)return {score:0,feedback:name+': selected total '+sum+'; need '+op+' '+amount+'.'}
    }
    if(v.length<(a.minItems??1)||v.length>(a.maxItems??a.items.length))return {score:0,feedback:'Check how many items you may select.'}
    return true
  }
  return {
    id:'plan.constraints',version:1,summary:'Choose a feasible combination under several resource and count constraints.',
    fields:['metrics','items','rules','minItems','maxItems','answer'],
    authoring:{tags:['business','logistics','engineering','finance','general'],usage:'metrics: 1–6 distinct column labels. items: 2–20 distinct rows [label, integer metric values 0–100000]. Each item may be chosen once. rules: 1–12 [metricLabel,min|max|eq,integer target 0–2000000]. Optional minItems/maxItems (default 1/all). answer is a feasible list of zero-based item indices; all feasible combinations accepted.'},
    validate(a){
      guard(Array.isArray(a.metrics)&&whole(a.metrics.length,1,6)&&a.metrics.every(label)&&new Set(a.metrics).size===a.metrics.length&&Array.isArray(a.items)&&whole(a.items.length,2,20)&&a.items.every(r=>Array.isArray(r)&&r.length===a.metrics.length+1&&label(r[0])&&r.slice(1).every(n=>whole(n,0,100000)))&&new Set(a.items.map(r=>r[0])).size===a.items.length,'invalid resource table')
      guard(Array.isArray(a.rules)&&whole(a.rules.length,1,12)&&a.rules.every(r=>Array.isArray(r)&&r.length===3&&a.metrics.includes(r[0])&&['min','max','eq'].includes(r[1])&&whole(r[2],0,2000000)),'invalid metric rules')
      guard(whole(a.minItems??1,0,a.items.length)&&whole(a.maxItems??a.items.length,a.minItems??1,a.items.length)&&grade(a,a.answer)===true,'provide a feasible reference selection')
    },
    render(a,box){
      box.innerHTML='<p>'+a.rules.map(([n,o,k])=>esc(n)+' '+o+' '+k).join(' · ')+' · Select '+(a.minItems??1)+'–'+(a.maxItems??a.items.length)+' items.</p>'+
        a.items.map(([s,...values],i)=>'<label class="choice"><input type="checkbox" value="'+i+'"><span>'+esc(s)+'<small> '+values.map((n,j)=>esc(a.metrics[j])+': '+n).join(' · ')+'</small></span></label>').join('')+'<output role="status"></output>'
      const selected=()=>[...box.querySelectorAll(':checked')].map(n=>Number(n.value))
      box.oninput=()=>{const v=selected();box.querySelector('output').textContent=a.metrics.map((m,j)=>m+': '+v.reduce((n,i)=>n+a.items[i][j+1],0)).join(' · ')}
      box.oninput()
      return selected
    },grade,
    example:{task:{q:'Pack at least 7 points of usefulness under 6 weight units.',metrics:['weight','usefulness'],items:[['A',2,4],['B',4,5],['C',3,3],['D',3,4]],rules:[['weight','max',6],['usefulness','min',7]],answer:[0,1],why:'Add both metrics; several combinations work.'},accept:[[0,1],[0,2],[0,3],[2,3]],reject:[[1,3],[0],[0,0],[5],null],invalid:{answer:[1]}}
  }
}
