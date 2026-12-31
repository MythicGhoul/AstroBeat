/* AstroBeat browser-only interactive previews. No dependency on Unity, WebGL, CDNs or external services. */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
const q=(s,root=document)=>root.querySelector(s), qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const button=(text,label,fn)=>{const n=el("button","",text);n.type="button";if(label)n.setAttribute("aria-label",label);n.addEventListener("click",fn);return n;};
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const angle=Math.PI/180;
const canvasSize=(canvas,ctx)=>{const rect=canvas.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1);const w=Math.max(1,rect.width),h=Math.max(1,rect.height);const W=Math.round(w*dpr),H=Math.round(h*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}ctx.setTransform(dpr,0,0,dpr,0,0);return [w,h];};
function polygon(ctx,points,fill,stroke,width=1){if(!points.length)return;ctx.beginPath();points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}}
function circle(ctx,x,y,r,color,width=1,fill=null){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}}
function line(ctx,a,b,colour,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();}
function rgb(hex,mult=1){let n=Number.parseInt(hex.replace("#",""),16);return "rgb("+[n>>16&255,n>>8&255,n&255].map(c=>Math.floor(clamp(c*mult,0,255))).join(",")+")";}
const data=window.AstroBeatFoundryData, ship=q("#ship-canvas");
if(data&&ship){
const ctx=ship.getContext("2d");
if(ctx){
 const state={hull:0,engine:0,tab:"hull",channel:"primary",paint:{primary:1,secondary:18,trim:14,core:15,engine:21},module:0,yaw:.43,pitch:1.05};
 const moduleList=[
 {name:"Barrier Coil",up:"Shield capacity",bonus:"+12%",down:"Speed",penalty:"−3%",kind:"shield"},
 {name:"Vector Thrusters",up:"Speed",bonus:"+8%",down:"Hull",penalty:"−4%",kind:"engine"},
 {name:"Alloy Plating",up:"Hull",bonus:"+10%",down:"Speed",penalty:"−4%",kind:"hull"},
 {name:"Overdrive Coil",up:"Overdrive",bonus:"+12%",down:"Fire rate",penalty:"−5%",kind:"reactor"}
 ];
 const color=kind=>data.palette[state.paint[kind]??state.paint.primary].hex;
 let operations=[], faces=[], shipVisible=true, dragging=false, lastX=0,lastY=0, dirty=true;
 function buildMesh(){
  operations=[...data.presets[state.hull].shapes.map(s=>({...s,group:"hull"})),...data.fixed.map(s=>({...s,group:"fixed"})),...data.engines[state.engine].shapes.map(s=>({...s,group:"engines"}))];
  faces=[];const add=(v,shape,shade,rim=false,kind=shape.face)=>faces.push({v,shade,rim,kind,group:shape.group,glow:shape.em||0,trim:shape.rim});
  const V=(p,y)=>[p[0],y,p[1]];
  function prism(sh,p,y,h,skipEdges=false){
    const t=y+h, top=p.map(a=>V(a,t)),bot=p.map(a=>V(a,y));
    add(bot,sh,.43);add(top,sh,1.05,!skipEdges);
    p.forEach((_,i)=>{const j=(i+1)%p.length;add([bot[i],bot[j],top[j],top[i]],sh,.48+.25*(i%3)/2,false);});
  }
  for(const sh of operations){
   if(sh.kind==="prism")prism(sh,sh.p,sh.y,sh.h);
   if(sh.kind==="ring"){for(let i=0;i<sh.segments;i++){
    const a=(sh.start+sh.sweep*i/sh.segments)*angle,b=(sh.start+sh.sweep*(i+1)/sh.segments)*angle;
    const point=(a,r)=>[sh.x+Math.cos(a)*sh.rx*r,sh.z+Math.sin(a)*sh.rz*r];
    prism(sh,[point(a,1),point(b,1),point(b,sh.inner),point(a,sh.inner)],sh.y,sh.h,true);
    const t=sh.y+sh.h+.002;add([V(point(a,1),t),V(point(b,1),t)],sh,1,true,sh.rim);add([V(point(a,sh.inner),t),V(point(b,sh.inner),t)],sh,1,true,sh.rim);
   }}
   if(sh.kind==="gem"){const waist=sh.y+(sh.apex-sh.y)*.26;for(let i=0;i<sh.sides;i++){
    const a=i*Math.PI*2/sh.sides,b=(i+1)*Math.PI*2/sh.sides;const pa=[sh.x+Math.cos(a)*sh.rx,waist,sh.z+Math.sin(a)*sh.rz],pb=[sh.x+Math.cos(b)*sh.rx,waist,sh.z+Math.sin(b)*sh.rz];
    add([pa,pb,[sh.x,sh.apex,sh.z]],sh,i%2? .77:1.2,true);add([pb,pa,[sh.x,sh.y,sh.z]],sh,.48);
   }}
   if(sh.kind==="tube"){for(let i=0;i<sh.sides;i++){const a=i*Math.PI*2/sh.sides,b=(i+1)*Math.PI*2/sh.sides;const pt=(a,r,z)=>[sh.x+Math.cos(a)*r,sh.y+Math.sin(a)*r,z];add([pt(a,sh.rf,sh.zf),pt(b,sh.rf,sh.zf),pt(b,sh.rr,sh.zr),pt(a,sh.rr,sh.zr)],sh,i%2?.55:1.05,true);add([pt(a,sh.rr,sh.zr),pt(b,sh.rr,sh.zr),[sh.x,sh.y,sh.zr-.005]],sh,1.22,true,sh.glow);}}
  }
  dirty=true;
 }
 function renderShip(){
   if(!dirty&&!dragging)return;dirty=false;
   const [w,h]=canvasSize(ship,ctx);ctx.clearRect(0,0,w,h);
   const cx=w*.5, cy=h*.49, scale=Math.min(w*.315,h*.327);
   const sy=Math.sin(state.yaw),cyaw=Math.cos(state.yaw),sp=Math.sin(state.pitch),cp=Math.cos(state.pitch);
   function project(v){const [x,y,z]=v,xx=x*cyaw+z*sy,zz=z*cyaw-x*sy;return [cx+xx*scale,cy-(y*cp+zz*sp)*scale,y*sp-zz*cp];}
   // Subtle drafting rings on the floor, with enough contrast to keep the actual mesh dominant.
   ctx.save();ctx.translate(cx,cy+scale*.27);ctx.strokeStyle="#79c9ff26";ctx.lineWidth=1;
   for(let i=1;i<=3;i++){ctx.beginPath();ctx.ellipse(0,0,scale*(.76+i*.23),scale*(.33+i*.09),0,0,Math.PI*2);ctx.stroke();}
   ctx.restore();
   const engine=data.engines[state.engine];
   for (const side of [-1,1]){
     const p=project([side*engine.portX,.065,engine.portZ]), end=project([side*engine.portX,.065,engine.portZ-.75]);
     const g=ctx.createLinearGradient(p[0],p[1],end[0],end[1]);g.addColorStop(0,color("engine"));g.addColorStop(1,"transparent");
     ctx.save();ctx.globalAlpha=state.tab==="engines"?1:.8;ctx.lineCap="round";ctx.shadowColor=color("engine");ctx.shadowBlur=14;line(ctx,[p[0],p[1]],[end[0],end[1]],g,Math.max(3,scale*engine.portWidth*.62));ctx.restore();
   }
   if(state.tab==="modules"&&state.module===0){
     ctx.save();ctx.shadowColor="#35eeff";ctx.shadowBlur=20;ctx.strokeStyle="#4beaff88";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy,scale*1.35,scale*1.03,0,0,Math.PI*2);ctx.stroke();ctx.restore();
   }
   const drawn=faces.map(f=>{const p=f.v.map(project);return {...f,p,depth:p.reduce((sum,x)=>sum+x[2],0)/p.length};}).sort((a,b)=>a.depth-b.depth);
   for(const f of drawn){
    const p=f.p.map(x=>[x[0],x[1]]);
    const active=state.tab==="engines"&&f.group==="engines";
    const col=color(f.kind), rim=color(f.trim);
    if(p.length===2){line(ctx,p[0],p[1],rim,active?2:1.15);continue;}
    ctx.save();
    if(active||f.glow){ctx.shadowBlur=active?9:6;ctx.shadowColor=f.glow?col:rim;}
    polygon(ctx,p,rgb(col,f.shade),f.rim?rim:"#04040b40",f.rim?(active?1.9:1.2):.35);
    ctx.restore();
   }
   if(state.tab==="modules"){
    const module=moduleList[state.module], label=module.name.toUpperCase();
    ctx.font="700 11px system-ui";ctx.textAlign="center";ctx.fillStyle="#9ceeff";ctx.fillText(label,cx,h-18);
   }
 }
 const content=q("#ship-control-content"), label=q("#ship-design-name");
 function refreshLabel(){label.textContent=data.presets[state.hull].name+" · "+data.engines[state.engine].name;}
 function createSelect(id,options,index,onChange){const select=el("select");select.id=id;options.forEach((o,i)=>{const opt=el("option","",o.name);opt.value=i;select.append(opt);});select.value=String(index);select.addEventListener("change",()=>onChange(Number(select.value)));return select;}
 function makeSelectPanel(text,kind,options,description){
   const id=kind+"-select", lab=el("label","control-label",text);lab.htmlFor=id;
   const step=el("div","stepper");const change=i=>{state[kind]=(i+options.length)%options.length;buildMesh();refreshLabel();showShipControls();renderShip();};
   step.append(button("‹","Previous "+text,()=>change(state[kind]-1)),createSelect(id,options,state[kind],change),button("›","Next "+text,()=>change(state[kind]+1)));
   content.append(lab,step,el("p","small-text",description));
 }
 function showShipControls(){
  content.replaceChildren();
  if(state.tab==="hull"){
    const preset=data.presets[state.hull];
    makeSelectPanel("Hull preset","hull",data.presets,preset.parts.join(" · "));
    content.append(el("p","","Each preset combines actual chassis, nose and wing geometry from the Foundry."));
  } else if(state.tab==="engines") {
    makeSelectPanel("Engine design","engine",data.engines,"Swaps the engine model, nozzle placement and exhaust width on the assembled preview.");
    content.append(el("p","","Rotate to see the engine shape and glowing exhaust in detail."));
  } else if(state.tab==="paint") {
    const labels=[["primary","Primary"],["secondary","Secondary"],["trim","Trim"],["core","Core"],["engine","Engine"]];
    const channel=el("div","paint-channel");
    for(const [id,name] of labels){const b=button(name,"Paint "+name,()=>{state.channel=id;showShipControls();});b.setAttribute("aria-pressed",String(state.channel===id));channel.append(b);}
    const grid=el("div","palette-grid");
    data.palette.forEach((paint,i)=>{const b=button("",paint.name,()=>{state.paint[state.channel]=i;dirty=true;showShipControls();renderShip();});b.title=paint.name;b.style.setProperty("--swatch",paint.hex);b.setAttribute("aria-pressed",String(state.paint[state.channel]===i));grid.append(b);});
    content.append(el("label","control-label","Select paint channel"),channel,grid,el("p","small-text",data.palette[state.paint[state.channel]].name+" selected · actual in-game palette"));
  } else {
    const mod=moduleList[state.module];
    const lab=el("label","control-label","Module");lab.htmlFor="module-select";
    const select=createSelect("module-select",moduleList,state.module,i=>{state.module=i;dirty=true;showShipControls();renderShip();});
    const stats=el("div","stat-list");
    [[mod.up,mod.bonus,"positive"],[mod.down,mod.penalty,"negative"]].forEach(([name,val,cls])=>{const row=el("div","stat-row");row.append(el("span","",name),el("strong",cls,val));stats.append(row);});
    content.append(lab,select,stats,el("p","small-text","Catalog modifiers before in-game balancing, caps and stacking rules."));
  }
 }
 qa("[data-ship-tab]").forEach(b=>b.addEventListener("click",()=>{
  state.tab=b.dataset.shipTab;qa("[data-ship-tab]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  if(state.tab==="engines"){state.yaw=Math.PI*.84;state.pitch=.73;}
  else if(state.tab==="hull"){state.yaw=.43;state.pitch=1.05;}
  else if(state.tab==="paint"){state.yaw=.13;state.pitch=1.23;}
  else {state.yaw=.43;state.pitch=1.05;}
  showShipControls();dirty=true;renderShip();
 }));
 const rotate=amount=>{state.yaw+=amount;dirty=true;renderShip();};
 q("#ship-left").addEventListener("click",()=>rotate(-.36));q("#ship-right").addEventListener("click",()=>rotate(.36));
 q("#ship-reset").addEventListener("click",()=>{state.yaw=.43;state.pitch=1.05;dirty=true;renderShip();});
 ship.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;ship.setPointerCapture(e.pointerId);});
 ship.addEventListener("pointermove",e=>{if(!dragging)return;state.yaw+=(e.clientX-lastX)*.009;state.pitch=clamp(state.pitch+(e.clientY-lastY)*.006,.35,1.55);lastX=e.clientX;lastY=e.clientY;dirty=true;renderShip();});
 function stop(){dragging=false;}ship.addEventListener("pointerup",stop);ship.addEventListener("pointercancel",stop);ship.addEventListener("lostpointercapture",stop);
 ship.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();if(e.key==="ArrowLeft")state.yaw-=.19;if(e.key==="ArrowRight")state.yaw+=.19;if(e.key==="ArrowUp")state.pitch=clamp(state.pitch+.12,.35,1.55);if(e.key==="ArrowDown")state.pitch=clamp(state.pitch-.12,.35,1.55);dirty=true;renderShip();});
 if("ResizeObserver" in window)new ResizeObserver(()=>{dirty=true;renderShip();}).observe(ship);
 buildMesh();showShipControls();refreshLabel();renderShip();
}}
const attack=q("#attack-canvas");
if(attack){
const ctx=attack.getContext("2d");
if(ctx){
 const titles={phases:["Multi-phase Titan","Break through defensive phases. Watch the boss become increasingly damaged as its attack patterns change."],mines:["Minefield","Warning circles identify the detonation radius. Mines persist until their fuse ends, so keep moving and find an opening."],anomalies:["Gravity well","A gravitational anomaly pulls surrounding objects toward its centre, changing how you move through the battlefield."]};
 let mode="phases",phase=1,elapsed=0,start=0,running=false,raf=0,visible=true;
 const mines=[[-.72,-.35],[-.23,.44],[.43,-.51],[.72,.35],[.18,.02]];
 const setState=t=>{const x=q("#attack-state");if(x.textContent!==t)x.textContent=t;};
 function regular(x,y,r,sides,rot=0){return Array.from({length:sides},(_,i)=>[x+Math.cos(rot+i*2*Math.PI/sides)*r,y+Math.sin(rot+i*2*Math.PI/sides)*r]);}
 function glowCircle(x,y,r,color,width=1,fill){ctx.save();ctx.shadowBlur=14;ctx.shadowColor=color;circle(ctx,x,y,r,color,width,fill);ctx.restore();}
 function labelText(text,x,y,color="#d6e1f7",size=11){ctx.font="700 "+size+"px system-ui";ctx.fillStyle=color;ctx.textAlign="center";ctx.fillText(text,x,y);}
 function draw(t=0){
  const [w,h]=canvasSize(attack,ctx);ctx.clearRect(0,0,w,h);
  const cx=w*.5,cy=h*.50,s=Math.min(w/2.35,h/1.7),rad=s*.45;
  ctx.strokeStyle="#7e8fe319";ctx.lineWidth=1;for(let i=1;i<4;i++)circle(ctx,cx,cy,rad*i*.65,"#7e8fe319");
  if(mode==="phases"){
    const p=phase;
    const col=p===1?"#64e8ff":p===2?"#ef69e4":"#ff8c5b",rot=t*.15;
    ctx.save();ctx.shadowColor=col;ctx.shadowBlur=16;
    polygon(ctx,regular(cx,cy,rad*.84,6,rot),"#252239",col,2.3);
    polygon(ctx,regular(cx,cy,rad*.57,6,-rot),"#121124",col,2);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+rot;const ox=cx+Math.cos(a)*rad*.84,oy=cy+Math.sin(a)*rad*.84;polygon(ctx,regular(ox,oy,rad*.19,4,a),"#1c1d34",col,1.4);}
    if(p===1){circle(ctx,cx,cy,rad*1.15,col,2,"#57e6ff12");circle(ctx,cx,cy,rad*1.07,"#71edff55",1);}
    if(p>=2){for(let i=0;i<(p===2?3:6);i++){const a=i*Math.PI/3+rot;line(ctx,[cx+Math.cos(a)*rad*.19,cy+Math.sin(a)*rad*.19],[cx+Math.cos(a+.21)*rad*.49,cy+Math.sin(a+.21)*rad*.49],"#ff926e",2);line(ctx,[cx+Math.cos(a+.21)*rad*.49,cy+Math.sin(a+.21)*rad*.49],[cx+Math.cos(a)*rad*.80,cy+Math.sin(a)*rad*.80],"#ff926e",1.6);}}
    glowCircle(cx,cy,rad*(p===3?.27:.17),col,2,p===3?"#ffad5077":"#74bdff66");ctx.restore();
    const pulse=t%2.0;
    if(running){for(let i=0;i<(p===1?5:p===2?8:12);i++){const a=(i/(p===1?5:p===2?8:12))*Math.PI*2+rot,r=rad*.8+pulse*rad*.72;glowCircle(cx+Math.cos(a)*r,cy+Math.sin(a)*r,2.4,col,1,col);}}
    labelText("PHASE "+p+" / 3",cx,24,col,13);setState(p===1?"Shielded":p===2?"Damaged":"Core exposed");
  } else if(mode==="mines"){
    const fuse=Math.min(t,3),det=t>=3,colour=det?"#ffb85c":"#ff5b91";
    mines.forEach(([mx,my],i)=>{const x=cx+mx*s,y=cy+my*s,r=s*.22;
      if(det){const k=clamp((t-3)/.8,0,1);if(k<1){glowCircle(x,y,r*(.5+k*.8),colour,3,"#ffb85c20");}}
      else {circle(ctx,x,y,r,colour,1.7,"#ff397620");ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+(fuse/3)*Math.PI*2);ctx.strokeStyle="#ffe289";ctx.lineWidth=3;ctx.stroke();polygon(ctx,regular(x,y,r*.20,6,t*.8),"#ffc28d",colour,2);labelText((3-fuse).toFixed(1)+"s",x,y-r-8,"#ffa9c5",10);}
    });
    const px=cx+s*.70,py=cy+s*.65;polygon(ctx,[[px,py-12],[px+8,py+8],[px,py+4],[px-8,py+8]],"#aaffef","#66d9ff",1.5);labelText(det?"DETONATION":"VISIBLE WARNING RADII",cx,24,colour,13);setState(det?"Detonation":"Fuse: "+(3-fuse).toFixed(1)+"s");
  } else {
    const radius=rad*.72,g=ctx.createRadialGradient(cx,cy,radius*.15,cx,cy,radius*1.75);g.addColorStop(0,"#02020b");g.addColorStop(.45,"#080719");g.addColorStop(.65,"#7727e4aa");g.addColorStop(1,"transparent");circle(ctx,cx,cy,radius*1.75,null,1,g);glowCircle(cx,cy,radius*.68,"#ad75ff",2,"#04020a");
    for(let j=0;j<3;j++){ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.33+j*Math.PI/3);ctx.beginPath();ctx.ellipse(0,0,radius*(1.1+j*.2),radius*(.55+j*.13),0,0,Math.PI*2);ctx.strokeStyle="#b780ff55";ctx.lineWidth=2;ctx.stroke();ctx.restore();}
    for(let i=0;i<13;i++){let k=(i/13+t*.11)%1,a=i*2.39+t*.50;const r=radius*.8+(1-k)*s*.64,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;polygon(ctx,regular(x,y,4+i%4,5,a),"#20283e","#a7b9ff",1);}
    labelText("GRAVITATIONAL PULL",cx,24,"#c798ff",13);setState("Gravity well active");
  }
 }
 function stop(){running=false;cancelAnimationFrame(raf);}
 function frame(now){if(!running||!visible){stop();return;}elapsed=(now-start)/1000;draw(elapsed);if(mode==="mines"&&elapsed>4.1){stop();return;}if(mode==="phases"&&elapsed>9){stop();return;}if(mode==="anomalies"&&elapsed>10){stop();return;}raf=requestAnimationFrame(frame);}
 function replay(){stop();elapsed=0;draw(0);if(motion.matches){if(mode==="mines")draw(3.1);else draw(1);return;}start=performance.now();running=true;raf=requestAnimationFrame(frame);}
 function setMode(next,play=true){mode=next;phase=1;const t=titles[mode];q("#attack-stage-name").textContent=t[0];q("#attack-title").textContent=t[0];q("#attack-desc").textContent=t[1];qa("[data-attack-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.attackTab===mode)));const target=q("#attack-extra");target.replaceChildren();if(mode==="phases"){const wrap=el("div","phase-buttons");for(let i=1;i<=3;i++){const b=button("Phase "+i,"Preview phase "+i,()=>{phase=i;qa("button",wrap).forEach((x,j)=>x.setAttribute("aria-pressed",String(j+1===phase)));replay();});b.setAttribute("aria-pressed",String(i===phase));wrap.append(b);}target.append(wrap);}else if(mode==="mines")target.append(el("p","small-text","Select Replay to see the three-second warning progress to detonation."));else target.append(el("p","small-text","Select Replay to see objects spiral inward."));stop();elapsed=0;draw(0);if(play)replay();}
 qa("[data-attack-tab]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.attackTab)));
 q("#attack-replay").addEventListener("click",replay);
 if("ResizeObserver" in window)new ResizeObserver(()=>draw(elapsed)).observe(attack);
 if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop();},{threshold:.1}).observe(attack);
 setMode("phases",false);
}}
});
