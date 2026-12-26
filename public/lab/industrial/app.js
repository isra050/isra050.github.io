
const $=s=>document.getElementById(s),offices=[['Maracaibo','4221118407','proyectos@galiciastudio.com'],['Valencia','4221118407','proyectos@galiciastudio.com'],['Caracas','4221118407','proyectos@galiciastudio.com'],['Lechería','4221118407','proyectos@galiciastudio.com']]
offices.forEach(([n,t,e],i)=>{$('city').add(new Option(n,i));$('branches')?.insertAdjacentHTML('beforeend','<article id="'+n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()+'"><h3>'+n+'</h3><a href="tel:+58'+t+'">+58 '+t.slice(0,3)+' '+t.slice(3)+'</a><a href="mailto:'+e+'">'+e+'</a>'+(i?'':'<a href="https://galiciastudio.com">Galicia Studio</a>')+'<button onclick="branch('+i+')">Comprar en esta sede</button></article>')})
if($('intro')){
const intro=$('intro')
intro.onplay=()=>$('pause').textContent='Pausar video'
intro.onpause=()=>$('pause').textContent='Reproducir'
$('pause').onclick=()=>intro.paused?intro.play():intro.pause()
if(!matchMedia('(prefers-reduced-motion: reduce), (max-width:760px)').matches)intro.play().catch(()=>{})

}
const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');obs.unobserve(e.target)}}),{threshold:.05})
document.querySelectorAll('figure,.topic,.tile,.trail').forEach(el=>obs.observe(el))
if($('branches')&&location.hash)$(location.hash.slice(1))?.scrollIntoView()

const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/™|®/g,'')
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels=['Todas las categorías',...new Set(products.map(p=>p[0]))],index=products.map(p=>norm(p.slice(0,4).join(' ')))
const get=k=>{try{return localStorage.getItem('gs-ind-v1-'+k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem('gs-ind-v1-'+k,v)}catch{}}
let cart={},limit=24
function restore(){
 try{cart=JSON.parse(get('cart')||'{}')}catch{cart={}}
 $('city').value=offices[get('city')]?get('city'):0
 count()
}
function count(){$('bubble').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function save(){put('cart',JSON.stringify(cart));count()}
function branch(i){$('city').value=i;put('city',i);if(Object.keys(cart).length)openCart();else location.href='catalogo.html'}
function photo(i){const n=products[i][4];return '<span class="pic" role="img" aria-label="'+safe(products[i][2])+'" style="background-image:url(foto'+Math.floor(n/25)+'.webp);background-position:'+(n%5*25)+'% '+(Math.floor(n%25/5)*25)+'%"></span>'}
function sku(p){return p[1]?'Ref. '+p[1]:p[3].split(' · ')[0]}
function render(reset=true){
 if(reset)limit=24
 let q=norm($('query').value.trim()).split(/\s+/),cat=$('category').selectedIndex,ids=products.map((p,i)=>i).filter(i=>(!cat||products[i][0]===labels[cat])&&q.every(word=>index[i].includes(word)))
 $('total').textContent=ids.length+(ids.length===1?' resultado':' resultados')
 $('cards').innerHTML=ids.slice(0,limit).map(i=>{let p=products[i];return '<article><button class="inspect" onclick="detail('+i+')">'+photo(i)+'<small>'+safe(sku(p))+'</small><h3>'+safe(p[2])+'</h3></button><div class="sub">'+safe(p[3].split(' - ')[0].split('Mayor a partir')[0].replace(/^Presentación: */,'').replace(/^(.{1,83})\s.+$/,'$1…')||p[0])+'</div><button class="more" onclick="detail('+i+')">Ver ficha</button><button class="buy" onclick="add('+i+',1)">Añadir al carrito</button></article>'}).join('')||'<p>Sin coincidencias. Prueba otro nombre o código.</p>'
 $('load').hidden=limit>=ids.length
}
function resetFilters(){$('query').value='';$('category').selectedIndex=0;history.replaceState(null,'','catalogo.html');render()}
function detail(i){
 let p=products[i];$('info').innerHTML=photo(i)+'<small>'+safe(p[0])+'</small><h2>'+safe(p[2])+'</h2><strong>'+safe(sku(p))+'</strong><p>'+safe(p[3]).replaceAll(' - ','<br>')+'</p>'
 $('qty').value=1;$('add').onclick=()=>{if($('qty').reportValidity()){add(i,Number($('qty').value));$('product').close()}};$('product').showModal();$('product').scrollTop=0
}
let timer
function add(i,q){
 cart[i]=Math.min(9999,(cart[i]||0)+q);save()
 $('toast').hidden=false;$('notice').textContent=sku(products[i])+' · En carrito: '+cart[i];clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3600)
}
function modify(i,q){
 if(q===0)delete cart[i];else cart[i]=Math.max(1,Math.min(9999,Math.round(q)||1));save();drawCart()
}
function openCart(){$('toast').hidden=true;drawCart();$('basket').showModal()}
function drawCart(){
 let keys=Object.keys(cart)
 $('lines').innerHTML=keys.map(i=>{let p=products[i],q=cart[i];return '<div class="entry">'+photo(i)+'<div><b>'+safe(p[2])+'</b><br><small>'+safe(sku(p))+'</small><div class="adjust"><button aria-label="Disminuir cantidad" onclick="modify('+i+','+Math.max(1,q-1)+')">−</button><input aria-label="Cantidad de '+safe(sku(p))+'" type="number" value="'+q+'" min="1" max="9999" onchange="modify('+i+',Number(this.value)||1)"><button aria-label="Aumentar cantidad" onclick="modify('+i+','+(q+1)+')">+</button><button class="remove" onclick="modify('+i+',0)">Quitar</button></div></div></div>'}).join('')||'<p>Tu carrito está vacío.</p>'
 $('checkout').hidden=!keys.length
 message()
}
function message(){
 let [n,t]=offices[$('city').value],extra=$('note').value.trim()
 let body='Hola, Galicia Studio '+n+'. Estoy probando la demo industrial con este pedido:\n'+Object.entries(cart).map(([i,q])=>{let p=products[i];return '• '+q+' × '+p[2]+' ('+sku(p)+')'}).join('\n')+(extra?'\n'+extra:'')+'\n¿Me confirman disponibilidad, presentación, total y forma de pago?'
 $('draft').textContent=body;$('wa').href='https://wa.me/58'+t+'?text='+encodeURIComponent(body)
}
$('city').onchange=()=>{put('city',$('city').value);message()};$('note').oninput=message
restore()
window.addEventListener('pageshow',restore)
window.addEventListener('storage',()=>{restore();if($('basket').open)drawCart()})
if($('cards')){
 labels.forEach((l,i)=>$('category').add(new Option(l,i)))
 let params=new URLSearchParams(location.search)
 $('category').selectedIndex=Math.max(0,labels.findIndex(l=>norm(l)===params.get('linea')))
 $('query').value=params.get('q')||''
 $('query').oninput=()=>render();$('category').onchange=()=>render();$('load').onclick=()=>{limit+=24;render(false)}
 render()
}

if($('featured'))$('featured').innerHTML=['electricidad','proteccion visual','pulido automotriz','embalaje'].map(c=>products.findIndex(p=>norm(p[0])===c)).filter(i=>i>=0).map(i=>'<article><button class=inspect onclick="detail('+i+')">'+photo(i)+'<h3>'+safe(products[i][2])+'</h3></button><button class=more onclick="detail('+i+')">Ver ficha</button><button class=buy onclick="add('+i+',1)">Añadir al carrito</button></article>').join('')
