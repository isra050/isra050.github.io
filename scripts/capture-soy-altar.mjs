import { chromium } from 'playwright';
import { mkdir, rename, rm, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
const exec=promisify(execFile),dir='public/projects';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
const scratch=await mkdtemp(join(tmpdir(),'soyaltar-'));
try {
 for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]) {
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:'light',locale:'es-VE',reducedMotion:'reduce'});
  const frames=join(scratch,name);await mkdir(frames,{recursive:true});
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
   // Warm lazy images in the first three viewports, then record real rendered scroll frames.
   const limit=await page.evaluate(()=>Math.min(Math.max(0,document.documentElement.scrollHeight-innerHeight),innerHeight*2.5));
   if(limit<150)throw new Error('Not enough rendered page content for a walkthrough');
   for(let y=0;y<=limit;y+=viewport.height*.75){await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(200)}
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await page.waitForTimeout(350);
   const fps=12,total=84;
   for(let i=0;i<total;i++){
    const t=Math.max(0,Math.min(1,(i-6)/(total-16))),smooth=t*t*(3-2*t);
    await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.round(limit*smooth));
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await page.screenshot({path:join(frames,String(i).padStart(3,'0')+'.jpg'),type:'jpeg',quality:83,animations:'disabled',fullPage:false,timeout:20000});
   }
   const out=dir+'/soy-altar-'+name+'.tmp.mp4';
   await exec('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',join(frames,'%03d.jpg'),'-vf',mobile?'scale=390:-2':'scale=960:-2','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','-an',out],{timeout:120000});
   await rename(out,dir+'/soy-altar-'+name+'.mp4');
   console.log('Captured actual website and 7-second walkthrough:',name,page.url(),title);
  }finally{await context.close()}
 }
}catch(e){console.error(e);for(const name of ['desktop','mobile'])for(const ext of ['png','mp4'])await rm(dir+'/soy-altar-'+name+'.tmp.'+ext,{force:true});process.exitCode=1}
finally{await browser.close();await rm(scratch,{recursive:true,force:true})}
