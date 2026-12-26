'use strict';
(()=>{
 const D=window.GS_PRINT_DATA,L=window.GS_PRINT_LOGIC,$=id=>document.getElementById(id),main=$('contenido'),asset=n=>'assets/'+n;
 const storageKey='gs.print.cart.v1',reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const routes={inicio:'Inicio',catalogo:'Catálogo',personaliza:'Personaliza',servicios:'Servicios',contacto:'Contacto'};
 const icon=(name)=>{
   const paths={arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',up:'<path d="M7 17 17 7M7 7h10v10"/>',left:'<path d="M20 12H5m6 6-6-6 6-6"/>',play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14M15 5v14"/>',pin:'<path d="M20 10c0 4.6-8 11-8 11S4 14.6 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',bag:'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',chat:'<path d="M20 11.5a8 8 0 0 1-12.4 6.7L3 20l1.5-4.6A8 8 0 1 1 20 11.5Z"/>',check:'<path d="m5 12 4 4L19 6"/>'};
   return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.arrow)+'</svg>';
 };
 const colorOf=name=>D.colors.find(c=>c.name===name);
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const button=(cls,text,aria)=>{const b=el('button',cls,text);b.type='button';if(aria)b.setAttribute('aria-label',aria);return b};
 const go=(route,category)=>'#'+route+(category&&category!=='todo'?'?categoria='+category:'');
 const photo=(src,alt,cls='')=>'<img class="'+cls+'" src="'+asset(src)+'" alt="'+alt+'" loading="lazy" decoding="async">';
 const link=(href,text,cls='button ink')=>'<a class="'+cls+'" href="'+href+'">'+text+' '+icon('up')+'</a>';
 const external=(href,text,cls='button ink')=>'<a class="'+cls+'" target="_blank" rel="noopener" href="'+href+'">'+text+' '+icon('up')+'</a>';
 const railControls=id=>'<div class="rail-controls"><button class="icon-button" type="button" data-scroll-rail="'+id+'" data-dir="-1" aria-label="Anterior">'+icon('left')+'</button><button class="icon-button" type="button" data-scroll-rail="'+id+'" data-dir="1" aria-label="Siguiente">'+icon('arrow')+'</button></div>';
 function options(select,values){select.replaceChildren(...values.map(v=>{const o=el('option','',v.name||v);o.value=v.value||v.name||v;return o}));}
 function reveal(root=main){if(!('IntersectionObserver'in window)||reduce.matches)return;const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}},{threshold:.08});root.querySelectorAll('.reveal').forEach((e,i)=>{e.style.setProperty('--delay',Math.min(i%4,3)*55+'ms');observer.observe(e)});return observer}
 let observer,heroTimer,currentRoute='',currentCategory='todo';
 const nav=$('site-nav'),menuBtn=$('menu-toggle');
 function closeMenu(restore=false){nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-label','Abrir menú');if(restore)menuBtn.focus()}
 menuBtn.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});
 document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menuBtn.contains(e.target))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))closeMenu(true)});
 document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView()});

 let cart=[];
 try{cart=L.normalize(D,JSON.parse(localStorage.getItem(storageKey)||'[]'))}catch{}
 function save(){try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}}
 save(); // aplica la migración incluso antes de agregar un producto.
 const toggle=$('cart-toggle'),cartDialog=$('cart-dialog'),productDialog=$('product-dialog');
 let toastTimer;
 function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
 function syncDock(bounce=false){
   const n=L.count(cart);$('dock-label').textContent=n?'Carrito':'WhatsApp';$('wa-icon').hidden=!!n;$('bag-icon').hidden=!n;$('cart-count').hidden=!n;$('cart-count').textContent=n;
   toggle.setAttribute('aria-label',n?'Abrir carrito, '+n+' artículos':'Abrir WhatsApp');toggle.setAttribute('aria-haspopup',n?'dialog':'false');
   if(bounce&&!reduce.matches){toggle.classList.remove('bounce');void toggle.offsetWidth;toggle.classList.add('bounce')}
 }
 function updateCart(next,focus,bounce=false){cart=next;save();syncDock(bounce);if(cartDialog.open){if(cart.length)renderCart(focus);else{closeAnimated(cartDialog);toast('Carrito vacío')}}}
 syncDock();
 window.addEventListener('storage',e=>{if(e.key===storageKey){try{cart=L.normalize(D,JSON.parse(e.newValue||'[]'));syncDock();if(cartDialog.open){if(cart.length)renderCart();else cartDialog.close()}}catch{}}});
 function closeAnimated(dialog,after){
   if(!dialog.open){after?.();return}
   if(dialog.classList.contains('closing'))return;
   const done=()=>{dialog.classList.remove('closing');if(dialog.open)dialog.close();after?.()};
   if(reduce.matches){done();return}
   dialog.classList.add('closing');setTimeout(done,170);
 }
 function closeOnBackdrop(dialog){dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeAnimated(dialog)});dialog.addEventListener('cancel',e=>{e.preventDefault();closeAnimated(dialog)})}
 closeOnBackdrop(productDialog);closeOnBackdrop(cartDialog);
 $('close-cart').addEventListener('click',()=>closeAnimated(cartDialog));
 cartDialog.addEventListener('close',()=>toggle.focus({preventScroll:true}));
 toggle.addEventListener('click',()=>{if(!cart.length){window.open(L.wa(D),'_blank','noopener');return}renderCart();cartDialog.showModal();$('close-cart').focus()});
 function renderCart(focus){
   const list=$('cart-lines');list.replaceChildren();
   for(const line of cart){
     const p=L.productOf(D,line.productId),row=el('article','cart-line');row.dataset.id=line.id;
     const thumbnail=el('div','cart-thumb');thumbnail.append(productVisual(p,line.color));
     const content=el('div','cart-content'),top=el('div','cart-line-top');top.append(el('h3','',p.name),el('strong','',L.money(L.unitPrice(D,line)*line.quantity)));
     const meta=el('p','cart-meta',line.color+' · Talla '+line.size+' · '+L.money(L.unitPrice(D,line))+' c/u');
     const bottom=el('div','cart-line-bottom'),qty=el('div','quantity');
     const minus=button('','−','Reducir cantidad de '+p.name),plus=button('','+','Aumentar cantidad de '+p.name);minus.dataset.action='minus';plus.dataset.action='plus';minus.disabled=line.quantity<=1;plus.disabled=line.quantity>=999;
     const num=el('output','',String(line.quantity));num.setAttribute('aria-label','Cantidad');
     const change=(n,action)=>updateCart(cart.map(l=>l.id===line.id?{...l,quantity:L.quantity(n)}:l),{id:line.id,action});
     minus.addEventListener('click',()=>change(line.quantity-1,'minus'));plus.addEventListener('click',()=>change(line.quantity+1,'plus'));qty.append(minus,num,plus);
     const remove=button('remove','Eliminar','Eliminar '+p.name);remove.dataset.action='remove';remove.addEventListener('click',()=>updateCart(cart.filter(l=>l.id!==line.id),{action:'remove'}));
     bottom.append(qty,remove);content.append(top,meta,bottom);row.append(thumbnail,content);list.append(row);
   }
   $('cart-total').textContent=L.money(L.total(D,cart));$('send-order').href=L.wa(D,L.message(D,cart));
   if(focus){const same=[...list.children].find(e=>e.dataset.id===focus.id);const target=same?.querySelector('[data-action="'+focus.action+'"]')||list.querySelector('[data-action="remove"]');if(target&&!target.disabled)target.focus();else same?.querySelector('[data-action="plus"]')?.focus()}
 }

 function productVisual(p,color){
   const src=p.photos[color];
   if(src){const img=el('img','product-image');img.src=asset(src);img.alt=p.name+' en '+color;img.decoding='async';return img}
   if(p.tintBase){
     const frame=el('span','tint-figure');frame.style.setProperty('--tint',colorOf(color).hex);frame.style.setProperty('--mask-image','url("'+asset(p.tintBase)+'")');frame.setAttribute('role','img');frame.setAttribute('aria-label',p.name+', color '+color+' aproximado');
     const img=el('img','tint-texture');img.src=asset(p.tintBase);img.alt='';frame.append(img);return frame;
   }
   const swatch=el('span','fallback-swatch');swatch.style.background=colorOf(color).hex;swatch.setAttribute('role','img');swatch.setAttribute('aria-label','Muestra de '+color);return swatch;
 }
 function createCard(p){
   const article=el('article','product-card reveal');article.dataset.product=p.id;
   const trigger=button('product-trigger','', 'Elegir '+p.name);
   trigger.id='product-'+p.id;trigger.setAttribute('aria-haspopup','dialog');
   const stage=el('span','card-stage');stage.dataset.product=p.id;const img=productVisual(p,p.defaultColor);if(img.tagName==='IMG')img.loading='lazy';stage.append(img);
   const body=el('span','card-body'),head=el('span','card-name',p.name),price=el('strong','card-price',L.money(p.price));
   const dots=el('span','color-dots');dots.setAttribute('aria-label',p.colors.length+' colores disponibles para consultar');
   p.colors.slice(0,4).forEach(name=>{const dot=el('span','color-dot');dot.style.background=colorOf(name).hex;dot.title=name;dot.setAttribute('aria-hidden','true');dots.append(dot)});
   if(p.colors.length>4)dots.append(el('span','more-colors','+'+(p.colors.length-4)));
   const choose=el('span','choose','Elegir');choose.insertAdjacentHTML('beforeend',icon('arrow'));
   body.append(head,price,dots,choose);trigger.append(stage,body);article.append(trigger);trigger.addEventListener('click',()=>openProduct(p,trigger));return article;
 }
 function fillCards(container,products){container.replaceChildren(...products.map(createCard))}
 let selected=null,origin=null,pColor='',pSize='',pQty=1;
 function setColor(color){
   pColor=color;$('modal-color-label').textContent='Color: '+color;
   for(const b of $('modal-colors').children)b.setAttribute('aria-pressed',String(b.dataset.color===color));
   $('modal-photo').replaceChildren(productVisual(selected,color));$('modal-photo').classList.remove('photo-swap');void $('modal-photo').offsetWidth;$('modal-photo').classList.add('photo-swap');
   $('modal-color-note').hidden=!!selected.photos[color];
 }
 function setSize(size){pSize=size;$('modal-size-label').textContent='Talla: '+size;for(const b of $('modal-sizes').children)b.setAttribute('aria-pressed',String(b.dataset.size===size))}
 function setQty(q){pQty=L.quantity(q);$('modal-qty').textContent=pQty;$('modal-minus').disabled=pQty<=1;$('modal-plus').disabled=pQty>=999;$('modal-subtotal').textContent=L.money(selected.price*pQty)}
 function openProduct(p,source){
   selected=p;origin=source;$('modal-title').textContent=p.name;$('modal-description').textContent=p.description;$('modal-price').textContent=L.money(p.price);
   $('modal-colors').replaceChildren(...p.colors.map(name=>{const b=button('swatch','',name);b.title=name;b.dataset.color=name;b.style.setProperty('--swatch',colorOf(name).hex);b.addEventListener('click',()=>setColor(name));return b}));
   $('modal-sizes').replaceChildren(...D.sizes.map(size=>{const b=button('size-button',size,'Talla '+size);b.dataset.size=size;b.addEventListener('click',()=>setSize(size));return b}));
   setColor(p.defaultColor);setSize(D.sizes[1]);setQty(1);productDialog.showModal();$('close-product').focus();
 }
 $('modal-minus').addEventListener('click',()=>setQty(pQty-1));$('modal-plus').addEventListener('click',()=>setQty(pQty+1));
 $('close-product').addEventListener('click',()=>closeAnimated(productDialog));
 productDialog.addEventListener('close',()=>{if(origin?.isConnected)origin.focus({preventScroll:true});else main.focus({preventScroll:true});origin=null});
 function flyToCart(start,visual){
   if(reduce.matches)return;
   const end=toggle.getBoundingClientRect(),fly=el('div','flyer');fly.setAttribute('aria-hidden','true');fly.append(visual);
   Object.assign(fly.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px'});document.body.append(fly);
   const dx=end.left+end.width/2-(start.left+start.width/2),dy=end.top+end.height/2-(start.top+start.height/2);
   requestAnimationFrame(()=>{requestAnimationFrame(()=>{fly.style.transform='translate('+dx+'px,'+dy+'px) scale(.13) rotate(-10deg)';fly.style.opacity='0.1'})});
   setTimeout(()=>{fly.remove();syncDock(true)},570);
 }
 $('modal-add').addEventListener('click',()=>{
   if(!selected)return;const start=$('modal-photo').getBoundingClientRect(),visual=productVisual(selected,pColor);
   updateCart(L.add(cart,{productId:selected.id,color:pColor,size:pSize,quantity:pQty}),null,true);
   closeAnimated(productDialog,()=>{flyToCart(start,visual);toast('Agregado al carrito · '+L.count(cart)+' artículos')});
 });

 const slides=[
   {className:'gold-bg',first:'OVERSIZE',last:'PREMIUM.',detail:'Algodón Jersey, múltiples colores y corte oversize.',image:'tee-cutout.webp',alt:'Franela oversize negra de la publicación original',category:'franelas',label:'Ver franelas',kind:'isolated'},
   {className:'lila-bg',first:'HOODIES',last:'TERRY.',detail:'Descubre la comodidad del algodón terry.',image:'hoodie-crema.webp',alt:'Detalle del hoodie crema de Galicia Studio',category:'hoodies',label:'Ver hoodies',kind:'editorial'},
   {className:'red-bg',first:'DISEÑOS',last:'FERRARI.',detail:'Una de nuestras colecciones estampadas.',image:'hero-v12.webp',alt:'Franela negra con estampado de Ferrari',category:'disenos',label:'Ver diseños',kind:'editorial'}
 ];
 function renderHome(){
   main.innerHTML='<section id="campaign" class="campaign gold-bg" aria-label="Selección de Galicia Studio"><div class="wrap campaign-inner"><div class="campaign-copy"><h1 id="campaign-title"><span>OVERSIZE</span><span>PREMIUM.</span></h1><p id="campaign-detail"></p><div class="campaign-actions"><a id="campaign-link" class="button ink" href="#catalogo?categoria=franelas">Ver franelas</a><a class="text-link" href="#catalogo">Ver catálogo '+icon('arrow')+'</a></div></div><div class="campaign-visual isolated" id="campaign-visual"><img id="campaign-image" src="assets/tee-cutout.webp" alt="Franela oversize negra"></div><div class="slide-controls"><button class="icon-button" id="hero-play" type="button" aria-label="Pausar portada">'+icon('pause')+'</button><button class="icon-button" id="hero-prev" type="button" aria-label="Anterior">'+icon('left')+'</button><span id="slide-count" aria-live="polite">1 / 3</span><button class="icon-button" id="hero-next" type="button" aria-label="Siguiente">'+icon('arrow')+'</button></div></div></section>'+
   '<div class="ribbon" aria-label="Categorías y servicios"><div class="ribbon-window"><div class="ribbon-track" id="ribbon-track">'+[0,1].map(i=>'<div class="ribbon-set" '+(i?'aria-hidden="true"':'')+'>'+[['Franelas','#catalogo?categoria=franelas'],['Hoodies','#catalogo?categoria=hoodies'],['Grabado láser','#servicios'],['Al mayor','#servicios?tipo=mayor']].map(([t,h])=>'<a '+(i?'tabindex="-1"':'')+' href="'+h+'">'+t+'</a><span aria-hidden="true">✳</span>').join('')+'</div>').join('')+'</div></div><button class="ribbon-pause icon-button" type="button" id="ribbon-pause" aria-label="Pausar franja" aria-pressed="false">'+icon('pause')+'</button></div>'+
   '<section class="section cream-bg"><div class="wrap"><div class="section-head"><h2>Compra por categoría.</h2>'+link('#catalogo','Ver todo','text-link')+'</div><div class="category-grid reveal">'+
   '<a class="category-tile cat-franelas gold-bg" href="#catalogo?categoria=franelas"><div><h3>Franelas</h3><span>Ver colección '+icon('up')+'</span></div>'+photo('tee-cutout.webp','Franela oversize negra')+'</a>'+
   '<a class="category-tile cat-hoodies lila-bg" href="#catalogo?categoria=hoodies"><div><h3>Hoodies</h3><span>Ver colección '+icon('up')+'</span></div>'+photo('hoodie-crema.webp','Detalle de hoodie crema')+'</a>'+
   '<a class="category-tile cat-disenos red-bg" href="#catalogo?categoria=disenos"><div><h3>Diseños</h3><span>Ver colección '+icon('up')+'</span></div>'+photo('hero-v12.webp','Diseño Ferrari')+'</a></div></div></section>'+
   '<section class="section cream-bg featured-section"><div class="wrap"><div class="section-head"><div><h2>Destacados.</h2><p class="price-note">Precios de ejemplo</p></div>'+railControls('featured-grid')+'</div><div id="featured-grid" class="product-grid product-rail"></div></div></section>'+
   '<section class="section navy-bg work-section"><div class="wrap"><div class="section-head"><div><h2>Trabajos realizados.</h2><p>Estampados y personalizados de nuestras publicaciones.</p></div>'+railControls('work-rail')+'</div><div class="work-rail" id="work-rail">'+D.works.map((w,i)=>'<figure class="work-card reveal">'+photo(w.src,w.alt)+'<figcaption>'+w.label+'</figcaption></figure>').join('')+'</div><a href="#personaliza" class="button cream">Personaliza tu prenda '+icon('up')+'</a></div></section>'+
   '<section class="section lila-bg"><div class="wrap order-spread"><div class="reveal"><h2>Así de fácil.</h2><p>Arma tu pedido y termina la compra directamente con nosotros.</p><a href="#catalogo" class="button ink">Explorar catálogo '+icon('up')+'</a></div><ol class="steps reveal"><li><span class="step-icon">'+icon('bag')+'</span><div><h3>Elige</h3><p>Selecciona prenda, color, talla y cantidad.</p></div></li><li><span class="step-icon">'+icon('chat')+'</span><div><h3>Envía</h3><p>Comparte el pedido por WhatsApp.</p></div></li><li><span class="step-icon">'+icon('check')+'</span><div><h3>Coordina</h3><p>Confirma disponibilidad, precio y entrega.</p></div></li></ol></div></section>'+
   localSection();
   fillCards($('featured-grid'),D.products);initHero();initRibbon();
 }
 function localSection(){return '<section class="section gold-bg"><div class="wrap local-spread reveal"><div><h2>En Maracaibo.</h2><p class="local-address">'+icon('pin')+' Venezuela</p><p>Consulta el horario y disponibilidad por WhatsApp.</p><div class="action-row">'+external(D.map,'Galicia Studio')+link('#contacto','Contacto','outline-link')+'</div></div><div class="local-photo">'+photo('work-marabu.webp','Franelas personalizadas fotografiadas en el local')+'</div></div></section>'}
 function initHero(){
   let index=0,playing=!reduce.matches,hover=false;
   const campaign=$('campaign'),show=(i)=>{index=(i+slides.length)%slides.length;const s=slides[index];campaign.className='campaign '+s.className;$('campaign-title').innerHTML='<span>'+s.first+'</span><span>'+s.last+'</span>';$('campaign-detail').textContent=s.detail;$('campaign-link').href=go('catalogo',s.category);$('campaign-link').innerHTML=s.label+' '+icon('up');$('campaign-image').src=asset(s.image);$('campaign-image').alt=s.alt;$('campaign-visual').className='campaign-visual '+s.kind;$('slide-count').textContent=(index+1)+' / '+slides.length;campaign.classList.remove('campaign-enter');void campaign.offsetWidth;campaign.classList.add('campaign-enter')};
   function updatePlay(){const b=$('hero-play');b.innerHTML=icon(playing?'pause':'play');b.setAttribute('aria-label',playing?'Pausar portada':'Reproducir portada');$('slide-count').setAttribute('aria-live',playing?'off':'polite')}
   $('hero-prev').onclick=()=>{show(index-1)};$('hero-next').onclick=()=>{show(index+1)};$('hero-play').onclick=()=>{playing=!playing;updatePlay()};
   campaign.addEventListener('pointerenter',()=>{hover=true});campaign.addEventListener('pointerleave',()=>{hover=false});
   campaign.addEventListener('focusin',()=>{hover=true});campaign.addEventListener('focusout',e=>{if(!campaign.contains(e.relatedTarget))hover=false});
   show(0);updatePlay();heroTimer=setInterval(()=>{if(playing&&!hover&&!document.hidden&&currentRoute==='inicio')show(index+1)},6500);
 }
 function initRibbon(){
   const track=$('ribbon-track'),pause=$('ribbon-pause');let paused=reduce.matches;
   function sync(){track.classList.toggle('paused',paused);pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Reproducir franja':'Pausar franja');pause.innerHTML=icon(paused?'play':'pause')}
   pause.addEventListener('click',()=>{paused=!paused;sync()});sync();
 }
 function renderCatalog(category){
   const found=D.categories.find(c=>c.id===category);category=found?category:'todo';currentCategory=category;
   main.innerHTML='<section class="page-intro gold-bg"><div class="wrap"><h1>Catálogo.</h1><p>Elige tu prenda, color y talla.</p></div></section><section class="section cream-bg catalog-content"><div class="wrap"><div class="catalog-toolbar"><div class="filters" role="group" aria-label="Filtrar por categoría">'+D.categories.map(c=>'<button type="button" class="filter '+(c.id===category?'active':'')+'" data-category="'+c.id+'" aria-pressed="'+(c.id===category)+'">'+c.label+'</button>').join('')+'</div><p class="price-note">Precios de ejemplo</p></div><div id="catalog-grid" class="product-grid"></div></div></section>';
   fillCards($('catalog-grid'),category==='todo'?D.products:D.products.filter(p=>p.category===category));
   main.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{location.hash=go('catalogo',b.dataset.category)}));
 }
 function workMosaic(){return '<div class="work-mosaic"><figure class="mosaic-main reveal">'+photo('work-marabu.webp','Franelas de Marabú Design')+'<figcaption>Franelas para marcas</figcaption></figure><figure class="reveal">'+photo('mayor.webp','Polo estampado para un negocio')+'<figcaption>Uniformes personalizados</figcaption></figure><figure class="reveal">'+photo('work-luister4.webp','Diseño publicado de Luister La Voz')+'<figcaption>Diseños estampados</figcaption></figure></div>'}
 function renderCustom(){
   main.innerHTML='<section class="page-intro lila-bg"><div class="wrap"><h1>Personaliza.</h1><p>Tu idea, tu prenda. Cuéntanos qué quieres hacer.</p></div></section><section class="section cream-bg"><div class="wrap personal-spread"><div><h2>Trabajos realizados.</h2>'+workMosaic()+'</div><form id="custom-form" class="form-card reveal"><h2>Cuéntanos tu idea.</h2><div class="form-grid"><label>Prenda<select id="custom-product" required></select></label><label>Color<select id="custom-color" required></select></label><label>Talla<select id="custom-size" required></select></label><label>Cantidad<input id="custom-qty" type="number" min="1" max="999" value="1" required inputmode="numeric"></label></div><label>¿Qué te gustaría imprimir?<textarea id="custom-idea" rows="4" placeholder="Ej. Logo de mi negocio, nombre o un diseño propio" maxlength="600" required></textarea></label><p>Envíanos tu diseño directamente en el chat de WhatsApp para revisarlo y cotizarlo.</p><button class="button ink" type="submit">Consultar por WhatsApp '+icon('up')+'</button></form></div></section><section class="section red-bg"><div class="wrap"><div class="section-head"><h2>Diseños publicados.</h2>'+railControls('design-rail')+'</div><div id="design-rail" class="design-rail">'+[['luister-negro.webp','Luister La Voz, negro'],['luister-blanco.webp','Luister La Voz, blanco'],['work-luister3.webp','Luister La Voz, otro diseño'],['work-luister5.webp','Luister La Voz, diseño en blanco']].map(([src,alt])=>'<figure class="design-card">'+photo(src,alt)+'</figure>').join('')+'</div></div></section>';
   const cp=$('custom-product'),cc=$('custom-color'),cs=$('custom-size');options(cp,D.products.filter(p=>['oversize','hoodie'].includes(p.id)).map(p=>({name:p.name,value:p.id})));options(cs,D.sizes);cs.value='M';
   function refresh(){const p=L.productOf(D,cp.value),old=cc.value;options(cc,p.colors);cc.value=p.colors.includes(old)?old:p.defaultColor}
   cp.addEventListener('change',refresh);refresh();
   $('custom-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;const msg=L.customMessage({product:L.productOf(D,cp.value).name,color:cc.value,size:cs.value,quantity:L.quantity($('custom-qty').value),idea:$('custom-idea').value.trim()});window.open(L.wa(D,msg),'_blank','noopener')});
 }
 function renderServices(type){
   main.innerHTML='<section class="page-intro navy-bg"><div class="wrap"><h1>Servicios.</h1><p>Grabado láser y pedidos al mayor en Maracaibo.</p></div></section><section class="section red-bg" id="laser"><div class="wrap service-spread"><div class="service-copy reveal"><h2>Grabado láser.</h2><p>Personaliza termos y otros objetos con nombres, logos o diseños.</p><p><strong>Tiempo aproximado: 1 hora.</strong> Sujeto a confirmación.</p>'+external(L.wa(D,'¡Hola, Galicia Studio! Estoy probando la demo de estampados. Quisiera consultar sobre el grabado láser.'),'Consultar grabado')+'<div class="laser-gallery"><figure>'+photo('laser-nombre.webp','Termo blanco grabado con un nombre')+'<figcaption>Grabado de nombre</figcaption></figure><figure>'+photo('laser-oscuro.webp','Termo negro grabado')+'<figcaption>Grabado en termo</figcaption></figure></div></div><figure class="video-frame reveal"><video controls playsinline preload="none" poster="assets/laser.webp" aria-label="Video del proceso de grabado láser"><source src="assets/laser-proceso.mp4" type="video/mp4"></video><figcaption>Proceso de grabado publicado por Galicia Studio.</figcaption></figure></div></section>'+
   '<section class="section cream-bg" id="mayor"><div class="wrap service-spread"><div class="service-copy reveal"><h2>Al mayor.</h2><p>Uniformes, eventos y negocios. Solicita una cotización según la cantidad y el diseño.</p><div class="mayor-gallery"><figure>'+photo('work-marabu.webp','Franelas personalizadas para un negocio')+'</figure><figure class="video-frame"><video controls playsinline preload="none" poster="assets/mayor.webp" aria-label="Video de uniformes personalizados"><source src="assets/uniformes-v12.mp4" type="video/mp4"></video></figure></div></div><form id="wholesale-form" class="form-card reveal"><h2>Cotiza tu pedido.</h2><label>¿Qué necesitas?<textarea id="wholesale-need" rows="4" placeholder="Ej. 25 franelas con el logo de mi negocio" required maxlength="500"></textarea></label><label>Cantidad de prendas<input id="wholesale-qty" type="number" min="1" max="99999" placeholder="25" required inputmode="numeric"></label><label>¿Para cuándo lo necesitas?<input type="date" id="wholesale-date" required></label><button class="button ink" type="submit">Consultar por WhatsApp '+icon('up')+'</button></form></div></section>';
   $('wholesale-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;const [y,m,d]=$('wholesale-date').value.split('-');const msg=['¡Hola, Galicia Studio! Estoy probando la demo de estampados. Quisiera cotizar un pedido al mayor.','Necesito: '+$('wholesale-need').value.trim(),'Cantidad: '+$('wholesale-qty').value,'Fecha requerida: '+d+'/'+m+'/'+y,'¿Me confirman disponibilidad y presupuesto?'].join('\n');window.open(L.wa(D,msg),'_blank','noopener')});
   if(type==='mayor')requestAnimationFrame(()=>$('mayor')?.scrollIntoView({block:'start'}));
 }
 function renderContact(){
   main.innerHTML='<section class="page-intro gold-bg"><div class="wrap"><h1>Contacto.</h1><p>Hablemos de tu proyecto.</p></div></section><section class="section cream-bg"><div class="wrap contact-spread"><div class="contact-brand">'+photo('studio.svg','Logotipo de Galicia Studio')+'</div><div><h2>Escríbenos.</h2><p class="local-address">'+icon('pin')+' Maracaibo, Venezuela</p><p>Consulta los detalles con Galicia Studio.</p>'+external(D.map,'Galicia Studio')+'<div class="contact-links"><a href="'+D.instagram+'" target="_blank" rel="noopener"><span><strong>Instagram</strong><br>@galiciastud.io</span>'+icon('up')+'</a><a href="'+L.wa(D)+'" target="_blank" rel="noopener"><span><strong>WhatsApp</strong><br>+58 422 111 8407</span>'+icon('up')+'</a></div></div></div></section>';
 }
 function route(){
   clearInterval(heroTimer);observer?.disconnect();closeMenu();
   if(productDialog.open)productDialog.close();if(cartDialog.open)cartDialog.close();
   const [nameRaw,query='']=(location.hash.slice(1)||'inicio').split('?');const name=routes[nameRaw]?nameRaw:'inicio',params=new URLSearchParams(query),category=params.get('categoria')||'todo';
   const changed=currentRoute!==name;currentRoute=name;document.title='Galicia Studio | '+routes[name];nav.querySelectorAll('a[data-route]').forEach(a=>{if(a.dataset.route===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
   if(name==='inicio')renderHome();else if(name==='catalogo')renderCatalog(category);else if(name==='personaliza')renderCustom();else if(name==='servicios')renderServices(params.get('tipo'));else renderContact();
   observer=reveal();
   if(changed){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}
   else if(name==='catalogo'){window.scrollTo({top:0,behavior:'instant'});main.querySelector('.filter.active')?.focus({preventScroll:true})}
 }
 main.addEventListener('click',e=>{
   const b=e.target.closest('[data-scroll-rail]');if(!b)return;const rail=$(b.dataset.scrollRail);rail?.scrollBy({left:Number(b.dataset.dir)*Math.max(160,rail.clientWidth*.8),behavior:reduce.matches?'instant':'smooth'});
 });
 window.addEventListener('hashchange',route);route();
})();
