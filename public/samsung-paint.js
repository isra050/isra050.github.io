// Samsung Internet can report a light preference while applying its own dark
// filter. Keep the semantic DOM in place. Only paint the studio's flat colors.
(() => {
  const html = document.documentElement;
  if (!html.hasAttribute('data-samsung')) return;
  const allowed = matchMedia('screen and (forced-colors: none) and (prefers-contrast: no-preference)');
  const studio = !html.hasAttribute('data-lab');
  const gold = (studio && getComputedStyle(html).getPropertyValue('--accent').trim()) || '#ffda00';

  function layer(host, color) {
    if (!host || host.hasAttribute('data-paint')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'gs-paint';
    canvas.width = canvas.height = 16;
    canvas.setAttribute('aria-hidden','true');
    const ctx = canvas.getContext('2d',{alpha:false});
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.fillRect(0,0,16,16);
    host.prepend(canvas);
    host.setAttribute('data-paint','');
    if (host.matches('.whatsapp,.gs-quote,.lab .biglink,.project small,.shot strong')) {
      for (const node of Array.from(host.childNodes)) {
        if (node.nodeType!==Node.TEXT_NODE || !node.textContent.trim()) continue;
        const label=document.createElement('span');
        label.className='gs-paint-text';
        node.replaceWith(label);
        label.append(node);
      }
    }
  }

  function paintActions(){
    layer(document.querySelector('.gs-actions .gs-quote'),gold);
  }
  function mount() {
    if (!allowed.matches) return;
    if (!studio) {
      paintActions();
      // The technology storefront mounts the actions after hydration.
      if (!document.querySelector('.gs-actions')) {
        const observer = new MutationObserver(() => {
          if (!document.querySelector('.gs-actions')) return;
          paintActions();
          observer.disconnect();
        });
        observer.observe(document.body,{childList:true});
        window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
      }
      return;
    }
    document.querySelectorAll('#wipe,.stage,.feature.proyectos,.whatsapp,#social a.fast,.lab .biglink,.service .example,#works .project small,.lab .shot strong,.shot.diagram strong')
      .forEach(host=>layer(host,gold));
    // The individual case templates have a different WhatsApp color.
    document.querySelectorAll('.social-float-whatsapp,.contact-links .contact-wa')
      .forEach(host=>layer(host,getComputedStyle(host).backgroundColor));
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
  allowed.addEventListener('change',mount);
})();
