export const W = 1200, H = 840;
export const themes = [
  {id:"night", name:"자정 천구도", base:"#10182a", halo:"#263d58", metal:"#d7bd8f", ink:"#f2e6ce", card:"#182438"},
  {id:"paper", name:"달빛 서간", base:"#cfc2ae", halo:"#f3ecd9", metal:"#816c54", ink:"#423c38", card:"#ede5d4"},
  {id:"onyx", name:"흑요석", base:"#101419", halo:"#2c343c", metal:"#bac8ce", ink:"#e5e9e9", card:"#1c2229"}
];
const TAU = Math.PI * 2;
function series(n, seed) {
  const rand = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  return Array.from({length:n}, () => [rand(),rand(),rand(),rand(),rand()]);
}
const dust = series(740, 751), lights = series(96, 315);
function path(ctx, coords, closed=false) {
  ctx.beginPath(); ctx.moveTo(...coords[0]);
  for (const p of coords.slice(1)) ctx.lineTo(...p);
  if (closed) ctx.closePath();
  ctx.stroke();
}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
function dot(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function star(c,x,y,r,points=4) {
  c.beginPath();
  for(let i=0;i<points*2;i++){
    const a=i*Math.PI/points-Math.PI/2;
    const d=i%2?r*.21:(points===8&&i%4?r*.62:r);
    const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.fill();
}
function dial(c,x,y,r,ticks) {
  c.save();c.translate(x,y);circle(c,0,0,r);circle(c,0,0,r+7);
  for(let i=0;i<ticks;i++){c.rotate(TAU/ticks);path(c,[[0,-r],[0,-r+(i%5===0?11:4)]]);}
  c.restore();
}
function outerFrame(c,t){
  c.save();c.strokeStyle=t.metal;c.fillStyle=t.metal;c.lineWidth=1.15;c.globalAlpha=.68;
  c.strokeRect(24,24,W-48,H-48);c.globalAlpha=.44;c.strokeRect(31,31,W-62,H-62);
  for(const [x,y,sx,sy] of [[26,26,1,1],[W-26,26,-1,1],[26,H-26,1,-1],[W-26,H-26,-1,-1]]){
    c.save();c.translate(x,y);c.scale(sx,sy);c.globalAlpha=.92;
    path(c,[[0,77],[11,66],[11,26],[26,11],[66,11],[77,0]]);
    path(c,[[0,45],[45,0]]);star(c,18,18,8,8);c.restore();
  }
  c.restore();
}
function background(c,t){
  const g=c.createRadialGradient(565,320,10,600,420,690);
  g.addColorStop(0,t.halo);g.addColorStop(1,t.base);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle=t.metal;c.fillStyle=t.metal;c.lineWidth=1;
  for(const [x,y,z,v] of dust){c.globalAlpha=.12+v*.58;dot(c,x*W,y*H,.38+z*1.05);}
  c.globalAlpha=.25;
  if(t.id==="night"){
    dial(c,600,410,359,180);circle(c,600,410,307);circle(c,600,410,437);
    for(const a of [-.42,.42]){c.beginPath();c.ellipse(600,410,655,205,a,0,TAU);c.stroke();}
    for(const coords of [[[32,285],[85,241],[120,271],[114,339],[62,362]],[[1050,138],[1108,108],[1140,165],[1118,217]],[[67,650],[110,701],[166,684]],[[1020,688],[1092,657],[1136,677],[1163,623]]]){
      path(c,coords);for(const [x,y] of coords)dot(c,x,y,2.7);
    }
  }else if(t.id==="paper"){
    for(let i=0;i<7;i++)c.strokeRect(34+i*2,38+i,W-68-i*4,H-76-i*2);
    const spine=c.createLinearGradient(563,0,637,0);
    spine.addColorStop(0,"#63573b00");spine.addColorStop(.48,"#63573b77");spine.addColorStop(.51,"#fff6db");spine.addColorStop(1,"#63573b00");
    c.globalAlpha=.6;c.fillStyle=spine;c.fillRect(563,40,74,760);c.fillStyle=t.metal;
    for(const x of [91,1109]){c.beginPath();c.moveTo(x,115);c.bezierCurveTo(x-32,266,x+32,534,x,722);c.stroke();for(let k=0;k<13;k++){c.save();c.translate(x+Math.sin(k*.52)*7,160+k*40);c.rotate(k%2?.82:-.82);c.beginPath();c.ellipse(0,-6,3,11,0,0,TAU);c.stroke();c.restore();}}
  }else{
    for(let i=0;i<5;i++){const q=46+i*7;path(c,[[q,166-i*12],[q,100],[100,q],[W-100,q],[W-q,100],[W-q,H-100],[W-100,H-q],[100,H-q],[q,H-100],[q,166-i*12]]);}
    for(const y of [0,H])for(let k=-4;k<=4;k++)path(c,[[600,y],[600+k*145,H/2]]);
    for(const x of [65,W-65])path(c,[[x,H/2-110],[x+25,H/2],[x,H/2+110],[x-25,H/2]],true);
  }
  c.globalAlpha=1;outerFrame(c,t);
}
function ornament(c,t){
  c.save();c.strokeStyle=t.metal;c.fillStyle=t.metal;c.lineWidth=1.3;
  const mid=413;
  c.globalAlpha=.68;path(c,[[600,125],[600,mid-46]]);path(c,[[600,mid+46],[600,680]]);
  for(const y of [145,181,641,678]){star(c,600,y,4); }
  c.globalAlpha=.86;circle(c,600,mid,31);dial(c,600,mid,37,32);star(c,600,mid,28,8);
  for(const y of [73,767]){
    c.globalAlpha=.6;path(c,[[447,y],[556,y]]);path(c,[[644,y],[753,y]]);
    for(const x of [447,556,644,753])dot(c,x,y,2);
    c.globalAlpha=.92;star(c,600,y,13,8);
    for(const [x,dir] of [[576,-1],[624,1]]){c.save();c.translate(x,y);c.scale(dir,1);c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(-10,-6,-10,6,0,7);c.bezierCurveTo(-5,2,-5,-2,0,-7);c.fill();c.restore();}
  }
  c.restore();
}
function clippedFrame(c,x,y,w,h,cut) {
  path(c,[[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],[x+cut,y+h],[x,y+h-cut],[x,y+cut]],true);
}
function fitText(c,text,x,y,maxWidth,size,minSize,tracking){
  c.textAlign="center";c.textBaseline="middle";
  if("letterSpacing" in c)c.letterSpacing=tracking+"px";
  do{c.font=size+'px Batang, "바탕", AppleMyungjo, "Noto Serif CJK KR", serif';if(c.measureText(text).width<=maxWidth)break;size--;}while(size>=minSize);
  c.fillText(text,x,y,maxWidth);
}
function panel(c,t,img,index,person,hasCaptions){
  const w=384,h=w*img.naturalHeight/img.naturalWidth;
  const cx=index===0?360:840, x=cx-w/2, y=hasCaptions?105:Math.round((H-h)/2);
  c.save();c.shadowColor="#03070e88";c.shadowBlur=18;c.shadowOffsetY=7;
  c.fillStyle=index===0?"#eee":"#050507";c.fillRect(x,y,w,h);c.restore();
  c.drawImage(img,x,y,w,h);
  c.strokeStyle=t.metal;c.fillStyle=t.metal;c.lineWidth=1.1;c.strokeRect(x-3,y-3,w+6,h+6);
  clippedFrame(c,x-10,y-10,w+20,h+20,6);
  for(const xx of [x-10,x+w+10])for(const yy of [y-10,y+h+10])star(c,xx,yy,5);
  c.fillStyle=t.ink;
  const name=person.name.trim(),quote=person.quote.trim();
  if(name)fitText(c,name,cx,quote?689:702,395,35,18,6);
  if(quote)fitText(c,quote,cx,name?728:703,412,22,13,0.5);
}
export function makeBase(images,state,width=W){
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=width*H/W;
  const c=canvas.getContext("2d");c.scale(width/W,width/W);c.imageSmoothingQuality="high";
  const theme=themes.find(t=>t.id===state.theme);
  background(c,theme);ornament(c,theme);
  const captions=state.people.some(p=>p.name.trim()||p.quote.trim());
  images.forEach((img,i)=>panel(c,theme,img,i,state.people[i],captions));return canvas;
}
export function frame(canvas,base,state,phase){
  const c=canvas.getContext("2d");c.drawImage(base,0,0,canvas.width,canvas.height);
  if(state.effect==="none"||state.density===0)return;
  c.save();c.scale(canvas.width/W,canvas.height/H);
  const count=Math.round(state.density*lights.length/100),paper=state.theme==="paper";
  for(let i=0;i<count;i++){
    const [x0,y0,r,k,v]=lights[i],wave=(phase*(k>.74?2:1)+y0)%1;
    const fall=state.effect==="fall",x=x0*W+(fall?Math.sin(TAU*wave)*13:0),y=fall?wave*(H+36)-18:y0*H;
    const twinkle=(1-Math.cos(TAU*(phase*(v>.5?2:1)+k)))/2;
    const face=(x>240&&x<474||x>704&&x<925)&&y>149&&y<370;
    c.globalAlpha=(.12+twinkle*.86)*(face?.24:1);
    c.fillStyle=paper?"#95703e":(v>.48?"#fde0a6":"#ebf3ff");
    if(r>.7){c.shadowColor=c.fillStyle;c.shadowBlur=5;star(c,x,y,2.4+r*4.6);c.shadowBlur=0;}
    else dot(c,x,y,.85+1.15*r);
  }
  c.restore();
}
export function thumbnail(canvas,theme){
  canvas.width=176;canvas.height=124;const c=canvas.getContext("2d");c.save();c.scale(176/W,124/H);background(c,theme);c.restore();
  c.strokeStyle=theme.metal;c.fillStyle=theme.metal;c.lineWidth=1;
  if(theme.id==="night"){dial(c,88,62,27,35);star(c,88,62,25,8);}
  if(theme.id==="paper"){for(let j=0;j<2;j++){c.save();c.translate(88,62);c.scale(j?-1:1,1);path(c,[[0,18],[0,-17],[21,-23],[35,-19],[35,14],[18,13]],true);for(let y=-10;y<10;y+=6)path(c,[[7,y],[28,y-4]]);c.restore();}}
  if(theme.id==="onyx"){for(const s of [14,23,31])path(c,[[88,62-s],[88+s*.8,62],[88,62+s],[88-s*.8,62]],true);star(c,88,62,11);}
}
