// No media request until an intentional hover or play action.
const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px)');
document.querySelectorAll('[data-preview="true"]').forEach(art=>{
 const video=art.querySelector('video'),button=art.querySelector('button'),label=button.querySelector('.preview-label'),icon=button.querySelector('.preview-icon'),sheet=art.closest('.sheet'),track=art.closest('.press-track');
 let mode='',sequence=0,inView=false;
 const ready=()=>inView&&(!track.classList.contains('press-active')||sheet.classList.contains('current'));
 function stop(){
  sequence++;mode='';video.pause();if(video.readyState)video.currentTime=0;
  art.classList.remove('preview-playing');button.setAttribute('aria-pressed','false');label.textContent=button.dataset.play;icon.textContent='▷';
 }
 async function start(intent){
  if(!ready()||document.hidden)return;
  const token=++sequence;mode=intent;
  const source=mobile.matches?video.dataset.mobile:video.dataset.desktop;
  if(!source)return;
  if(video.getAttribute('src')!==source)video.setAttribute('src',source);
  video.muted=true;video.currentTime=0;video.loop=intent==='hover';
  try{await video.play();if(token!==sequence)return;if(!ready()){stop();return}art.classList.add('preview-playing');button.setAttribute('aria-pressed','true');label.textContent=button.dataset.pause;icon.textContent='Ⅱ'}catch{if(token===sequence)stop()}
 }
 art.addEventListener('pointerenter',()=>{if(fine.matches&&!reduced.matches&&!mode)start('hover')});
 art.addEventListener('pointerleave',()=>{if(mode==='hover')stop()});
 button.addEventListener('click',()=>{if(mode==='manual')stop();else start('manual')});
 video.addEventListener('ended',stop);
 const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&entries[0].intersectionRatio>.25;if(!inView)stop()},{threshold:[0,.25,.5]});
 observer.observe(art);
 new MutationObserver(()=>{if(!ready())stop()}).observe(sheet,{attributes:true,attributeFilter:['class','inert']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 mobile.addEventListener('change',stop);reduced.addEventListener('change',()=>{if(mode==='hover')stop()});
});
