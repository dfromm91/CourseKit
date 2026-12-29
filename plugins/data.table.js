export default function table({guard,whole,isText,esc}){
  const label=s=>isText(s)&&s.length<=120
  const cell=v=>v===null||(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12)||label(v)
  const normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
  const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,3})?$/i
  const blanks=a=>a.rows.flatMap((r,i)=>r.flatMap((v,j)=>v===null?[[i,j]]:[]))
  function correct(key,v){
    if(typeof v!=='string'||v.length>240||!v.trim())return false
    if(typeof key==='number')return number.test(v.trim())&&Number(v)===key
    if(Array.isArray(key))return key.some(s=>normalize(s)===normalize(v))
    return normalize(key)===normalize(v)
  }
  return {
    id:'data.table',version:1,summary:'Fill blanks in a labeled table with text aliases or exact numeric answers.',
    fields:['columns','rows','answers'],
    authoring:{tags:['math','science','finance','statistics','programming','language'],usage:'columns: 2–8 distinct labels. rows: 1–12 rectangular arrays of text, finite numbers, or null blanks. answers align with null cells in row-major order (1–40 blanks); each key is a number, string, or 1–8 text aliases. Numeric keys accept equivalent decimal notation; text ignores case and repeated spacing.'},
    validate(a){
      guard(Array.isArray(a.columns)&&whole(a.columns.length,2,8)&&a.columns.every(label)&&new Set(a.columns).size===a.columns.length&&Array.isArray(a.rows)&&whole(a.rows.length,1,12)&&a.rows.every(r=>Array.isArray(r)&&r.length===a.columns.length&&r.every(cell)),'invalid rectangular table')
      const missing=blanks(a)
      guard(whole(missing.length,1,40)&&Array.isArray(a.answers)&&a.answers.length===missing.length&&a.answers.every(k=>k!==null&&(cell(k)||Array.isArray(k)&&whole(k.length,1,8)&&k.every(label))),'answer each blank in row-major order')
    },
    reference:a=>a.answers.map(k=>String(Array.isArray(k)?k[0]:k)),
    render(a,box){
      box.innerHTML='<div class="table-scroll"><table class="practice-table"><thead><tr>'+a.columns.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+
       a.rows.map((r,i)=>'<tr>'+r.map((v,j)=>'<td>'+(v===null?'<input class="answer" maxlength="240" aria-label="Row '+(i+1)+', '+esc(a.columns[j])+'">':esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
      return ()=>[...box.querySelectorAll('input')].map(x=>x.value)
    },
    grade(a,v){
      if(!Array.isArray(v)||v.length!==a.answers.length)return false
      const n=a.answers.filter((k,i)=>correct(k,v[i])).length
      return {score:n/v.length,feedback:n+' of '+v.length+' blank cells correct.'}
    },
    example:{task:{q:'Complete the double and triple columns.',columns:['x','2x','3x'],rows:[[2,null,6],[4,8,null]],answers:[4,12],why:'Multiply the first column by 2 or 3.'},accept:[['4','12'],['4.0','012']],reject:[['4','11'],['4'],['','12'],null],invalid:{answers:[4]}}
  }
}
