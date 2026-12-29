// Pixel art drawn from integer primitives at two native resolutions.
export function paint(canvas){
 const scene=canvas.dataset.art, wide=scene==='header'
 const w=canvas.width=wide?480:120,h=canvas.height=wide?92:76
 const ctx=canvas.getContext('2d')
 let s=333
 const rng=()=> (s=s*16807%2147483647)/2147483647
 function r(x,y,b,d,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(b),Math.ceil(d))
 }
 function oval(x,y,a,b,c){
  for(let i=-b;i<=b;i++){
   const n=Math.round(a*Math.sqrt(1-(i/b)**2))
   r(x-n,y+i,2*n+1,1,c)
  }
 }
 function line(x,y,z,t,c,k=1){
  const n=Math.max(Math.abs(x-z),Math.abs(y-t),1)
  for(let i=0;i<=n;i++)r(x+(z-x)*i/n,y+(t-y)*i/n,k,k,c)
 }
 const star=(x,y,c)=>{r(x,y-2,1,5,c);r(x-1,y,3,1,c)}
 function cloud(x,y,c){
  r(x,y,25,2,c);r(x+4,y-2,17,3,c);r(x+7,y-4,10,3,c);r(x+10,y-5,5,2,c);r(x-6,y+3,12,1,c)
 }
 function pine(x,y,n,c){
  r(x-1,y-n,2,n,c)
  for(let i=1;i<n-2;i++){
   const b=Math.floor(i*.22)+(i%5>2?1:0)
   r(x-b,y-n+i,b*2+1,1,c)
  }
 }
 function ridge(points,fill,edge,trees=false){
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],[x,y]=points[j]
   for(let i=a;i<x;i++){
    const v=b+(y-b)*(i-a)/(x-a)+Math.floor(rng()*2)
    r(i,v,1,h,fill);r(i,v,1,2,edge)
    if(trees&&rng()<.15)pine(i,v+2,5+Math.floor(8*rng()),fill)
   }
  }
 }
 const ink='#29263e',gold='#ffdfa4'
 function castle(x,y){
  r(x-16,y-24,32,24,ink);r(x-15,y-23,30,22,gold)
  for(const [dx,d] of [[0,35],[-14,23],[14,27]]){
   let p=x+dx
   r(p-5,y-d,11,d,ink);r(p-4,y-d,9,d,gold);r(p+2,y-d,3,d,'#c78b65')
   for(let i=0;i<8;i++){r(p-i,y-d-12+i*1.6,2*i+1,2,ink);if(i)r(p-i+1,y-d-12+i*1.6,2*i-1,2,'#c64b40')}
   r(p-1,y-d+3,2,4,ink);r(p-1,y-d+10,2,3,ink)
  }
  r(x-4,y-10,9,10,ink);r(x-2,y-12,5,4,ink)
  r(x,y-56,1,12,ink);r(x+1,y-55,10,4,'#ef5941');r(x+9,y-53,6,3,'#d44b36')
 }
 if(wide){
  for(const [i,c] of ['#bce5df','#c6ebdf','#dbf0da','#ebf2ce','#fff5cc','#fff0bd'].entries())r(0,10*i,w,h,c)
  oval(351,32,21,21,'#fffcdb')
  for(const p of [[5,54],[147,11],[201,29],[246,13],[284,20],[375,12],[416,26],[457,9],[325,40]])cloud(...p,'#fffbe2')
  ridge([[0,82],[101,90],[174,76],[223,48],[242,51],[267,32],[277,36],[289,23],[322,54],[336,47],[355,62],[393,29],[415,41],[445,23],[480,52]],'#8fc6b0','#a5cdaf')
  ridge([[0,94],[158,92],[196,78],[227,56],[243,61],[268,44],[283,58],[296,52],[310,65],[345,70],[377,48],[401,59],[432,36],[480,41]],'#5a9f91','#73b199')
  ridge([[0,66],[51,81],[120,93],[172,91],[222,70],[250,63],[282,75],[317,80],[373,59],[422,48],[480,33]],'#326e60','#41856a',true)
  ridge([[0,79],[55,90],[150,96],[194,90],[229,79],[260,76],[307,83],[348,73],[371,62],[401,57],[437,61],[480,45]],'#8fbd64','#bbd96c')
  for(let i=0;i<33;i++)r(395-i*2.4+Math.sin(i*.27)*16,59+i,4+i*.45,1,'#ffe09a')
  castle(396,59)
  for(let i=0;i<34;i++)pine(432+rng()*54,96,20+Math.floor(rng()*49),'#1d544a')
  for(const [x,d] of [[242,28],[255,17],[276,23],[7,35],[18,20],[301,14]])pine(x,96,d,'#25604e')
  for(let i=0;i<74;i++)r(192+rng()*115,84+rng()*8,2,1,rng()>.5?'#fff3b2':'#e78442')
  for(const [x,y] of [[237,30],[245,26],[329,22],[317,18],[338,19]]){r(x,y,2,1,'#36594e');r(x+2,y+1,1,1,'#36594e');r(x+3,y,2,1,'#36594e')}
 }else if(scene==='vectors'){
  // A basis and its parallelogram, with the resultant in mint.
  r(0,0,w,h,'#243864')
  for(let x=0;x<w;x+=10)r(x,0,1,h,'#324d82')
  for(let y=0;y<h;y+=10)r(0,y,w,1,'#324d82')
  const paper='#7d9dd5',teal='#63edcf',orange='#ffb25e'
  for(let i=0;i<=22;i++)line(30+i,60-i*2,78+i,60-i*2,'#365889')
  r(0,60,w,1,paper);r(30,0,1,h,paper)
  for(let x=0;x<w;x+=10)r(x,59,1,3,paper)
  for(let i=0;i<8;i++)line(52+i*6,16,55+i*6,16,orange)
  for(let i=0;i<11;i++)line(78+i*2,60-i*4,79+i*2,58-i*4,orange)
  for(const [x,y,dx,dy,c] of [[78,60,1,0,orange],[52,16,.5,-1,orange],[100,16,1,-.625,teal]]){
   line(29,59,x-1,y-1,c,3)
   for(let i=0;i<7;i++)line(x-i*dx+i*dy*.5,y-i*dy-i*dx*.5,x-i*dx-i*dy*.5,y-i*dy+i*dx*.5,c,2)
  }
  oval(30,60,3,3,'#fff4cc')
  for(const p of [[14,40],[37,13],[106,46],[85,31]])star(...p,'#fff8dd')
 }else if(scene==='workshop'){
  // Brass drafting instruments on a dark gridded cutting mat.
  r(0,0,w,h,'#155860')
  for(let x=4;x<w;x+=8)r(x,0,1,h,'#226969')
  for(let y=6;y<h;y+=8)r(0,y,w,1,'#226969')
  oval(61,62,43,5,'#103a48')
  const beam=(x,y,a,b,c)=>line(x,y,a,b,c,3)
  // A folding ruler and carpenter's pencil, behind a red tool chest.
  line(32,37,22,16,ink,12);line(33,36,23,17,'#efb052',10)
  for(let i=0;i<5;i++)line(24+2*i,20+4*i,27+2*i,19+4*i,ink)
  line(74,39,90,9,ink,7);line(75,39,91,10,'#f65645',5)
  beam(91,11,93,7,gold)
  r(44,14,32,22,ink);r(47,17,26,20,'#84d8bd');r(51,21,18,16,'#155860')
  r(41,13,37,7,ink);r(43,14,33,4,'#f8c768')
  r(24,30,72,31,ink);r(26,32,68,27,'#af3d42');r(28,46,64,12,'#e25442')
  r(22,29,76,15,ink);r(24,31,72,10,'#fc7750');r(25,31,70,2,'#ffab71')
  for(const x of [34,78]){
   r(x,38,9,11,ink);r(x+2,39,5,8,'#ffdc83');r(x+3,42,3,2,ink)
  }
  r(50,48,20,7,ink);r(52,50,16,3,gold)
  for(const p of [[15,27],[103,35],[81,12],[102,14],[15,53]])star(...p,'#fff2c0')
 }else if(scene==='castle'){
  r(0,0,w,h,'#ffb96e');r(0,30,w,h,'#ffcf80');oval(81,29,21,21,'#fff19f')
  for(const p of [[7,19],[93,15],[38,35]])cloud(...p,'#ffe7a1')
  ridge([[0,39],[26,49],[58,27],[86,46],[120,32]],'#d77653','#ee8853')
  ridge([[0,61],[25,51],[55,45],[86,54],[120,42]],'#963e4b','#b64b48')
  castle(60,59)
  ridge([[0,71],[28,60],[62,56],[105,64],[120,56]],'#633449','#a34a4a')
  for(let i=0;i<18;i++)r(58+Math.sin(i*.32)*6,58+i,3+i*.43,1,'#f7b15c')
  for(const x of [2,9,19,26,93,103,109,116])pine(x,79,12+Math.floor(rng()*26),ink)
 }else if(scene==='chip'){
  r(0,0,w,h,'#294675')
  for(let i=0;i<16;i++){
   const y=Math.floor(rng()*75),x=i%2?0:120,end=i%2?29:91
   line(x,y,end,y,'#41649b');line(end,y,60,38,'#41649b');r(end-1,y-1,3,3,'#80bbca')
  }
  oval(62,66,36,5,'#1a2b51')
  r(34,10,52,46,ink);r(35,8,50,45,ink);r(36,10,47,43,'#ddd3ae')
  r(38,10,44,2,'#fff5d0');r(77,12,6,39,'#b0a18d')
  r(40,14,35,29,ink);r(42,16,31,24,'#184548')
  line(46,21,51,26,'#80ffb0',2);line(51,27,46,32,'#80ffb0',2);r(57,32,9,2,'#80ffb0')
  r(43,47,5,2,'#699487');r(62,46,12,2,ink)
  for(let i=0;i<12;i++)r(31-i/2,54+i,56+i,1,i>8?ink:'#d9c7ae')
  for(let j=0;j<3;j++)for(let i=0;i<10;i++)r(33+i*5-j,55+j*3,4,2,'#5b5567')
  for(const p of [[19,29],[99,39],[93,11],[26,54]])star(...p,'#98ffcc')
 }else if(scene==='bowl'){
  r(0,0,w,h,'#add480')
  for(let i=0;i<45;i++)oval(Math.round(rng()*120),Math.round(rng()*76),2,1,'#92c36a')
  oval(60,65,41,6,'#749d51')
  for(let i=0;i<28;i++){
   const b=Math.round(37*Math.sqrt(1-(i/29)**2))
   r(60-b,37+i,2*b,1,ink);r(62-b,37+i,2*b-4,1,i<9?'#e17c3d':'#ffac52')
   r(64-b,37+i,4,1,'#ffe091')
  }
  r(48,64,24,3,ink);oval(60,36,37,15,ink);oval(60,36,35,13,'#fff5d1')
  for(let i=0;i<12;i++){let x=33+i*4,y=24+Math.round(rng()*11);oval(x,y,7,7,'#204634');oval(x,y-1,6,5,i%2?'#439841':'#74bb39');r(x-4,y-4,4,2,'#b7e44e')}
  for(const [x,y] of [[38,31],[46,38],[63,33],[80,37]]){oval(x,y,6,6,'#8a3734');oval(x,y-1,5,5,'#ed5430');r(x-2,y-4,3,2,'#ffb44b')}
  for(const [x,y] of [[44,22],[53,31],[69,23],[58,17],[72,34]]){r(x,y,12,11,'#95522d');r(x+1,y+1,10,8,'#efac4d');r(x+1,y+1,9,5,'#ffe699');r(x+4,y+2,3,1,'#c07d3a')}
  for(let i=0;i<2;i++){line(78+i*3,28,100+i*7,5+i*3,ink,3);line(78+i*3,28,100+i*7,5+i*3,'#a45e36',2)}
  for(const p of [[21,20],[100,51],[36,12]])star(...p,'#ffffbd')
 }else{
  r(0,0,w,h,'#8974cb')
  for(let i=0;i<12;i++){line(0,12*i-60,120,12*i,'#9d8ad7');line(0,12*i,120,12*i-60,'#9d8ad7')}
  const nodes=[[60,12],[28,30],[92,30],[60,48],[28,48],[92,48],[60,65],[60,30]]
  for(const [a,b] of [[0,1],[0,2],[1,3],[2,3],[1,4],[2,5],[4,6],[5,6],[6,3],[0,7],[7,4],[7,5]]){
   line(...nodes[a],...nodes[b],ink,3);line(...nodes[a],...nodes[b],'#fff4c7')
  }
  nodes.forEach(([x,y],i)=>{oval(x,y,6,6,ink);oval(x,y-1,5,4,i%2?'#72e3c8':'#ffd85d');r(x-2,y-3,3,2,'#fffae2')})
  for(const p of [[12,31],[36,11],[104,58],[83,63],[80,17]])star(...p,'#fff2c0')
 }
}

