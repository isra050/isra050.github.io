(()=>{
 const button=document.getElementById('toggle'),menu=document.getElementById('menu');
 function setMenu(open){
   button.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);
 }
 button.onclick=()=>setMenu(!menu.classList.contains('open'));
 document.addEventListener('click',e=>{if(!button.contains(e.target))setMenu(false)});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.masthead'))setMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);button.focus()}});
 window.addEventListener('hashchange',()=>setMenu(false));
 if(location.pathname.startsWith('/servicios/'))menu.querySelector('[href$="#servicios"]').setAttribute('data-active','');
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('acting',e.isIntersecting)));
   document.querySelectorAll('.artist').forEach(el=>observer.observe(el))
 }
})();

(()=>{
 const social=document.getElementById('social'),quick=document.getElementById('quick');
 function open(value){quick.setAttribute('aria-expanded',String(value))}
 quick.onclick=()=>open(quick.getAttribute('aria-expanded')!=='true');
 document.addEventListener('click',e=>{if(!quick.contains(e.target))open(false)});
 document.addEventListener('focusin',e=>{if(!social.contains(e.target))open(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&quick.getAttribute('aria-expanded')==='true'){open(false);quick.focus()}});
})();
