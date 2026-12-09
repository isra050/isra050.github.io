(()=>{
const track=document.querySelector('.press-track'),stage=track.querySelector('.press-stage'),canvas=track.querySelector('.press-canvas'),intro=track.querySelector('.press-intro'),machine=track.querySelector('.machine'),img=machine.querySelector('img'),sheets=[...track.querySelectorAll('.sheet')],anchor=track.querySelector('#work'),prev=document.querySelector('#press-prev'),next=document.querySelector('#press-next'),count=document.querySelector('#press-count'),landing=document.querySelector('#landing'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const total=sheets.length; if (!total) return; const totalLabel=String(total).padStart(2,'0');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
let active=false,step=420,top=66,idx=0,queued=false,mobile=false,stepMax=total;const mobileIntro=track.querySelector('.mobile-intro'),mobileStart=track.querySelector('.mobile-start'),label=track.querySelector('.press-label');let lastWidth=0;const originalLabel=['DESLIZA PARA IMPRIMIR','SCROLL TO PRINT'];
function reset(){track.style.height='';anchor.style.top='';intro.style.cssText='';machine.style.cssText='';img.style.cssText='';sheets.forEach(c=>{c.style.cssText='';c.inert=false;c.classList.remove('current')})}
function setup(){
  if(landing.hidden)return;
  top=document.querySelector('.header').offsetHeight+5;
  const mob=innerWidth<=760;mobile=mob;stepMax=mob?total+1:total;lastWidth=innerWidth;
  active=!reduced.matches&&innerHeight>=(mob?400:510);
  track.classList.toggle('press-active',active);
  track.classList.toggle('press-mobile',mob);
  if(!active){reset();return}
  if(mob){track.style.setProperty('--press-top',top+'px');machine.style.cssText='';img.style.cssText='';intro.style.cssText='';intro.inert=false;step=Math.max(245,Math.round((stage.offsetHeight||innerHeight)*.52));track.style.height=(mobileIntro.offsetHeight+stage.offsetHeight+step*(total+1)+2)+'px';anchor.style.top=mobileIntro.offsetHeight+'px';update();return}
  img.style.cssText='';label.dataset.es=originalLabel[0];label.dataset.en=originalLabel[1];label.textContent=document.documentElement.lang==='en'?originalLabel[1]:originalLabel[0];
  let h=mob?Math.min(innerHeight-top-8,760):Math.min(innerHeight-top-12,660);
  h=Math.max(mob?530:420,h);
  step=Math.max(mob?360:300,Math.round(innerHeight*(mob ? .74 : .62)));
  track.style.setProperty('--press-top',top+'px');
  track.style.setProperty('--press-height',h+'px');
  track.style.setProperty('--machine-max',(mob?Math.min(520,innerWidth-30):Math.min(510,(h-130)*1.05))+'px');
  track.style.height=(h+step*total+30)+'px';
  anchor.style.top=(step+15)+'px';
  update();
}
function update(){
  queued=false;
  if(!active||landing.hidden)return;
  if(mobile){updateMobile();return}
  const mob=false;
  const raw=clamp((top+15-track.getBoundingClientRect().top)/step,0,total);
  const cr=canvas.getBoundingClientRect();
  const reveal=ease(clamp(raw/(mob ? .76 : .62)));
  intro.style.opacity=String(1-reveal);
  intro.style.transform=`translateY(${-10*reveal}px)`;
  intro.inert=reveal>.8;
  const index=track.querySelector('.press-index');
  index.style.opacity=String(1-reveal);
  if(mob){
    machine.style.transform=`translateY(${mix(0,-4,reveal)}px) scale(${mix(1.08,1.03,ease(clamp(raw/3)))})`;
  }else{
    machine.style.transform=`translateY(0px) scale(${mix(1,.96,reveal)})`;
  }
  const r=img.getBoundingClientRect();
  const sx=r.left-cr.left+r.width*.225;
  const sy=r.top-cr.top+r.height*.596;
  let sw,sh,tx,ty;
  if(mob){
    sw=Math.min(cr.width-8,410);
    sh=Math.min(Math.max(240,cr.height*.43),338);
    tx=Math.max((cr.width-sw)/2,0);
    const base=r.top-cr.top+r.height*.64;
    ty=Math.min(Math.max(base-sh*.17,172),cr.height-sh-8);
  }else{
    sw=Math.max(140,Math.min(cr.width*.55,680));
    tx=0;
    sh=Math.min(cr.height-20,460);
    ty=Math.max(8,(cr.height-sh)/2);
  }
  track.style.setProperty('--sheet-w',sw+'px');
  track.style.setProperty('--sheet-h',sh+'px');
  const startScale=Math.max(mob ? .18 : .11,r.width*.455/sw);
  let current=0;
  sheets.forEach((c,i)=>{
    const p=raw-i;
    const enter=ease(clamp((p-.02)/(mob ? .92 : .78)));
    const exit=i===total-1?0:ease(clamp((p-(mob?1.16:1.05))/(mob ? .5 : .34)));
    const visible=p>-.04&&exit<.999;
    const settle=ease(clamp((enter-.22)/.78));
    const draw=ease(clamp(enter/.45));
    const scale=mix(startScale,1,settle);
    const skew=mix(-15,0,settle);
    const x=mix(sx,tx,settle)-exit*(sw+(mob?24:40));
    const y=mix(sy,ty,settle)-exit*(mob?16:38);
    const clip=enter<.45?(1-draw)*100:0;
    c.style.transform=`translate3d(${x}px,${y}px,0) skewY(${skew}deg) scale(${scale}) rotate(${mob?mix(-1.2,-4,exit):(-5*exit)}deg)`;
    c.style.clipPath=`inset(${clip}% 0 0 0)`;
    c.style.opacity=String(1-exit*.96);
    c.style.visibility=visible?'visible':'hidden';
    c.style.zIndex=String(10+i);
    const ready=visible&&enter>.82&&exit<.35;
    c.classList.toggle('current',ready);
    c.inert=!ready;
    if(visible&&enter>.35)current=i+1;
  });
  idx=Math.min(total,Math.round(raw));
  count.textContent=String(current).padStart(2,'0')+' / '+totalLabel;
  prev.disabled=raw<.05;
  next.disabled=raw>total-.05;
}
function updateMobile(){
 const progress=clamp((top-mobileStart.getBoundingClientRect().top)/step,0,total+1),raw=Math.abs(progress-Math.round(progress))<.006?Math.round(progress):progress,cr=canvas.getBoundingClientRect();
 const w=cr.width,h=cr.height;if(!w||!h)return;
 // Start with a complete, compact machine immediately beneath the introduction.
 // The first scroll lifts the illustration and enlarges it into the pinned stage.
 const frame=img.parentElement, fw=frame.clientWidth, fh=frame.clientHeight;
 const entryHeight=mobileIntro.offsetHeight;
 const stageTop=mobileStart.getBoundingClientRect().top;
 const zoom=ease(clamp(1-(stageTop-top)/Math.max(1,entryHeight)));
 const initialVisible=Math.max(80,innerHeight-top-entryHeight-machine.querySelector('.machine-top').offsetHeight-8);
 const fullW=Math.min(fw*1.12,fh*324/276);
 const initialW=Math.min(fw*.86,Math.max(Math.min(fullW*.53,180),initialVisible*324/276));
 const fullScale=fullW/fw, initialScale=initialW/fw;
 const cameraScale=mix(initialScale,fullScale,zoom);
 const fullY=Math.max(0,(fh-fullW*276/324)/2);
 const cameraY=mix(0,fullY,zoom);
 img.style.transform=`translate3d(-50%,${cameraY}px,0) scale(${cameraScale})`;
 const sw=w-28,sh=Math.min(h-40,Math.max(260,h*.70)),tx=(w-sw)/2,ty=Math.max(12,(h-sh)/2);
 track.style.setProperty('--sheet-w',sw+'px');track.style.setProperty('--sheet-h',sh+'px');
 // object-fit: contain geometry: the source slot remains on the front panel.
 const ir=img.getBoundingClientRect(),scale=Math.min(ir.width/324,ir.height/276),iw=324*scale,ih=276*scale;
 const sx=ir.left-cr.left+(ir.width-iw)/2+iw*.225,sy=ir.top-cr.top+(ir.height-ih)/2+ih*.596;
 const startScale=iw*.455/sw,enter=ease(clamp(raw/.88));
 const phase=Math.max(0,raw-1),removed=Math.min(total,Math.floor(phase+1e-6));
 let current=0;
 sheets.forEach((c,i)=>{
  const exit=ease(clamp(phase-i)),behind=Math.max(0,i-phase),offset=Math.min(2,behind)*7;
  const isShown=raw>.015&&exit<.999&&enter>.01;
  const x=mix(sx,tx+offset,enter)+exit*w*.32;
  const y=mix(sy,ty+offset,enter)-exit*(ty+sh+30);
  const z=mix(startScale,1,enter);const tilt=mix(-15,0,enter);
  c.style.transform=`translate3d(${x}px,${y}px,0) skewY(${tilt}deg) scale(${z}) rotate(${exit*8}deg)`;
  c.style.opacity=String(enter*(1-exit*.65));
  c.style.clipPath=enter<1?`inset(0 0 ${(1-enter)*90}% 0)`:'none';c.style.visibility=isShown?'visible':'hidden';c.style.zIndex=String(10+(total-1-i));
  const ready=isShown&&enter>.95&&i===removed&&exit<.15;c.inert=!ready;c.classList.toggle('current',ready);
 });
 current=raw<.5?0:Math.min(total,removed+1);if(raw>=total+.999)current=0;
 idx=Math.round(raw);count.textContent=raw>=total+.999?totalLabel+' / '+totalLabel:String(current).padStart(2,'0')+' / '+totalLabel;
 const isEN=document.documentElement.lang==='en';
 const es=raw<.85?'DESLIZA PARA IMPRIMIR':raw>=total+.98?'CONTINÚA HACIA LOS SERVICIOS':'DESLIZA PARA RETIRAR LA HOJA';
 const en=raw<.85?'SCROLL TO PRINT':raw>=total+.98?'CONTINUE TO SERVICES':'SCROLL TO REMOVE THE SHEET';
 label.dataset.es=es;label.dataset.en=en;label.textContent=isEN?en:es;
 prev.disabled=raw<.05;next.disabled=raw>total+.95;
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
function go(n){const start=(mobile?mobileStart.getBoundingClientRect().top:track.getBoundingClientRect().top-15)+scrollY-top;window.scrollTo({top:Math.max(0,start+clamp(n,0,stepMax)*step),behavior:'smooth'})}
prev.addEventListener('click',()=>go(idx-1));
next.addEventListener('click',()=>go(idx+1));
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{if(!mobile||Math.abs(innerWidth-lastWidth)>2)setup()});
window.addEventListener('hashchange',()=>requestAnimationFrame(setup));
img.addEventListener('load',setup);
reduced.addEventListener?.('change',setup);
setup();
})();