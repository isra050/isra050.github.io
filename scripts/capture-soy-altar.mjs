import { chromium } from 'playwright';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
const dir='public/projects';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]) {
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:'light',locale:'es-VE',reducedMotion:'reduce'});
  try {
   const page=await context.newPage();
   const response=await page.goto('https://soyaltar.com/',{waitUntil:'domcontentloaded',timeout:45000});
   if(!response?.ok()||!['soyaltar.com','www.soyaltar.com'].includes(new URL(page.url()).hostname))throw new Error('Unexpected website response');
   await page.locator('body').waitFor({state:'visible'});
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
   await page.waitForTimeout(1200);
   const title=await page.title(),body=await page.locator('body').innerText();
   if(!/soy\s*altar/i.test(title+' '+body)||/just a moment|access denied|verify you are human/i.test(title))throw new Error('Actual Soy Altar page not verified');
   if(name==='desktop'){
    // Use the live Open Graph image, not a screenshot or recreated artwork.
    const declared=await page.locator('meta[property="og:image"]').first().getAttribute('content').catch(()=>null);
    const share=new URL(declared||'https://soyaltar.com/fotos/soy-altar-compartir.jpg',page.url()).href;
    const image=await context.request.get(share,{timeout:30000});
    if(!image.ok()||!/^image\/jpeg/i.test(image.headers()['content-type']||''))throw new Error('Official Open Graph JPEG unavailable: '+share);
    const bytes=await image.body();if(bytes.length<1000||bytes[0]!==255||bytes[1]!==216)throw new Error('Invalid official Open Graph image');
    await writeFile(dir+'/soy-altar-share.jpg',bytes);
    console.log('Official Open Graph image:',share);
   }
   const temp=dir+'/soy-altar-'+name+'.tmp.png';await page.screenshot({path:temp,animations:'disabled',fullPage:false,timeout:20000});await rename(temp,dir+'/soy-altar-'+name+'.png');
   console.log('Captured actual website:',name,page.url(),title);
  }finally{await context.close()}
 }
}catch(e){console.error(e);for(const name of ['desktop','mobile'])await rm(dir+'/soy-altar-'+name+'.tmp.png',{force:true});process.exitCode=1}
finally{await browser.close()}

/* Capture Constructora LD from its published website and adapt the official
   link-preview image to both sheet proportions without cropping the logo. */
if(!process.exitCode){
 const ldBrowser=await chromium.launch({headless:true});
 try{
  const domain='https://constructorald.com/';
  for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]){
   const context=await ldBrowser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:'light',locale:'es-VE',reducedMotion:'reduce'});
   try{
    const page=await context.newPage();
    const response=await page.goto(domain,{waitUntil:'domcontentloaded',timeout:45000});
    const title=await page.title();
    const body=await page.locator('body').innerText();
    if(!response?.ok()||!['constructorald.com','www.constructorald.com'].includes(new URL(page.url()).hostname)||!/constructora/i.test(title+' '+body)||/just a moment|access denied|verify you are human/i.test(title))throw Error('Actual Constructora LD page not verified');
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
    await page.waitForTimeout(1200);
    await page.screenshot({path:dir+'/constructora-ld-'+name+'.png',animations:'disabled',fullPage:false,timeout:20000});
    if(name==='desktop'){
     const declared=await page.locator('meta[property="og:image"]').first().getAttribute('content');
     if(!declared)throw Error('Constructora LD official OG image not found');
     const share=new URL(declared,page.url());
     if(!['constructorald.com','www.constructorald.com'].includes(share.hostname))throw Error('Unexpected OG image origin');
     const image=await context.request.get(share.href,{timeout:30000});
     const bytes=await image.body();
     if(!image.ok()||!/^image\/jpeg/i.test(image.headers()['content-type']||'')||bytes.length<1000||bytes[0]!==255||bytes[1]!==216)throw Error('Invalid Constructora LD OG image');
     await writeFile(dir+'/constructora-ld-share.jpg',bytes);
     await mkdir('public/covers',{recursive:true});
     for(const [variant,w,h] of [['desktop',1600,800],['mobile',1080,1080]]){
      const data=await page.evaluate(async({src,w,h})=>{
       const image=new Image();image.src=src;await image.decode();
       const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
       const ctx=canvas.getContext('2d');ctx.fillStyle='#173b50';ctx.fillRect(0,0,w,h);
       const scale=Math.min(w/image.width,h/image.height);
       const dw=image.width*scale,dh=image.height*scale;
       ctx.drawImage(image,(w-dw)/2,(h-dh)/2,dw,dh);
       return canvas.toDataURL('image/webp',.92).split(',')[1];
      },{src:'data:image/jpeg;base64,'+bytes.toString('base64'),w,h});
      await writeFile('public/covers/constructora-ld-cover-'+variant+'.webp',Buffer.from(data,'base64'));
     }
    }
    console.log('Captured actual Constructora LD website:',name,page.url(),title);
   }finally{await context.close()}
  }
 }catch(e){console.error(e);process.exitCode=1}
 finally{await ldBrowser.close()}
}
