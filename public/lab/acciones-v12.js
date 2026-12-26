(() => {
  if (document.querySelector('.gs-actions')) return;
  const category = location.pathname.split('/')[2];
  const names = {
    tecnologia: 'la tienda de tecnología',
    personalizados: 'la tienda de estampados y personalizados',
    industrial: 'el catálogo de suministros industriales',
    fotografia: 'el estudio fotográfico'
  };
  const demo = names[category];
  if (!demo) return;
  const message = '¡Hola, Galicia Studio! Me gustó la demo ' + (demo.startsWith('el ')?'del '+demo.slice(3):'de '+demo) +
    '. ¿Cuánto costaría hacer una web así para mi negocio?\nhttps://galiciastudio.com/lab/' + category + '/';
  const panel = document.createElement('div');
  panel.className = 'gs-actions';
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label','Propuesta de Galicia Studio');
  const link = (cls, text, path, icon) => {
    const a = document.createElement('a');
    a.className = cls;
    a.href = path;
    a.textContent = text;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d',icon);
    svg.appendChild(line);
    if(cls==='gs-back') a.prepend(svg);
    else {
      a.appendChild(svg);
      a.target='_blank';
      a.rel='noopener noreferrer';
      a.setAttribute('aria-label',text+' · Consultar por WhatsApp');
    }
    panel.appendChild(a);
  };
  link('gs-back','Volver al portafolio','/#portafolio','M21 12H3M11 4L3 12l8 8');
  link('gs-quote','Quiero una web así','https://wa.me/584221118407?text='+encodeURIComponent(message),'M5 19 19 5M5 5h14v14');
  // The storefront renders its body again after the static page is loaded.
  const mount=()=>{
    if(!panel.isConnected) document.body.prepend(panel);
  };
  if(category==='tecnologia'){
    const observer=new MutationObserver(mount);
    observer.observe(document.body,{childList:true});
    if(document.readyState==='complete')mount();
    else window.addEventListener('load',mount,{once:true});
  }else mount();
})();
