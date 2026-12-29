export default function quantity({guard,isText,esc}){
  const label=s=>isText(s)&&/^[a-zA-Zµ°%][a-zA-Z0-9µ°%/^-]{0,15}$/.test(s)
  const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e12
  const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,3})?$/i
  function grade(a,v){
    if(!Array.isArray(v)||v.length!==2||typeof v[0]!=='string'||v[0].length>40||!number.test(v[0].trim()))return {score:0,feedback:'Enter a finite number and select a unit.'}
    const unit=a.units.find(([u])=>u===v[1]),n=Number(v[0])
    if(!unit||!finite(n))return false
    const canonical=n*unit[1]+(unit[2]??0)
    const epsilon=Number.EPSILON*8*Math.max(Math.abs(canonical),Math.abs(a.answer))
    return Math.abs(canonical-a.answer)<=a.tolerance+epsilon?true:{score:0,feedback:'Convert to '+a.units[0][0]+' and check the value and unit.'}
  }
  return {
    id:'math.quantity',version:1,summary:'Accept equivalent numeric quantities across author-defined units, including affine conversions.',
    fields:['units','answer','tolerance'],
    authoring:{tags:['math','science','engineering','cooking','finance'],usage:'units is 1–10 [symbol,scale,optional offset] rows; first scale=1 offset=0 is canonical. Converted value = learner value × scale + offset. Unique case-sensitive symbols, positive scale; answer and tolerance are in canonical units. Use for one dimension only. Provide honest conversions; no automatic dimensional analysis.'},
    validate(a){
      guard(Array.isArray(a.units)&&a.units.length>=1&&a.units.length<=10&&a.units.every(u=>Array.isArray(u)&&[2,3].includes(u.length)&&label(u[0])&&finite(u[1])&&u[1]>0&&(u[2]===undefined||finite(u[2])))&&new Set(a.units.map(u=>u[0])).size===a.units.length&&a.units[0][1]===1&&(a.units[0][2]??0)===0,'invalid unit conversions')
      guard(finite(a.answer)&&finite(a.tolerance)&&a.tolerance>=0,'finite canonical answer and nonnegative tolerance required')
    },
    render(a,box){
      box.innerHTML='<div class="row"><label>Value <input class="answer" inputmode="decimal" maxlength="40"></label><label>Unit <select>'+a.units.map(([u])=>'<option>'+esc(u)+'</option>').join('')+'</select></label></div>'
      return ()=>[box.querySelector('input').value,box.querySelector('select').value]
    },
    reference:a=>[String(a.answer),a.units[0][0]],grade,
    example:{task:{q:'Express 1.5 metres in any listed unit.',units:[['m',1],['cm',0.01],['mm',0.001]],answer:1.5,tolerance:0.00001,why:'100 centimetres = 1 metre.'},accept:[['1.5','m'],['150','cm'],['1500','mm']],reject:[['15','cm'],['Infinity','m'],['1.5','kg'],null],invalid:{units:[['cm',0.01]]}}
  }
}
