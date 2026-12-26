import "./test-sitemap.mjs";
import {verifyThemes} from "./test-themes.mjs";
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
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
  const compact=width<960||height<660;
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://galiciastudio.com/');
  assert(!/noindex/.test(await page.locator('meta[name="robots"]').getAttribute('content')));
  assert.equal(await page.locator('.plates .face').count(),7);
  assert.equal(await page.locator('#portafolio .feature').count(),3);
  assert.equal(await page.locator('a[href="https://www.tiktok.com/@galiciastudio"]').count(),3);
  assert.equal(await page.locator('#servicios .choices .need').count(),6);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow on home');
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert(await page.locator('.opening h1 b').evaluateAll(lines=>lines.length===2&&lines.every(line=>line.offsetWidth<=line.parentElement.clientWidth+2)),'brand name clipped');
  if(compact){
    await page.locator('.stage.curtain:not(.entering)').waitFor({state:'visible',timeout:8000});
    assert.equal(await page.evaluate(()=>window.scrollY),0);
  }else{
    await page.locator('#advance').click();
    await page.locator('#advance[aria-label="Ir a propuestas"]').waitFor({state:'visible'});
  }
  assert.equal(await page.locator('#portafolio .proyectos').getAttribute('href'),'/proyectos/');
  await page.locator('#portafolio .proyectos').click();
  await page.locator('#proyectos:not([hidden])').waitFor({state:'visible'});
  await page.locator('#proyectos a[href="/proyectos/soy-altar/"]').first().click();
  await page.locator('#caso:not([hidden])').waitFor({state:'visible'});
  assert.match(await page.locator('#caso').innerText(),/Soy Altar/i);
  assert.match(await page.locator('#caso .case-features').innerText(),/Vistas de YouTube/i);
  assert.match(await page.locator('#caso .case-tech').innerText(),/Payload CMS/i);
  await page.locator('#caso .back').click();
  await page.locator('#works a[href="/proyectos/desloque-party/"]').click();
  await page.locator('#caso .app-link').waitFor({state:'visible'});
  assert.equal(await page.locator('#caso .app-link').getAttribute('href'),'https://desloque.vercel.app/');
  assert.equal(await page.locator('#caso .introcase .talk').getAttribute('href'),'https://desloque-web.vercel.app');
  assert.equal(await page.locator('#caso .trail a[href="/proyectos/soy-altar/"]').count(),1);
  await page.goto(root+'/proyectos/soy-altar/');
  assert.match(await page.locator('h1').innerText(),/Soy Altar/);
  assert.equal(await page.locator('.case-visit').getAttribute('href'),'https://soyaltar.com');
  assert.equal(await page.locator('.case-back').getAttribute('href'),'/proyectos/');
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
  if(width===1440||width===390){
   await page.goto(root+'/#contact');
   await page.waitForURL(root+'/#contacto');
   assert.match(await page.locator('#contacto a[href^="mailto:"]').first().getAttribute('href'),/^mailto:proyectos@galiciastudio\.com/);
   await page.goto(root+'/servicios/');
   assert.equal(await page.locator('a.need').count(),6);
  }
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
 await verifyThemes(browser,root);
}finally{await browser?.close();server.kill()}
