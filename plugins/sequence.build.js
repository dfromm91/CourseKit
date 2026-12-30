export default function buildSequence({esc,checkParts,validSelection}){
 return {
  id:'sequence.build',version:1,summary:'Build an ordered answer from tiles and distractors.',
  fields:['tiles','answers'],
  authoring:{tags:['language','grammar','syntax','sentences','ordering','commands','formula','decoys'],
   usage:'tiles: 2–16 [id,label] pairs in bank order, up to 100 characters each. Unique IDs match ^[a-z][a-z0-9-]{0,31}$. answers: 1–8 accepted sequences of 1 or more tile IDs. Each ID usable once. Identical labels interchangeable. Include decoys in the bank.'},
  validate:a=>checkParts(a.tiles,a.answers,true),
  reference:a=>a.answers[0],
  grade(a,v){
   if(!validSelection(a.tiles,v))return false
   const labels=new Map(a.tiles)
   let prefix=-1,best
   for(const key of a.answers){
    let n=0
    while(n<key.length&&n<v.length&&labels.get(key[n])===labels.get(v[n]))n++
    if(n===key.length&&n===v.length)return true
    if(n>prefix){prefix=n;best=key}
   }
   return {score:0,feedback:prefix===v.length?'The sequence needs another tile.':
    prefix===best.length?'Check the extra tiles after position '+prefix+'.':'Check the tile in position '+(prefix+1)+'.'}
  },
  render(a,box,format,{initial=[],onChange}={}){
   const labels=new Map(a.tiles),ids=initial.slice()
   box.innerHTML=`<div class="ck-tiles">
    <div class="tile-bank" role="group" aria-label="Available tiles">${a.tiles.map(([id,label])=>`<button type="button" data-tile="${esc(id)}">${esc(label)}</button>`).join('')}</div>
    <div class="row"><strong>Your sequence</strong><button type="button" data-clear>Reset</button></div>
    <div class="tile-preview" dir="auto"></div><ol aria-label="Your sequence"></ol><small role="status"></small></div>`
   const bank=[...box.querySelectorAll('[data-tile]')],list=box.querySelector('ol'),reset=box.querySelector('[data-clear]')
   function draw(message){
    for(const button of bank)button.disabled=ids.includes(button.dataset.tile)
    reset.disabled=!ids.length
    const line=ids.map(id=>labels.get(id)).join(' ').replace(/ +([,.;!?:])/g,'$1')
    box.querySelector('.tile-preview').textContent=line
    list.innerHTML=ids.map((id,i)=>`<li><span>${i+1}. ${esc(labels.get(id))}</span><div>
      <button type="button" aria-label="Move tile ${i+1} up" data-move="-1" ${i?'':'disabled'}>↑</button>
      <button type="button" aria-label="Move tile ${i+1} down" data-move="1" ${i+1<ids.length?'':'disabled'}>↓</button>
      <button type="button" aria-label="Remove tile ${i+1}" data-move="0">×</button></div></li>`).join('')
    box.querySelector('small').textContent=message||'Choose a tile to add it. Leave out any decoys.'
    for(const [i,row] of [...list.children].entries()){
     for(const button of row.querySelectorAll('button'))button.onclick=()=>{
      const delta=Number(button.dataset.move),id=ids.splice(i,1)[0]
      if(delta)ids.splice(i+delta,0,id)
      draw(delta?'Moved to position '+(i+delta+1)+'.':'Removed '+labels.get(id)+'.')
      if(!delta)bank.find(b=>b.dataset.tile===id).focus()
      else{
       const target=list.children[i+delta]
       const next=target.querySelector('[data-move="'+delta+'"]')
       const focus=next.disabled?target.querySelector('button:enabled'):next
       focus.focus()
      }
     }
    }
    if(message){
     if(onChange)onChange(ids.slice())
     else box.dispatchEvent?.(new Event('input',{bubbles:true}))
    }
   }
   for(const [i,b] of bank.entries())b.onclick=()=>{
    ids.push(b.dataset.tile)
    draw('Added '+b.textContent+' at position '+ids.length+'.')
    const next=bank.slice(i+1).find(x=>!x.disabled)||bank.find(x=>!x.disabled)||reset
    next.focus()
   }
   reset.onclick=()=>{ids.length=0;draw('Sequence cleared.');bank[0].focus()}
   draw()
   return ()=>ids.slice()
  },
  example:{
   task:{q:'Build the command that lists the files in notes, including hidden files. This is a syntax exercise.',tiles:[['dir','notes'],['all','-a'],['show','ls'],['size','-l']],answers:[['show','all','dir']],why:'ls lists directory contents. The -a option includes hidden files and notes is the directory.'},
   accept:[['show','all','dir']],reject:[null,[],['dir'],['show','dir','all'],['show','all','dir','size'],['show','show','dir']],invalid:{answers:[['dir','dir']]}
  }
 }
}
