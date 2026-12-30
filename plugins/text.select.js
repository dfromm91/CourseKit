export default function selectLines({guard,esc,checkParts,validSelection}){
 return {
  id:'text.select',version:1,summary:'Select the lines or sentences that support a claim or reveal a bug.',
  fields:['lines','answers'],
  authoring:{tags:['language','programming','evidence','logs','reading','debugging','fact','opinion'],
   usage:'lines: 2–24 [id,text] pairs in reading order, each up to 500 characters. Unique IDs match ^[a-z][a-z0-9-]{0,31}$. answers: 1–8 acceptable arrays of distinct line IDs. Order ignored. Use [[]] alone for no matches.'},
  validate:a=>checkParts(a.lines,a.answers,false),
  reference:a=>a.answers[0],
  grade(a,v){
   if(!validSelection(a.lines,v))return false
   let nearest
   for(const key of a.answers){
    const extra=v.filter(id=>!key.includes(id)),missing=key.filter(id=>!v.includes(id))
    const distance=extra.length+missing.length
    if(!distance)return true
    if(!nearest||distance<nearest.distance)nearest={distance,extra,missing}
   }
   const numbers=ids=>a.lines.flatMap(([id],i)=>ids.includes(id)?[i+1]:[]).join(', ')
   const {extra,missing}=nearest
   return {score:0,feedback:[a.answers.length>1?'For the closest accepted selection:':'',
    extra.length?'Extra lines: '+numbers(extra)+'.':'',missing.length?'Missing lines: '+numbers(missing)+'.':''].filter(Boolean).join(' ')}
  },
  render(a,box,format,{initial,onChange}={}){
   box.innerHTML=`<fieldset class="ck-lines"><legend>Select all matching lines</legend>
    ${a.lines.map(([id,line],i)=>`<label><input type="checkbox" value="${esc(id)}" ${initial?.includes(id)?'checked':''}><b>${i+1}</b><span>${esc(line)}</span></label>`).join('')}
    <label><input type="checkbox" value="" ${initial?.length===0?'checked':''}>No lines match</label></fieldset>`
   const boxes=[...box.querySelectorAll('input')],none=boxes.pop()
   const selected=()=>boxes.filter(b=>b.checked).map(b=>b.value)
   for(const b of [...boxes,none])b.onchange=()=>{
    if(b===none&&b.checked)for(const other of boxes)other.checked=false
    if(b!==none&&b.checked)none.checked=false
    if(onChange){
     if(!selected().length)none.checked=true
     onChange(selected())
    }
   }
   return ()=>{
    const ids=selected()
    guard(ids.length||none.checked,'Select the matching lines or choose “No lines match”.')
    return ids
   }
  },
  example:{
   task:{q:'Which log lines show failed attempts?',lines:[['begin','09:00  Started'],['retry','09:01  Timeout'],['done','09:02  Connected']],answers:[['retry']],why:'Only the timeout records a failed attempt. The connection recovered.'},
   accept:[['retry']],reject:[null,[],['done'],['retry','retry'],['begin','retry'],['absent']],invalid:{answers:[['lost']]}
  }
 }
}
