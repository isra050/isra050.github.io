// V.07 layout, native scroll with cached geometry and short, interruptible smoothing.
(() => {
 const track=document.querySelector('.press-track');if(!track)return;
 const stage=track.querySelector('.press-stage'),canvas=track.querySelector('.press-canvas'),intro=track.querySelector('.press-intro'),machine=track.querySelector('.machine'),img=machine.querySelector('img'),frame=img.parentElement,sheets=[...track.querySelectorAll('.sheet')],anchor=track.querySelector('#work'),prev=track.querySelector('#press-prev'),next=track.querySelector('#press-next'),count=track.querySelector('#press-count'),index=track.querySelector('.press-index'),label=track.querySelector('.press-label'),mobileIntro=track.querySelector('.mobile-intro'),mobileStart=track.querySelector('.mobile-start'),header=document.querySelector('.header');
 const total=sheets.length;if(!total)return;
 const totalLabel=String(total).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),en=document.documentElement.lang==='en',clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 let geometry=null,raf=0,measureFrame=0,last=0,position=0,target=0,active=false,mobile=false,stepMax=total,prevLabel='',prevCount='';
 function status(current,message,first,lastSheet){
  const c=String(current).padStart(2,'0')+' / '+totalLabel;
  if(c!==prevCount){count.textContent=c;prevCount=c}
  if(message!==prevLabel){label.textContent=message;prevLabel=message}
  prev.disabled=first;next.disabled=lastSheet;
 }
 function reset(){
  cancelAnimationFrame(raf);raf=0;last=0;geometry=null;
  track.style.height='';anchor.style.top='';[intro,machine,img,index].forEach(el=>{el.style.cssText='';el.inert=false});
  sheets.forEach(c=>{c.style.cssText='';c.inert=false;c.classList.remove('current')});
 }
 function setup(){
  measureFrame=0;
  mobile=innerWidth<=760;stepMax=mobile?total+1:total;
  const top=header.offsetHeight+5;
  active=!reduced.matches&&innerHeight>=(mobile?400:510);
  reset();track.classList.toggle('press-mobile',mobile);track.classList.toggle('press-active',active);
  if(!active)return;
  track.style.setProperty('--press-top',top+'px');
  let step,start;
  if(mobile){
   step=Math.max(245,Math.round(stage.offsetHeight*.52));
   track.style.height=(mobileIntro.offsetHeight+stage.offsetHeight+step*stepMax+2)+'px';
   anchor.style.top=mobileIntro.offsetHeight+'px';
   start=mobileStart.getBoundingClientRect().top+scrollY-top;
  }else{
   const h=Math.max(420,Math.min(innerHeight-top-12,660));
   step=Math.max(300,Math.round(innerHeight*.62));
   track.style.setProperty('--press-height',h+'px');track.style.setProperty('--machine-max',Math.min(510,(h-130)*1.05)+'px');
   track.style.height=(h+step*total+30)+'px';anchor.style.top=(step+15)+'px';
   start=track.getBoundingClientRect().top+scrollY-top-15;
  }
  // Measure only during setup/resize, before scroll-driven transforms.
  const cr=canvas.getBoundingClientRect(),mr=machine.getBoundingClientRect(),ir=img.getBoundingClientRect(),fr=frame.getBoundingClientRect();
  const w=cr.width,h=cr.height;if(!w||!h)return;
  let sw,sh,tx,ty;
  if(mobile){sw=w-28;sh=Math.min(h-40,Math.max(260,h*.70));tx=(w-sw)/2;ty=Math.max(12,(h-sh)/2)}
  else{sw=Math.max(140,Math.min(w*.55,680));sh=Math.min(h-20,460);tx=0;ty=Math.max(8,(h-sh)/2)}
  const fw=frame.clientWidth,fh=frame.clientHeight,entryHeight=mobileIntro.offsetHeight;
  const initialVisible=Math.max(80,innerHeight-top-entryHeight-machine.querySelector('.machine-top').offsetHeight-8);
  const fullW=Math.min(fw*1.12,fh*324/276),initialW=Math.min(fw*.86,Math.max(Math.min(fullW*.53,180),initialVisible*324/276));
  geometry={start,step,w,h,sw,sh,tx,ty,fw,fh,entryHeight,fullW,initialW,fullY:Math.max(0,(fh-fullW*276/324)/2),fx:fr.left-cr.left,fy:fr.top-cr.top,mx:mr.right-cr.left,my:mr.top-cr.top,ix:ir.left-cr.left,iy:ir.top-cr.top,iw:ir.width,ih:ir.height};
  track.style.setProperty('--sheet-w',sw+'px');track.style.setProperty('--sheet-h',sh+'px');
  position=target=readScroll();render(position);
 }
 function readScroll(){return geometry?clamp((scrollY-geometry.start)/geometry.step,mobile?-geometry.entryHeight/geometry.step:0,stepMax):0}
 function requestMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(setup)}
 function requestScroll(){
  if(!active||!geometry)return;target=readScroll();
  if(!raf){last=0;raf=requestAnimationFrame(tick)}
 }
 function tick(now){
  raf=0;const dt=last?Math.min(40,now-last):16.7;last=now;
  const delta=target-position;
  position=Math.abs(delta)<.002?target:position+delta*(1-Math.exp(-dt/46));
  render(position);
  if(position!==target)raf=requestAnimationFrame(tick);else last=0;
 }
 function show(c,{x,y,z,tilt=0,turn=0,opacity,clip,visible,ready,layer}){
  c.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) skewY(${tilt.toFixed(2)}deg) scale(${z.toFixed(4)}) rotate(${turn.toFixed(2)}deg)`;
  c.style.opacity=String(opacity);c.style.clipPath=clip;c.style.visibility=visible?'visible':'hidden';c.style.zIndex=String(layer);
  if(c.inert===ready)c.inert=!ready;
  c.classList.toggle('current',ready);
 }
 function render(progress){
  if(!geometry)return;
  const g=geometry,raw=clamp(progress,0,stepMax),{w,sw,sh,tx,ty}=g;
  if(mobile){
   const zoom=ease(1+progress*g.step/Math.max(1,g.entryHeight));
   const iw=mix(g.initialW,g.fullW,zoom),ih=iw*276/324,scale=iw/Math.max(1,g.fw),cameraY=mix(0,g.fullY,zoom);
   img.style.transform=`translate3d(-50%,${cameraY.toFixed(2)}px,0) scale(${scale.toFixed(4)})`;
   const sx=g.fx+(g.fw-iw)/2+iw*.225,sy=g.fy+cameraY+ih*.596,enter=ease(raw/.88),phase=Math.max(0,raw-1),removed=Math.min(total,Math.floor(phase+.002));
   sheets.forEach((c,i)=>{
    const exit=ease(phase-i),offset=Math.min(2,Math.max(0,i-phase))*7,visible=raw>.015&&exit<.999&&enter>.01;
    show(c,{x:mix(sx,tx+offset,enter)+exit*w*.32,y:mix(sy,ty+offset,enter)-exit*(ty+sh+30),z:mix(iw*.455/sw,1,enter),tilt:mix(-15,0,enter),turn:exit*8,opacity:enter*(1-exit*.65),clip:enter<.999?`inset(0 0 ${(1-enter)*90}% 0)`:'none',visible,ready:visible&&enter>.95&&i===removed&&exit<.15,layer:10+total-1-i});
   });
   const current=raw>=stepMax-.002?total:raw<.5?0:Math.min(total,removed+1);
   status(current,raw<.85?(en?'SCROLL TO PRINT':'DESLIZA PARA IMPRIMIR'):raw>=stepMax-.02?(en?'CONTINUE TO SERVICES':'CONTINÚA HACIA LOS SERVICIOS'):(en?'SCROLL TO REMOVE THE SHEET':'DESLIZA PARA RETIRAR LA HOJA'),raw<.05,raw>stepMax-.05);
  }else{
   const reveal=ease(raw/.62),ms=mix(1,.96,reveal);
   intro.style.opacity=String(1-reveal);intro.style.transform=`translate3d(0,${-10*reveal}px,0)`;intro.inert=reveal>.8;index.style.opacity=String(1-reveal);
   machine.style.transform=`scale(${ms})`;
   const iw=g.iw*ms,ih=g.ih*ms,sx=g.mx+(g.ix-g.mx)*ms+iw*.225,sy=g.my+(g.iy-g.my)*ms+ih*.596;
   let current=0;
   sheets.forEach((c,i)=>{
    const p=raw-i,enter=ease((p-.02)/.78),exit=i===total-1?0:ease((p-1.05)/.34),visible=p>-.04&&exit<.999,settle=ease((enter-.22)/.78),draw=ease(enter/.45);
    show(c,{x:mix(sx,tx,settle)-exit*(sw+40),y:mix(sy,ty,settle)-exit*38,z:mix(Math.max(.11,iw*.455/sw),1,settle),tilt:mix(-15,0,settle),turn:-5*exit,opacity:1-exit*.96,clip:enter<.45?`inset(${(1-draw)*100}% 0 0 0)`:'none',visible,ready:visible&&enter>.82&&exit<.35,layer:10+i});
    if(visible&&enter>.35)current=i+1;
   });
   status(current,en?'SCROLL TO PRINT':'DESLIZA PARA IMPRIMIR',raw<.05,raw>total-.05);
  }
 }
 function go(direction){
  if(!geometry)return;
  const raw=clamp(readScroll(),0,stepMax);
  const stop=direction>0?Math.floor(raw+.08)+1:Math.ceil(raw-.08)-1;
  window.scrollTo({top:Math.max(0,geometry.start+clamp(stop,0,stepMax)*geometry.step),behavior:reduced.matches?'instant':'smooth'});
 }
 prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
 track.querySelector('.press-buttons').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}});
 window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestMeasure,{passive:true});window.addEventListener('orientationchange',requestMeasure);window.addEventListener('hashchange',requestMeasure);
 img.addEventListener('load',requestMeasure);reduced.addEventListener('change',requestMeasure);
 if(document.fonts)document.fonts.ready.then(requestMeasure);
 setup();
})();
