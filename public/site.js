const compact=matchMedia('(max-width:1040px), (max-height:540px)');
const $=id=>document.getElementById(id);
const works=[
 {id:'soy-altar',name:'Soy Altar',cat:'Música / Sitio oficial',url:'soyaltar.com',brief:'Del anuncio de un encuentro a escuchar la música del ministerio.',need:'Quien llegaba por una invitación necesitaba encontrar la fecha del encuentro. Después del evento, ese mismo enlace debía seguir siendo útil.',solution:'La portada reúne el encuentro y su contenido posterior. Cada canción tiene acceso directo a las plataformas de escucha y la sección Ministerio presenta a los integrantes.',promo:'Dgp64BkPayx'},
 {id:'lifes-gym',name:'Life’s Gym',cat:'Fitness / Sitio comercial',url:'lifesgym.fit',brief:'Elegir un plan y consultar la inscripción desde el teléfono.',need:'Antes de visitar el gimnasio, las personas quieren saber cuánto cuesta entrenar, cómo son las instalaciones y dónde queda la sede.',solution:'La web presenta las modalidades de entrenamiento, organiza los planes por duración y conecta la consulta con WhatsApp. Las fotos y la ubicación ayudan a preparar la primera visita.'},
 {id:'constructora-ld',name:'Constructora LD',cat:'Construcción / Sitio corporativo',url:'constructorald.com',brief:'De una obra comercial en Maracaibo a una solicitud de presupuesto.',need:'Un potencial cliente necesita comprobar qué tipo de obra ejecuta la constructora y conocer su experiencia antes de solicitar un presupuesto.',solution:'Separamos construcción y revestimientos, explicamos la metodología y presentamos la adecuación de El Tijerazo en el Sambil Maracaibo. El visitante puede consultar por una obra similar desde el sitio.',promo:'Dgy0_5ZARJY'},
 {id:'desloque-party',name:'Desloque',cat:'Eventos / Web y app privada',url:'desloque-web.vercel.app',app:'https://desloque.vercel.app/',cover:'media/desloque-party.svg',brief:'Un álbum privado que los invitados construyen juntos desde el teléfono.',need:'Después de una boda, un viaje o un concierto, los recuerdos quedan repartidos entre varios teléfonos. Desloque reúne las fotos, los videos y las conversaciones en un espacio al que se entra por invitación.'}
];
const panel=$('panel');
const covers=works.map(w=>w.cover||'media/'+w.id+'-reel.webp');
const external=(link,text,cls='line')=>'<a class="'+cls+'" href="'+link+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
const contact=text=>'https://wa.me/584221118407?text='+encodeURIComponent('Hola Israel, '+text);
const stories=[
 {tone:'#eda86b',title:'Un mismo enlace antes y después del encuentro.',info:'El encuentro Live Íntimo marcó el ritmo de la página. Antes de la fecha, el contador daba contexto a la invitación. Después, el mismo espacio permitió ver el video sin cambiar el enlace que ya circulaba.',detail:'La fotografía ocupa la portada y sitúa a los integrantes al frente. Las canciones Pedro y En la Cruz tienen sus propios enlaces de escucha. En móvil, las acciones principales quedan junto al título para evitar que el visitante tenga que recorrer toda la página.',photos:[['soy.png','Inicio en escritorio'],['soym.png','Navegación móvil'],['live.jpg','Pieza del encuentro Live Íntimo'],['cenital.jpg','Fotografía del ministerio']]},
 {tone:'#b3ff29',title:'De la primera visita a elegir un plan.',info:'La navegación se organiza alrededor de una decisión concreta. La persona puede revisar la duración del plan, comparar las alternativas disponibles y consultar la inscripción por WhatsApp sin completar un formulario.',detail:'El contraste de negro y verde acompaña la energía del gimnasio. La transición que descubre los planes separa la presentación del momento de elegir. El plan mensual aparece seleccionado al entrar y las fotos permiten reconocer la sala antes de ir.',photos:[['lifes.mp4','Recorrido de la web · Video sin sonido'],['funcional.webp','Entrenamiento funcional'],['sala.webp','Vista de la sala']]},
 {tone:'#eab829',title:'La experiencia se demuestra con obras.',info:'La adecuación de El Tijerazo en el Sambil Maracaibo sirve como ejemplo para quien evalúa contratar una obra comercial. La página relaciona la experiencia en el local con los servicios que puede solicitar el cliente.',detail:'La estructura distingue construcción y revestimientos. En cada recorrido, el visitante puede conocer qué hace la empresa, revisar cómo trabaja y abrir una solicitud de presupuesto. La versión móvil mantiene los accesos a servicios y contacto cerca del encabezado.',photos:[['ld.png','Inicio en escritorio'],['ldm.png','Vista móvil'],['obra.webp','Adecuación de local comercial'],['local.webp','Interior del local']]},
 {tone:'#c9b9ff',title:'La fiesta termina. El álbum sigue abierto.',info:'La web pública presenta Desloque y permite solicitar un espacio por WhatsApp. Quienes ya tienen una invitación pueden entrar directamente en la aplicación desde el navegador o instalarla en el teléfono.',detail:'Antes del encuentro, el grupo comparte una cuenta atrás. Al llegar la fecha, el reloj cambia y empieza a contar cuánto tiempo ha pasado. Los invitados vuelven al mismo álbum para descubrir lo que otros vieron ese día.',photos:[['desloque-web.jpg','Web pública de Desloque'],['desloque-movil.jpg','Portada móvil y acceso a la app'],['desloque-privacidad.jpg','Espacios por invitación']]}
];
const projectDetails={
 'soy-altar':{
  tools:['Next.js','React','TypeScript','Payload CMS','PostgreSQL','YouTube'],
  features:[
   ['Vistas de YouTube','Cada canción muestra las vistas de su video. Si ha pasado una hora desde la última consulta, la siguiente visita actualiza la cifra. Si YouTube no responde, se mantienen el último dato verificado y su fecha.'],
   ['Panel editorial','El equipo de Soy Altar puede ordenar las canciones, cambiar fotos y actualizar la información del ministerio. Antes de publicar, puede revisar un borrador y recuperar una versión anterior.'],
   ['De la canción al reproductor','Cada tema tiene una página propia que se puede compartir. El visitante elige dónde escucharlo y llega directamente a la canción.']
  ]},
 'lifes-gym':{
  tools:['Astro','TypeScript','Cloudflare Pages','WhatsApp'],
  features:[
   ['Planes por duración','La página abre con el plan mensual seleccionado. Al elegir otra duración, se destaca el plan correspondiente para comparar las opciones en el teléfono.'],
   ['Consulta por WhatsApp','El mensaje incluye el plan elegido. El visitante puede revisarlo antes de enviarlo y el gimnasio sabe qué opción le interesa.'],
   ['Primera visita','Los horarios, las fotos de las instalaciones y el mapa ayudan a elegir cuándo entrenar y cómo llegar a la sede.']
  ]},
 'constructora-ld':{
  tools:['Next.js','React','TypeScript','Vercel','JSON-LD','IndexNow'],
  features:[
   ['Presupuesto guiado','El formulario reúne nombre, servicio, ubicación y descripción de la obra. Con esos datos prepara una solicitud para enviar por WhatsApp o correo.'],
   ['Servicios y obras','Cada servicio tiene su propia página. La ficha de El Tijerazo muestra con fotografías cómo se trabajó en un local comercial del Sambil Maracaibo.'],
   ['Visibilidad en buscadores','El mapa del sitio y los datos estructurados ayudan a identificar la empresa y sus servicios. IndexNow permite avisar a buscadores compatibles cuando cambia una página.']
  ]},
 'desloque-party':{
  tools:['HTML','CSS','JavaScript','React','TypeScript','Vite','Tailwind CSS','Supabase','PostgreSQL','Web Push','Vercel'],
  features:[
   ['App instalable','Cada persona entra con su cuenta y puede cambiar entre los espacios a los que pertenece. Los recuerdos de cada grupo se guardan por separado.'],
   ['Galería compartida','Los invitados suben fotos y videos, descargan los originales y dejan comentarios o reacciones. El collage reúne distintas miradas del encuentro y el grupo puede compartir una frase del día.'],
   ['Avisos en el teléfono','Quien activa las notificaciones recibe un aviso cuando alguien añade una foto. Desde el aviso puede volver al recuerdo compartido.'],
   ['Panel de administración','El equipo revisa las solicitudes de nuevos espacios, las aprueba o rechaza, consulta la actividad y puede desactivar o reactivar cada espacio.']
  ]}
};
function detailSection(id){
 const {features,tools}=projectDetails[id];
 return `<section class="case-details" aria-label="Funciones y tecnologías">
  <div class="case-features">${features.map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>
  <div class="case-tech"><h3>Tecnologías e integraciones</h3><ul>${tools.map(tool=>`<li>${tool}</li>`).join('')}</ul></div>
 </section>`;
}
const labData=[
 {id:'tecnologia',title:'Tecnología',tint:'#ffda00',brief:'Explora la tienda y consulta el panel de administración en modo de solo lectura.',pics:['images/iphone-17-pro-max-silueta.webp','images/control-inalambrico-dualsense-silueta.webp']},
 {id:'personalizados',title:'Estampados',tint:'#ffcd60',brief:'Elige el color, la talla y el diseño de una prenda o cotiza uniformes al mayor.',pics:['assets/hero-v12.webp','assets/colores.webp']},
 {id:'fotografia',title:'Fotografía',tint:'#ff7860',brief:'Explora las sesiones, compara una restauración y prepara una solicitud de presupuesto.',pics:['portada1-v12.webp','portada3-v12.webp']},
 {id:'industrial',title:'Suministros industriales',tint:'#7ebaff',brief:'Busca por referencia entre 398 productos industriales y prepara un pedido por sede.',pics:['hero.jpg','x6180.jpg']}
];
const technologyStore='https://galicia-demo-tecnologia-preview.citrus-elk-6429.chatgpt.site/';
const demoPath=d=>'/lab/'+d.id+'/';
const photo=(d,n)=>'<i aria-hidden="true" class="photo" style="background-image:url('+demoPath(d)+d.pics[n]+')"></i>';
// Keep the canonical URL for sharing, new tabs and crawlers. Normal clicks
// still use the existing animated views and their hash-based history.
const caseLink=id=>'href="/proyectos/'+id+'/" data-view="'+id+'"';
$('works').innerHTML=works.map((w,i)=>'<a '+caseLink(w.id)+' class="project" style="--order:'+i+'"><div class="print"><img loading="lazy" decoding="async" src="'+covers[i]+'" alt="Portada de '+w.name+'"></div><strong>'+w.name+'</strong><span>'+w.cat+'</span><p>'+w.brief+'</p><small>Ver caso completo +</small></a>').join('');
$('demos').innerHTML=labData.map((d,i)=>{
 const style='--order:'+i+';--tint:'+d.tint;
 const body='<div class="duo">'+photo(d,0)+photo(d,1)+'</div><strong>'+d.title+'</strong><p>'+d.brief+'</p>';
 if(d.id!=='tecnologia')return '<a class="sample" href="'+demoPath(d)+'" style="'+style+'">'+body+'<small>Abrir propuesta +</small></a>';
 const external='target="_blank" rel="noopener noreferrer"';
 return `<article class="sample" style="${style};position:relative">
   ${body}
   <div style="display:flex;flex-wrap:wrap;gap:6px 10px;margin-top:.6rem;font-size:.9rem;font-weight:700">
    <a href="${technologyStore}" ${external} style="background:var(--accent);color:#101010;padding:.7rem .85rem">
     <span aria-hidden="true" style="position:absolute;inset:0"></span>Ver tienda ↗</a>
    <a href="${technologyStore}panel/" ${external} aria-label="Ver panel de tecnología en modo de solo lectura" style="position:relative;border:1px solid currentColor;padding:calc(.7rem - 1px) calc(.85rem - 1px)">Ver panel ↗</a>
   </div>
  </article>`;
}).join('');
let shown=0,picture=0;
function gallery(index){
 const photos=stories[shown].photos;
 picture=(index+photos.length)%photos.length;
 const [src,caption]=photos[picture];
 $('context').textContent=caption;
 $('inside').innerHTML='<div class="viewer">'+(src.endsWith('mp4')?'<video src="cases/'+src+'" controls autoplay playsinline muted></video>':'<img src="cases/'+src+'" alt="'+caption+'">')+'</div><div class="bar"><button id="previous">Anterior</button><span aria-live="polite">'+(picture+1)+' / '+photos.length+'</span><button id="following">Siguiente</button></div>';
 $('previous').onclick=()=>{gallery(picture-1);$('previous').focus()};$('following').onclick=()=>{gallery(picture+1);$('following').focus()};
 if(!panel.open)panel.showModal()
}
panel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();gallery(picture+(e.key==='ArrowLeft'?-1:1))}};
$('close').onclick=()=>panel.close();panel.onclose=()=>$('inside').replaceChildren();panel.onclick=e=>{if(e.target===panel)panel.close()};
function showWork(i){
 shown=i;
 const d=works[i],s=stories[i],next=works[(i+1)%works.length];
 $('caso').style.setProperty('--tone',s.tone);
 $('caso').innerHTML='<a class="back" href="/proyectos/" data-view="proyectos">Todos los proyectos</a><section class="introcase"><div><small>'+d.cat+'</small><h2>'+d.name+'<em>.</em></h2><p>'+d.need+'</p><div class="actions">'+external('https://'+d.url,d.app?'Ver la web ↗':'Visitar '+d.url,'talk')+(d.app?external(d.app,'Abrir la app ↗','app-link'):'')+(d.promo?external('https://www.instagram.com/reel/'+d.promo+'/','Ver reel'):'')+'</div></div><img src="'+covers[i]+'" alt="Portada de '+d.name+'"></section><section class="editorial"><small>'+(d.app?'Web y aplicación instalable':'Diseño y desarrollo web')+'</small><h3>'+s.title+'</h3><div><p>'+s.info+'</p><p>'+s.detail+'</p></div></section>'+detailSection(d.id)+'<section class="casegrid"  aria-label="Imágenes y videos del proyecto">'+s.photos.map(([src,caption],n)=>'<figure>'+(src.endsWith('.mp4')?'<video src="cases/'+src+'#t=0.4" controls muted playsinline preload="metadata" aria-label="'+caption+'"></video>':'<button aria-label="Ampliar '+caption+'" data-photo="'+n+'"><img loading="lazy" decoding="async" src="cases/'+src+'" alt="'+caption+'"></button>')+'<figcaption>'+caption+'</figcaption></figure>').join('')+'</section><div class="trail">'+external(contact('me interesa un proyecto similar a '+d.name+'. ¿Podemos conversar?'),'Quiero algo similar','talk')+'<a '+caseLink(next.id)+'>Siguiente caso · '+next.name+'</a></div>';
 $('caso').querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>gallery(+b.dataset.photo))
}
// Preserve links from existing bilingual case studies and old campaigns.
const anchors=new Map([['#work','#proyectos'],['#contact','#contacto'],['#about','#contacto'],['#home','#inicio'],['#services','#servicios']]);
const homeTitle=document.title;
const paths=['inicio','proyectos','lab','en-desarrollo','caso'];
let active='';
function route(){
 if(anchors.has(location.hash))history.replaceState(history.state,"",anchors.get(location.hash));
 const key=location.hash.slice(1),w=works.findIndex(x=>x.id===key),i=labData.findIndex(x=>x.id===key);
 if(i>=0){location.replace(key==='tecnologia'?technologyStore:demoPath(labData[i]));return}
 const dest=w>=0?'caso':paths.slice(0,4).includes(key)?key:'inicio';
 panel.close();
 if(active&&!compact.matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('wipe').animate([{transform:'scaleY(1)',transformOrigin:'top'},{transform:'scaleY(0)',transformOrigin:'top'}],{duration:430,easing:'cubic-bezier(.67,0,.18,1)'});
 const section=['servicios','contacto','portafolio'].includes(key)?$(key):null;
 paths.forEach(k=>$(k).hidden=k!==dest);
 for(const a of document.querySelectorAll('header a'))a.toggleAttribute('data-active',(a.dataset.view||a.hash.slice(1))===(w>=0?'proyectos':section?key:dest));
 if(dest!=='caso')$('caso').replaceChildren();

 if(w>=0)showWork(w);
 document.title=dest==='inicio'?homeTitle:'Galicia Studio — '+(w>=0?works[w].name:['Diseño web y software','Proyectos','Lab','En desarrollo'][paths.indexOf(dest)]);
 if(section && window.goToScene)window.goToScene(key);
 else if(section)section.scrollIntoView({block:'start',behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
 active=dest;window.dispatchEvent(new Event('viewchange'))
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-view],a[href^="#"]');
 if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(link.dataset.view){
   e.preventDefault();
   const hash='#'+link.dataset.view;
   if(location.hash===hash)route();
   else location.hash=hash;
   return
 }
 if(link.hash==='#arriba'||link.hash==='#contacto'){
   e.preventDefault();
   const target=link.hash==='#arriba'?document.body:$('contacto');
   target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   return
 }
 if(link.hash!==location.hash)return;
 e.preventDefault();route()
});
history.scrollRestoration='manual';window.addEventListener('hashchange',route);route();
let firstTouch=null;
$('inside').addEventListener('touchstart',e=>{firstTouch=e.target.tagName==='IMG'?e.touches[0].clientX:null},{passive:true});
$('inside').addEventListener('touchend',e=>{if(firstTouch==null)return;const shift=firstTouch-e.changedTouches[0].clientX;if(Math.abs(shift)>55)gallery(picture+Math.sign(shift));firstTouch=null},{passive:true});

// Each preview is one link. Only advance while in view, without live announcements.
const still=matchMedia('(prefers-reduced-motion: reduce)');
for(const reel of document.querySelectorAll('.showreel')){
 const slides=Array.from(reel.children);
 let index=0,timer,visible=false;
 function schedule(){
   clearInterval(timer);
   if(!visible||document.hidden||still.matches||panel.open||reel.closest('[inert]'))return;
   timer=setInterval(()=>{
     slides[index].classList.remove('current');
     index=(index+1)%slides.length;
     slides[index].classList.add('current')
   },reel.closest('.proyectos')?4400:3900)
 }
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.05}).observe(reel)
 }else{visible=true;schedule()}
 window.addEventListener('scenechange',schedule);
 document.addEventListener('visibilitychange',schedule);
 still.addEventListener('change',schedule)
}
