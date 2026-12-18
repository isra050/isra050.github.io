import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
const coversReady=existsSync('dist/covers/soy-altar-cover-desktop.webp')&&existsSync('dist/covers/soy-altar-cover-mobile.webp');
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4321'],{stdio:'inherit'});
const root='http://127.0.0.1:4321';
let browser;
async function verifyContact(page, lang) {
 const section=page.locator('#contact');
 const email=section.getByRole('link',{name:'Email ↗',exact:true});
 assert.equal(await email.getAttribute('href'),'mailto:proyectos@galiciastudio.com');
 assert.equal(await section.getByRole('link',{name:'WhatsApp',exact:true}).getAttribute('href'),'https://wa.me/584221118407');
 assert.equal(await section.getByRole('link',{name:'Instagram',exact:true}).getAttribute('href'),'https://www.instagram.com/galiciastud.io/');
 assert.equal(await page.locator('.social-float-whatsapp').getAttribute('href'),'https://wa.me/584221118407');
 assert.equal(await page.locator('.social-float-instagram').getAttribute('href'),'https://www.instagram.com/galiciastud.io/');
 assert(await page.locator('.social-float-whatsapp').isVisible());
 assert(await page.locator('.social-float-instagram').isVisible());
 const name=section.locator('input[name="name"]');
 await section.getByRole('button',{name:lang==='es'?/^Formulario/:/^Contact form/}).click();
 assert(await name.evaluate(el=>document.activeElement===el));
 await name.fill('Prueba de contacto');
 await section.locator('input[name="email"]').fill('prueba@example.invalid');
 await section.locator('textarea').fill('Prueba local, sin enviar correo');
 await section.locator('button[type="submit"]').click();
 assert.match(await section.locator('#form-note').innerText(),lang==='es'?/No se ha enviado/:/has not been sent/);
 assert(await section.locator('#copy-msg').isVisible());
 assert(await section.locator('#open-email').isVisible());
 const draft=await section.locator('#open-email').getAttribute('href');
 assert(draft.startsWith('mailto:proyectos@galiciastudio.com?subject='));
 assert(decodeURIComponent(draft).includes('Prueba local, sin enviar correo'));
}

