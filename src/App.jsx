import React,{useEffect,useRef,useState} from 'react';
import RingScene from './RingScene.jsx';
import LetterScene from './LetterScene.jsx';
import winterMusic from './assets/winter.mp3';
import ringMusic from './assets/ring.mp3';
const TAU=Math.PI*2,GLYPHS='#W&%xXv^o@0*',BG='#050811';
const GIFT_OPEN_TIME=.72, RING_DELAY_MS=1230;
const mobileView=w=>w<700;
function sceneMetrics(w,h,showCode){
 const mobile=mobileView(w);
 if(mobile){
  // Reserve the top for music and the bottom for two controls plus letter replay.
  const scale=Math.min(w/620,h/600),ts=Math.max(.65,scale),panelH=0,panelTop=h;
  const topLimit=76,bottomLimit=h-126-46*scale;
  const available=Math.max(80,bottomLimit-topLimit);
  const treeH=Math.min(w*1.24,available),treeW=Math.min(w*.86,treeH*1.06);
  const top=topLimit+(available-treeH)*.5,base=top+treeH,cx=w*.5;
  return {mobile,scale,ts,panelH,panelTop,treeH,treeW,cx,top,base};
 }
 const scale=Math.min(w/1050,h/860),ts=Math.max(.82,Math.min(scale,1.2)),panelH=showCode?199*ts:0,panelTop=h-panelH,treeH=Math.min(552*scale,(panelTop-94*ts)*.89),treeW=treeH*1.06,cx=w*.5,top=Math.max(95*scale,panelTop-treeH-88*scale),base=top+treeH;
 return {mobile,scale,ts,panelH,panelTop,treeH,treeW,cx,top,base};
}
function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function makeLetters(){const rand=rng(20261225),rows=56,counts=Array.from({length:rows},(_,i)=>Math.round(3+60*i/(rows-1)));let extra=counts.reduce((a,b)=>a+b,0)-1845;for(let i=0;i<extra;i++)counts[rows-1-i]--;let out=[];counts.forEach((n,row)=>{for(let i=0;i<n;i++){let u=-1+2*(i+.5)/n+(rand()-.5)*.16,v=rand(),dec=v<.034?1:v<.063?2:v<.084?3:v<.096?4:0;out.push({row,u,depth:rand()*2-1,char:GLYPHS[Math.floor(rand()*GLYPHS.length)],shade:.65+rand()*.35,phase:rand()*TAU,dec,reveal:(rand()-.5)*.11})}});return out}
const letters=makeLetters(),snow=Array.from({length:235},()=>0);{let r=rng(2026);for(let i=0;i<snow.length;i++)snow[i]={x:r(),y:r(),speed:.12+r()*1.13,amp:.2+r()*.8,char:['.','+','*','·'][Math.floor(r()*4)]}}
// Gold motes accompany the ORIGINAL bottom-to-top character reveal without replacing it.
const goldenMotes=(()=>{const r=rng(20261224);return Array.from({length:94},(_,i)=>({phase:r()*TAU,spread:r()*2-1,vertical:r()*2-1,speed:.8+r()*1.6,phase2:r()*TAU,size:1.1+r()*2.6,delay:r()*.8}))})();
function magicDust(ctx,t,cx,top,treeW,treeH,scale){
 if(t<.3||t>7.3)return;
 const life=t<4.8?Math.min(1,(t-.3)/.55):Math.max(0,1-(t-4.8)/2.5);
 if(life<=0)return;
 const progress=Math.max(0,Math.min(1,(t-.45)/3.3));
 ctx.save();ctx.globalCompositeOperation='lighter';
 goldenMotes.forEach((m,i)=>{
   const lap=(t*.31*m.speed+m.delay)%1;
   // Follow the construction front, with a loose golden double helix around it.
   const revealY=top+treeH*(1-progress),
     y=revealY+(lap-.5)*treeH*.23+m.vertical*16*scale,
     turn=t*(2.4+m.speed*.25)+m.phase,
     radius=(.08+.28*Math.max(0,Math.min(1,(y-top)/treeH)))*treeW,
     x=cx+Math.sin(turn)*radius+m.spread*16*scale;
   const alpha=life*(.28+.65*Math.abs(Math.sin(t*3.6+m.phase2)));
   ctx.globalAlpha=alpha;
   ctx.shadowColor=i%4?'#ffc65b':'#fff9cd';ctx.shadowBlur=12*scale;
   ctx.fillStyle=i%4?'#ffc75b':'#fff3d5';
   ctx.beginPath();ctx.arc(x,y,m.size*scale,0,TAU);ctx.fill();
   if(i%13===0){ctx.lineWidth=1.1*scale;ctx.strokeStyle='#fff0ae';ctx.beginPath();ctx.moveTo(x-7*scale,y);ctx.lineTo(x+7*scale,y);ctx.moveTo(x,y-7*scale);ctx.lineTo(x,y+7*scale);ctx.stroke()}
 });
 ctx.restore();
}
function color(r,g,b){return `rgb(${Math.max(0,Math.min(255,r|0))},${Math.max(0,Math.min(255,g|0))},${Math.max(0,Math.min(255,b|0))})`}
function text(ctx,str,x,y,size,c,bold=false,align='left'){ctx.fillStyle=c;ctx.font=`${bold?'bold ':''}${Math.max(8,size)}px Consolas, "Courier New", monospace`;ctx.textAlign=align;ctx.fillText(str,x,y)}
// Layered crystal topper: beveled gold facets, glass core, and restrained animated glints.
function star(ctx,cx,cy,scale,t){
 if(t<11.9)return;
 const appear=Math.min(1,(t-11.9)/.85),ease=1-Math.pow(1-appear,3),pulse=.86+.14*Math.sin(t*2.6);
 ctx.save();ctx.translate(cx,cy);ctx.scale(scale*ease,scale*ease);
 const halo=ctx.createRadialGradient(0,0,2,0,0,78);halo.addColorStop(0,`rgba(255,237,148,${.34*pulse})`);halo.addColorStop(.48,`rgba(255,179,54,${.14*pulse})`);halo.addColorStop(1,'rgba(255,171,41,0)');ctx.fillStyle=halo;ctx.fillRect(-85,-85,170,170);
 ctx.rotate(Math.sin(t*.45)*.08);
 const pts=[];for(let i=0;i<16;i++){const angle=-Math.PI/2+i*Math.PI/8;const r=i%2?12:(i%4===0?35:25);pts.push([Math.cos(angle)*r,Math.sin(angle)*r])}
 ctx.shadowColor='#ffd36a';ctx.shadowBlur=24*pulse;
 ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='#a76a17';ctx.fill();ctx.lineWidth=2.8;ctx.strokeStyle='#ffdc77';ctx.stroke();ctx.shadowBlur=0;
 for(let i=0;i<16;i++){const a=pts[i],b=pts[(i+1)%16];ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(...a);ctx.lineTo(...b);ctx.closePath();ctx.fillStyle=i%4===0?'#fff4bb':i%2?'#e7a53a':'#ffd56d';ctx.fill()}
 const core=ctx.createRadialGradient(-4,-5,1,0,0,14);core.addColorStop(0,'#ffffff');core.addColorStop(.35,'#fff9d8');core.addColorStop(1,'#efba57');ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.fillStyle=core;ctx.fill();
 const glint=Math.pow(Math.max(0,Math.sin(t*2.1)),12);ctx.globalAlpha=.35+.65*glint;ctx.strokeStyle='#fff9dc';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(-44,0);ctx.lineTo(44,0);ctx.moveTo(0,-49);ctx.lineTo(0,49);ctx.stroke();ctx.restore()
}
// Warm lights wake up in a bottom-to-top wave after the ASCII tree is constructed.
const fairyLights=(()=>{const r=rng(770077);return Array.from({length:95},()=>({u:r()*2-1,v:.17+r()*.79,phase:r()*TAU,hue:r()}))})();
function drawFairyLights(ctx,t,cx,top,treeW,treeH,scale){if(t<4.25)return;ctx.save();ctx.globalCompositeOperation='lighter';for(const l of fairyLights){const ready=Math.max(0,Math.min(1,(t-4.25-(1-l.v)*1.8)/.55));if(!ready)continue;const x=cx+l.u*(treeW*.48)*(.06+.94*l.v),y=top+l.v*treeH;const a=ready*(.38+.55*Math.pow(Math.abs(Math.sin(t*2.3+l.phase)),3));ctx.globalAlpha=a;ctx.shadowBlur=9*scale;ctx.shadowColor=l.hue>.7?'#b9dfff':'#ffd36e';ctx.fillStyle=l.hue>.7?'#e5f6ff':'#ffe5a0';ctx.beginPath();ctx.arc(x,y,(1.2+1.1*Math.sin(l.phase)**2)*scale,0,TAU);ctx.fill()}ctx.restore()}
function drawSnowGround(ctx,cx,base,treeW,scale,t){ctx.save();const y=base+27*scale;const g=ctx.createRadialGradient(cx,y,10*scale,cx,y,treeW*.63);g.addColorStop(0,'rgba(159,193,229,.19)');g.addColorStop(.7,'rgba(119,153,205,.07)');g.addColorStop(1,'rgba(119,153,205,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,y,treeW*.63,30*scale,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(220,240,255,.25)';ctx.lineWidth=1*scale;ctx.beginPath();ctx.ellipse(cx,y,treeW*.5,14*scale,0,Math.PI*.12,Math.PI*.88);ctx.stroke();ctx.restore()}
function gift(ctx,x,y,base,scale,t,openAge=-1){
 const gap=8.3*scale;
 const opening=openAge>=0&&openAge<GIFT_OPEN_TIME;
 const progress=opening?Math.min(1,openAge/GIFT_OPEN_TIME):0;
 const lift=opening?(progress*progress*(3-2*progress))*35*scale:0;
 const shake=opening?Math.sin(openAge*57)*(1-progress)*4*scale:0;
 ctx.save();ctx.translate(shake,0);
 if(opening){
   const glow=ctx.createRadialGradient(x+7*gap,y+3*gap,0,x+7*gap,y+3*gap,110*scale);
   glow.addColorStop(0,`rgba(255,241,171,${.36+.42*progress})`);
   glow.addColorStop(.28,`rgba(255,181,44,${.24+.22*progress})`);
   glow.addColorStop(1,'rgba(255,158,0,0)');
   ctx.fillStyle=glow;ctx.fillRect(x-90*scale,y-105*scale,290*scale,290*scale);
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22+.5*progress;
   ctx.strokeStyle='#ffe7a3';ctx.lineWidth=2*scale;
   for(let i=0;i<9;i++){let a=(-Math.PI*.88)+(i/8)*Math.PI*.76;
    ctx.beginPath();ctx.moveTo(x+7*gap,y+3*gap);ctx.lineTo(x+7*gap+Math.cos(a)*(80+35*progress)*scale,y+3*gap+Math.sin(a)*(80+35*progress)*scale);ctx.stroke()}
   ctx.restore();
 }
 for(let row=0;row<11;row++)for(let col=0;col<15;col++){
   const ribbon=col===7||col===8||row===2||row===3,edge=row===0||row===10||col===0||col===14;
   const ch=ribbon?'#':edge?'X':(col+row)%3?'X':'#';
   const offset=row<=3?-lift*(1+.09*Math.sin(col*.8)):0;
   const flicker=edge?.78:.76+.18*Math.sin(col*1.3+row+t*2);
   text(ctx,ch,x+col*gap,y+row*gap+offset,12*scale,ribbon?'#ffd55f':color(base[0]*flicker,base[1]*flicker,base[2]*flicker),true);
 }
 text(ctx,'@ & @',x+5*gap,y-12*scale-lift,12*scale,'#ffd55f',true);
 if(opening){text(ctx,'✧',x+3*gap,y-20*scale-lift,19*scale,'#fff5c2',true);text(ctx,'✦',x+12*gap,y-5*scale-lift,16*scale,'#ffdc7f',true)}
 ctx.restore();
}
function render(ctx,t,w,h,showCode,effects=[],now=performance.now()){ctx.fillStyle=BG;ctx.fillRect(0,0,w,h);const {mobile,scale,ts,panelH,panelTop,treeH,treeW,cx,top,base}=sceneMetrics(w,h,showCode);
ctx.font='10px monospace';for(const s of snow){let px=s.x*w+Math.sin(t*(.3+s.amp*.2)+s.y*11)*8,py=((s.y*(panelTop+70)+t*s.speed*23)%(panelTop+70))-24,v=42+84*s.amp*(.8+.2*Math.sin(3*t+s.x*19));text(ctx,s.char,px,py,10,color(v,v+5,v+20))}
ctx.strokeStyle='#080b14';ctx.lineWidth=1;for(let y=72;y<panelTop;y+=6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
const rotation=t*.39,intro=Math.max(0,Math.min(1,(t-.45)/3.3)),orn=Math.max(0,Math.min(1,(t-4.2)/2)),gar=Math.max(0,Math.min(1,(t-3.9)/1.8)),glyphW=treeW/68,rowH=treeH/55,fontSize=Math.max(10,Math.round(treeH/50.5));
for(const p of letters){let r=p.row/55;if(r<1-intro+p.reveal)continue;let xf=.87*p.u+.13*(p.u*Math.cos(rotation)+p.depth*Math.sin(rotation)),x=cx+xf*(treeW*.49)*(.06+.94*r),y=top+r*treeH+Math.sin(rotation+p.phase)*1.2,front=.68+.32*(.5+.5*(p.depth*Math.cos(rotation)+p.u*Math.sin(rotation))),flicker=.82+.18*Math.sin(t*2.5+p.phase),light=p.shade*front*flicker,c=color(30*light,170*light+26,61*light+16),ch=p.char,gv=Math.sin((r*6+p.u*.48)*TAU-rotation);
if(gar>0&&Math.abs(gv)>.93){let g=(.72+.25*Math.abs(Math.sin(t*2+p.phase)))*gar;c=color(225*g,160*g+30,32*g);ch=p.phase>Math.PI?'&':'%'}
if(p.dec&&orn>0&&r>.18){let rgb=p.dec===1?[250,48,49]:p.dec===2?[255,169,49]:p.dec===3?[95,162,255]:[236,242,255],pulse=(.66+.34*Math.abs(Math.sin(t*3.2+p.phase)))*orn;c=color(...rgb.map(v=>v*pulse));ch=p.dec===2?'O':p.dec===4?'o':'@'}
text(ctx,ch,Math.round(x/glyphW)*glyphW-glyphW*.5,Math.round(y/rowH)*rowH-rowH*.5,fontSize,c,true)}
drawFairyLights(ctx,t,cx,top,treeW,treeH,scale);
drawSnowGround(ctx,cx,base,treeW,scale,t);
star(ctx,cx,top-7,treeH/575,t);
magicDust(ctx,t,cx,top,treeW,treeH,scale);
for(const g of giftBounds(w,h,showCode,t)){
 if(!g.visible)continue;
 const effect=effects.find(e=>e.id===g.id),age=effect?(now-effect.at)/1000:-1;
 if(age<GIFT_OPEN_TIME)gift(ctx,g.x,g.y,g.id==='red'?[224,59,54]:[62,127,246],g.scale,t,age);
}
if(t>=13.8){let n=Math.min(20,Math.max(0,Math.floor((t-13.8)*9))),s='MERRY CHRISTMAS 2026'.slice(0,n)+(n<20&&Math.floor(t*2)%2===0?'_':'');text(ctx,s,cx,Math.min(panelTop-32*scale,base+39*scale),(mobile?Math.min(18,Math.max(14,25*scale)):20*scale),color(255,86,71),true,'center')}
text(ctx,'treeco.ai',mobile?12:20,mobile?24:30,mobile?12:15*ts,'#bcc8dc',true);if(!mobile){text(ctx,`rotation ${((rotation*180/Math.PI)%360).toFixed(2)}°`,20,51,12*ts,'#7e8fa5');text(ctx,'letters  1,845',20,69,12*ts,'#7e8fa5');text(ctx,`t ${t.toFixed(1)}s`,w-23,34,12*ts,'#8594ae',false,'right')}
if(showCode&&!mobile){ctx.fillStyle='#0d111d';ctx.fillRect(0,panelTop,w,panelH);ctx.strokeStyle='#2d3648';ctx.beginPath();ctx.moveTo(0,panelTop);ctx.lineTo(w,panelTop);ctx.stroke();text(ctx,'christmas_tree.py',15,panelTop+24,14*ts,'#bbcae1');text(ctx,'● running · 30 fps target',w-20,panelTop+24,12*ts,'#d49a5c',false,'right');let lines=['# an animated ASCII Christmas tree made from 1,845 letters','self.render_snow(draw, t, width, height, panel_top)','self.render_tree(draw, t, cx, top, tree_height, tree_width)','self.render_gifts(image, draw, t, cx, base, tree_width, scale)','self.render_greeting(draw, t, cx, greeting_y, scale)'];lines.forEach((line,i)=>{text(ctx,String(i+1).padStart(2,'0'),17,panelTop+62+i*22*ts,12*ts,'#505b71');text(ctx,line,55,panelTop+62+i*22*ts,12*ts,['#77849d','#99c1f9','#94d2b0','#f2bc75','#e199bb'][i])})}
drawEffects(ctx,effects,w,h,scale,now);if(!mobile)text(ctx,'SPACE replay  ·  P pause  ·  C code  ·  F11 fullscreen  ·  ESC exit',18,h-18,12*ts,'#70809a')}
function drawEffects(ctx,effects,w,h,scale,now){
 for(const e of effects){
   const age=(now-e.at)/1000,x=e.x,y=e.y;
   if(age<0||age>GIFT_OPEN_TIME+2.2)continue;
   if(age<GIFT_OPEN_TIME){
     // The gift trembles, lifts its lid and leaks gold before the burst.
     const p=age/GIFT_OPEN_TIME;
     ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.25+.6*p)*(1-.15*Math.sin(age*20));
     for(let i=0;i<15;i++){const a=i*2.4+tinyHash(i+e.x);
      const px=x+Math.sin(a+age*4)*(16+p*56)*scale;
      const py=y-(p*60+(i%5)*11)*scale;
      ctx.fillStyle=i%3?'#ffdc72':'#ffffff';ctx.shadowColor='#ffd457';ctx.shadowBlur=15*scale;
      ctx.beginPath();ctx.arc(px,py,(1.3+(i%4)*.65)*scale,0,TAU);ctx.fill()}
     ctx.restore();continue;
   }
   const burstAge=age-GIFT_OPEN_TIME,progress=burstAge/1.65;
   if(progress>=1)continue;
   const fade=Math.pow(1-progress,1.25);
   ctx.save();
   // First-frame flash + expanding circular shockwaves.
   if(burstAge<.65){
     const flash=1-Math.min(1,burstAge/.33);
     const gradient=ctx.createRadialGradient(x,y,0,x,y,(28+185*burstAge)*scale);
     gradient.addColorStop(0,`rgba(255,254,215,${Math.max(0,.68*flash)})`);
     gradient.addColorStop(.3,`rgba(255,192,68,${Math.max(0,.4*flash)})`);
     gradient.addColorStop(1,'rgba(255,170,30,0)');
     ctx.fillStyle=gradient;ctx.fillRect(x-220*scale,y-220*scale,440*scale,440*scale);
     ctx.strokeStyle=`rgba(255,234,165,${(1-burstAge/.65)*.9})`;
     ctx.lineWidth=(7-5*burstAge/.65)*scale;
     ctx.beginPath();ctx.arc(x,y,(18+210*burstAge)*scale,0,TAU);ctx.stroke();
   }
   // Confetti and star trails fly out, then settle under gravity.
   for(const p of e.particles){
     const distance=p.v*burstAge,px=x+Math.cos(p.a)*distance,
       py=y+Math.sin(p.a)*distance+105*burstAge*burstAge*scale;
     ctx.save();ctx.translate(px,py);ctx.rotate(p.rot+burstAge*p.spin);
     ctx.globalAlpha=fade;
     ctx.fillStyle=p.c;
     if(p.star){ctx.shadowColor='#ffd356';ctx.shadowBlur=13*scale;text(ctx,'✦',0,0,p.size,'#fff0bd',true,'center')}
     else{ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.55)}
     ctx.restore();
   }
   ctx.restore();
 }
}
function tinyHash(x){return Math.sin(x*12.9898)*43758.5453%6.28318}
function giftBounds(w,h,showCode,t){
 const {mobile,scale,treeW,cx,base}=sceneMetrics(w,h,showCode);
 const blueScale=mobile?scale:scale*.85;
 const redX=mobile?Math.min(w-12-15*8.3*scale,cx+treeW*.14):cx+treeW*.14;
 const blueX=mobile?Math.max(12,cx-treeW*.49):cx-treeW*.49;
 return [
  {id:'red',x:redX,y:base-70*scale+(1-Math.min(1,Math.max(0,(t-14.8)/.7)))*55*scale,scale,visible:t>14.8},
  {id:'blue',x:blueX,y:base-49*scale+(1-Math.min(1,Math.max(0,(t-9.3)/.8)))*48*scale,scale:blueScale,visible:t>9.3}
 ].map(g=>({...g,width:15*8.3*g.scale,height:11*8.3*g.scale}))
}
export default function App(){
 const canvas=useRef(null),audio=useRef(null),effects=useRef([]),giftTimer=useRef(null),opening=useRef(false);
 const state=useRef({start:performance.now(),pauseAt:null,offset:0,code:typeof window!=='undefined'?window.innerWidth>=700:true,started:false,sound:false,track:'winter',overlay:null});
 const [started,setStarted]=useState(false),[sound,setSound]=useState(false),[paused,setPaused]=useState(false),[code,setCode]=useState(state.current.code);
 const [ringShown,setRingShown]=useState(false),[letterShown,setLetterShown]=useState(false),[letterRead,setLetterRead]=useState(false);
 const elapsed=now=>state.current.started?Math.max(0,((state.current.pauseAt??now)-state.current.start-state.current.offset)/1000):0;
 const playMusic=(track=state.current.track,restart=false)=>{
  const el=audio.current;if(!el)return;
  const s=state.current;const changed=el.dataset.track!==track;s.track=track;
  if(changed){el.src=track==='ring'?ringMusic:winterMusic;el.dataset.track=track}
  if(restart&&!changed)el.currentTime=0;
  el.volume=.38;
  if(s.sound&&s.pauseAt===null)el.play().catch(()=>{s.sound=false;setSound(false)});
  else el.pause();
 };
 const clearGift=()=>{if(giftTimer.current!==null)clearTimeout(giftTimer.current);giftTimer.current=null;opening.current=false};
 const replay=()=>{
  clearGift();effects.current=[];setRingShown(false);setLetterShown(false);setLetterRead(false);
  const s=state.current;s.overlay=null;s.start=performance.now();s.offset=0;s.pauseAt=null;setPaused(false);
  playMusic('winter',true);
 };
 const startExperience=withSound=>{const s=state.current;s.started=true;s.sound=withSound;setStarted(true);setSound(withSound);replay()};
 const toggleMusic=()=>{const s=state.current;s.sound=!s.sound;setSound(s.sound);playMusic()};
 const pause=()=>{const s=state.current;if(!s.started)return;if(s.pauseAt===null){s.pauseAt=performance.now();setPaused(true)}else{s.offset+=performance.now()-s.pauseAt;s.pauseAt=null;setPaused(false)}playMusic()};
 const toggleCode=()=>{state.current.code=!state.current.code;setCode(state.current.code)};
 const full=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
 const closeLetter=()=>{state.current.overlay=null;setLetterShown(false)};
 const showLetter=()=>{state.current.overlay='letter';setRingShown(false);setLetterShown(true);setLetterRead(true)};
 useEffect(()=>{
  const key=e=>{const s=state.current;if(!s.started)return;if(e.key==='Escape'&&s.overlay==='letter'){closeLetter();return}if(s.overlay==='letter'||e.target?.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();replay()}else if(e.key.toLowerCase()==='p')pause();else if(e.key.toLowerCase()==='c')toggleCode();else if(e.key==='F11'){e.preventDefault();full()}};
  window.addEventListener('keydown',key);let frame,prev=0;
  const draw=now=>{frame=requestAnimationFrame(draw);if(now-prev<33)return;prev=now;const el=canvas.current;if(!el)return;const w=el.clientWidth,h=el.clientHeight,dpr=Math.min(devicePixelRatio||1,2),pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(el.width!==pw||el.height!==ph){el.width=pw;el.height=ph}const ctx=el.getContext('2d');if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);render(ctx,elapsed(now),w,h,state.current.code,effects.current,now)};
  frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);clearGift();audio.current?.pause();window.removeEventListener('keydown',key)}
 },[]);
 const onGiftClick=e=>{
  const s=state.current;if(!s.started||opening.current||s.overlay==='letter')return;
  const rect=canvas.current.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,now=performance.now();
  for(const g of giftBounds(rect.width,rect.height,s.code,elapsed(now))){
   if(!g.visible||effects.current.some(f=>f.id===g.id))continue;
   if(x<g.x-12||x>g.x+g.width+12||y<g.y-25||y>g.y+g.height+15)continue;
   opening.current=true;setRingShown(false);s.overlay=null;
   const r=rng(Math.floor(now)+g.id.length),palette=['#ffd75d','#ff648b','#78eaff','#a9ff8b','#e0b4ff','#ffffff'];
   effects.current.push({id:g.id,x:g.x+g.width/2,y:g.y+g.height/2,at:now,particles:Array.from({length:95},()=>({a:r()*TAU,v:(90+r()*260)*g.scale,rot:r()*TAU,spin:(r()-.5)*12,size:(3+r()*8)*g.scale,c:palette[Math.floor(r()*palette.length)],star:r()>.75}))});
   giftTimer.current=setTimeout(()=>{
    giftTimer.current=null;opening.current=false;
    if(g.id==='blue'){showLetter()}else{s.overlay='ring';setLetterShown(false);setRingShown(true);playMusic('ring',true)}
   },RING_DELAY_MS);break;
  }
 };
 return <main>
   <canvas onPointerDown={onGiftClick} ref={canvas} aria-label="크리스마스 트리. 파란색 선물은 편지, 빨간색 선물은 반지입니다."/>
   <audio ref={audio} src={winterMusic} data-track="winter" loop preload="auto"/>
   <RingScene visible={ringShown}/>
   {letterShown&&<LetterScene onClose={closeLetter}/>}
   {started?<><button className="music-toggle" onClick={toggleMusic}>{sound?'♪ 음악 끄기':'♪ 음악 켜기'}</button>
   {letterRead&&!letterShown&&<button className="letter-reopen" onClick={showLetter}>편지 다시 보기</button>}
   <div className="buttons"><button onClick={replay}>↻ 다시 시작</button><button onClick={pause}>{paused?'▶ 재생':'Ⅱ 일시정지'}</button><button className="code-button" onClick={toggleCode}>{code?'코드 숨기기':'코드 보기'}</button><button className="fullscreen-button" onClick={full}>⛶ 전체화면</button></div></>:
   <div className="welcome-layer"><div className="welcome-card"><p>MERRY CHRISTMAS 2026</p><button className="welcome-start" onClick={()=>startExperience(true)}>음악과 함께 시작</button><button className="welcome-silent" onClick={()=>startExperience(false)}>소리 없이 시작</button></div></div>}
  </main>
}

