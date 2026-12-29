export default function place({guard,isText,whole,esc}){
 // Fixed-point thousandths keep dragging, typing and exact open endpoints aligned.
 const units=n=>Math.round(n*1000)
 const decimal=n=>typeof n==='number'&&Math.abs(n)<=1e6&&units(n)/1000===n
 function parse(x){
   if(typeof x==='number')return x
   if(typeof x!=='string'||x.length>24)return NaN
   const s=x.trim().replace(/^−/,'-')
   return /^[+-]?(?:\d+(\.\d{0,3})?|\.\d{1,3})$/.test(s)?Number(s):NaN
 }
 function grid(a,x){
   return decimal(x)&&x>=a.min&&x<=a.max&&(units(x)-units(a.min))%units(a.step||.001)===0
 }
 function fits(a,x){
   if(!grid(a,x))return false
   if(!a.interval)return Math.abs(units(x)-units(a.target))<=units(a.tolerance??0)
   const [l,h]=a.interval
   return (x>l||x===l&&!a.openLeft)&&(x<h||x===h&&!a.openRight)
 }
 function reference(a){
   const min=units(a.min),step=units(a.step??.001)
   const lo=a.interval?units(a.interval[0])+Number(!!a.openLeft):units(a.target)-units(a.tolerance??0)
   return (min+Math.max(0,Math.ceil((lo-min)/step))*step)/1000
 }
 return {
   id:'scale.place',version:1,summary:'Mark a point or an interval member on a number line.',
   fields:['min','max','tick','step','unit','target','tolerance','interval','openLeft','openRight'],
   authoring:{tags:['math','science','history','timeline','chronology'],usage:'min < max, tick divides span into 1–20 segments. Optional step (default 0.001) divides tick. Numbers within ±1000000, at most 3 decimal places. Optional unit up to 24 characters. Give target with optional nonnegative absolute tolerance OR interval:[low,high] with optional openLeft/openRight booleans, closed by default. Endpoints in range, at least one reachable step. No answer key.'},
   validate(a){
     const {min,max,tick,step=.001}=a,span=units(max)-units(min)
     guard([min,max,tick,step].every(decimal)&&step>0&&tick>0&&whole(span/units(tick),1,20)&&units(tick)%units(step)===0,'use increasing bounds, 1–20 equal ticks and a positive step dividing the tick')
     guard(a.unit===undefined||isText(a.unit)&&a.unit.length<=24,'invalid scale unit')
     const inside=x=>decimal(x)&&x>=min&&x<=max
     if(a.interval!==undefined){
       guard(a.target===undefined&&a.tolerance===undefined&&Array.isArray(a.interval)&&a.interval.length===2&&a.interval.every(inside)&&a.interval[0]<=a.interval[1]&&
        [a.openLeft,a.openRight].every(b=>b===undefined||typeof b==='boolean'),'use one bounded interval with optional open ends')
     }else{
       guard(inside(a.target)&&a.openLeft===undefined&&a.openRight===undefined&&(a.tolerance===undefined||decimal(a.tolerance)&&a.tolerance>=0&&units(a.tolerance)<=span),'invalid scale target or tolerance')
     }
     guard(fits(a,reference(a)),'no reachable mark satisfies these bounds')
   },
   reference,
   grade(a,v){const n=parse(v);return grid(a,n)?fits(a,n):{score:0,feedback:'Use a value on the scale in steps of '+(a.step??.001)+'.'}},
   render(a,box){
     const {min,max,step=.001,tick}=a,unit=esc(a.unit??'')
     const count=(units(max)-units(min))/units(tick)
     const marks=Array.from({length:count+1},(_,i)=>'<i style="left:'+i*100/count+'%"></i>').join('')
     box.innerHTML='<div class="ck-scale"><label>Position '+unit+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label><div class="ticks" aria-hidden="true">'+marks+'</div><div class="row"><span>'+min+'</span><span>'+max+'</span></div><small>Tick spacing '+tick+' · step '+step+'</small><label>Value '+unit+'<input class="answer" autocomplete="off" placeholder="Move the slider or type"></label></div>'
     const [slider,entry]=box.querySelectorAll('input')
     const sync=()=>slider.setAttribute('aria-valuetext',slider.value+' '+(a.unit||''))
     slider.oninput=()=>{entry.value=slider.value;sync()}
     slider.onclick=slider.oninput
     entry.oninput=()=>{if(grid(a,parse(entry.value))){slider.value=String(parse(entry.value));sync()}}
     sync()
     return ()=>{if(!entry.value.trim())throw Error('Select a position or type a value.');return entry.value}
   },
   example:{task:{q:'Estimate √2 to within 0.01 of 1.414 on the scale.',min:0,max:2,tick:.25,step:.01,target:1.414,tolerance:.01,why:'1.41² is just below 2 and 1.42² just above.'},accept:['1.41',1.42],reject:['',1.4,1.414,-1],invalid:{step:.1,tick:.2,tolerance:0}}
 }
}