try {
 for(let i=0;i<50;i++){try{if((await fetch(root)).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 browser=await chromium.launch();
 for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},colorScheme:'dark',hasTouch:width<=760});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(root);await page.waitForTimeout(250);
  const soy=page.locator('.sheet[data-project="soy-altar"]');
  assert.equal(await page.locator('.sheet').count(),4);
  assert.deepEqual(await page.locator('.sheet').evaluateAll(els=>els.map(e=>e.dataset.project)),['soy-altar','constructora-ld','edufinance','desloque-party']);
  assert.equal(await soy.getAttribute('href'),'/proyectos/soy-altar/');
  assert.equal(await soy.getAttribute('target'),null);
  assert.equal(await soy.locator('img').getAttribute('src'),coversReady?'/covers/soy-altar-cover-desktop.webp':'/projects/soy-altar-share.jpg');
  assert.equal(await page.locator('.sheet video,.instagram-feature').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow on home');
  if(await page.locator('.press-track').evaluate(el=>el.classList.contains('press-active'))){
   const mobile=width<=760;
   await page.evaluate(()=>{const t=document.querySelector('.press-track'),s=t.querySelector('.press-stage'),m=t.querySelector('.mobile-start'),header=document.querySelector('.header'),top=header.offsetHeight+5;const start=(innerWidth<=760?m.getBoundingClientRect().top:t.getBoundingClientRect().top-15)+scrollY-top;const step=innerWidth<=760?Math.max(245,Math.round(s.offsetHeight*.52)):Math.max(300,Math.round(innerHeight*.62));window.scrollTo({top:start+step,behavior:'instant'})});
   await page.waitForTimeout(500);assert.match(await page.locator('#press-count').innerText(),/01 \/ 04/);assert.equal(await page.locator('.sheet.current').count(),1);
   for(let n=2;n<=4;n++){await page.locator('#press-next').click();await page.waitForTimeout(1050);assert.match(await page.locator('#press-count').innerText(),new RegExp('0'+n+' / 04'));assert.equal(await page.locator('.sheet.current').count(),1)}
   for(let n=3;n>=1;n--){await page.locator('#press-prev').click();await page.waitForTimeout(1050);assert.match(await page.locator('#press-count').innerText(),new RegExp('0'+n+' / 04'))}
  }
  if(coversReady){
   const art=soy.locator('.editorial-cover');const expected=await art.evaluate(el=>el.clientWidth/el.clientHeight<Math.SQRT2?'mobile':'desktop');
   await page.waitForFunction(expected=>{const im=document.querySelector('.editorial-cover img');return im?.complete&&im.naturalWidth>0&&im.currentSrc.endsWith('soy-altar-cover-'+expected+'.webp')},expected);
   assert.equal(await art.locator('img').evaluate(im=>getComputedStyle(im).objectFit),'contain');
  }
  await Promise.all([page.waitForURL(root+'/proyectos/soy-altar/'),soy.locator('.site-cover').click()]);
  assert.match(await page.locator('h1').innerText(),/Soy Altar/);
  assert.equal(await page.locator('.case-visit').getAttribute('href'),'https://soyaltar.com');
  assert.equal(await page.locator('.case-back').getAttribute('href'),'/#work');
  assert.equal(await page.locator('.case-screens img').count(),2);
  assert.equal(await page.locator('.project-case video,.case-player,.instagram-feature,.instagram-load').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow on case');
  assert.equal(await page.locator('.case-promo').count(),1);
  assert.equal(await page.locator('.case-promo').getAttribute('href'),'https://www.instagram.com/reel/Dgp64BkPayx/');
  assert.equal(await page.locator('.case-promo').getAttribute('target'),'_blank');
  if(existsSync('dist/projects/soy-altar-reel.webp')){
   assert.equal(await page.locator('.reel-preview').getAttribute('href'),'https://www.instagram.com/reel/Dgp64BkPayx/');
   assert.equal(await page.locator('.reel-preview img').getAttribute('src'),'/projects/soy-altar-reel.webp');
   assert(await page.locator('.reel-preview img').isVisible());
  }else{assert.equal(await page.locator('.reel-preview').count(),0);}
  assert.equal(await page.locator('script[src="https://www.instagram.com/embed.js"]').count(),0);
  await page.goto(root+'/proyectos/constructora-ld/');
  assert.match(await page.locator('h1').innerText(),/Constructora LD/);
  assert.equal(await page.locator('.case-visit').getAttribute('href'),'https://constructorald.com');
  assert.equal(await page.locator('.case-screens img').count(),2);
  assert.equal(await page.locator('.case-features>div').count(),3);
  assert.equal(await page.locator('.case-promo').getAttribute('href'),'https://www.instagram.com/reel/Dgy0_5ZARJY/');
  if(existsSync('dist/projects/constructora-ld-reel.webp')){
   assert.equal(await page.locator('.reel-preview').getAttribute('href'),'https://www.instagram.com/reel/Dgy0_5ZARJY/');
   assert.equal(await page.locator('.reel-preview img').getAttribute('src'),'/projects/constructora-ld-reel.webp');
   assert(await page.locator('.reel-preview img').isVisible());
  }else{assert.equal(await page.locator('.reel-preview').count(),0);}
  assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'),/constructora-ld-share\.jpg$/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow on Constructora LD case');
  if(width===1440||width===390){await page.goto(root+'/#contact');await verifyContact(page,'es')}
  assert.deepEqual(errors,[]);await page.close();console.log('Passed home + internal case:',width,height);
 }
 const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
 await page.goto(root+'/en/');assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('.press-active').count(),0);assert.equal(await page.locator('.sheet:visible').count(),4);
 await page.locator('.sheet[data-project="soy-altar"]').click();await page.waitForURL(root+'/en/projects/soy-altar/');
 assert.equal(await page.locator('.lang a').first().getAttribute('href'),'/proyectos/soy-altar/');
 assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://galiciastudio.com/en/projects/soy-altar/');
 await page.goto(root+'/en/projects/constructora-ld/');
 assert.equal(await page.locator('.lang a').first().getAttribute('href'),'/proyectos/constructora-ld/');
 assert.match(await page.locator('h1').innerText(),/Constructora LD/);
 assert.equal(await page.locator('.case-screens img').count(),2);
 await page.goto(root+'/en/#contact');await verifyContact(page,'en');
 for(const slug of ['edufinance','desloque-party']){await page.goto(root+'/proyectos/'+slug+'/');assert.equal(await page.locator('.project-case h1').count(),1)}
 await page.close();
}finally{await browser?.close();server.kill()}
