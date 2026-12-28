export default function intersection({guard,isText,esc}){
  const unique=xs=>Array.isArray(xs)&&xs.length<=12&&xs.every(isText)&&new Set(xs).size===xs.length
  const common=a=>a.left.filter(x=>a.right.includes(x))
  return {
    id:'sets.intersection',version:1,summary:'Find shared elements in two sets, in any order.',
    fields:['left','right'],reference:common,
    validate(a){
      guard(unique(a.left)&&unique(a.right)&&common(a).length>0,'use two lists of distinct labels with some overlap')
    },
    render(a,box){
      const options=[...new Set([...a.left,...a.right])].sort()
      box.innerHTML='<p>A = { '+a.left.map(esc).join(', ')+' }<br>B = { '+a.right.map(esc).join(', ')+' }</p>'+
        options.map((s,i)=>`<label class="choice"><input type="checkbox" value="${i}">${esc(s)}</label>`).join('')
      return ()=>[...box.querySelectorAll(':checked')].map(n=>options[Number(n.value)])
    },
    grade(a,value){
      if(!unique(value))return false
      const goal=common(a),hits=goal.filter(x=>value.includes(x)).length
      const extra=value.length-hits
      if(extra)return {score:0,feedback:'One or more selections occur in only one set. Compare each with both lists.'}
      if(hits<goal.length)return {score:hits/goal.length,feedback:'You found '+hits+' of '+goal.length+' shared elements. Keep looking.'}
      return true
    },
    example:{
      task:{q:'Select the intersection.',left:['a','b','c'],right:['c','b','d'],why:'Only b and c occur twice.'},
      accept:[['b','c'],['c','b']],reject:[['a'],['c'],['b','b','c'],['b','c','d'],[],null],invalid:{right:['x']}
    }
  }
}
