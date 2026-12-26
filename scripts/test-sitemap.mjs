import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const site='https://galiciastudio.com';
const xml=readFileSync('dist/sitemap.xml','utf8');
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
const paths=new Set(urls.map(url=>url.pathname));
assert.equal(paths.size,urls.length,'Duplicate sitemap URL');
assert(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+site+'/sitemap.xml'));
for(const path of ['/','/en/','/servicios/','/proyectos/','/privacidad/','/terminos/'])assert(paths.has(path),path);
assert([...paths].filter(p=>p.startsWith('/servicios/')).length>=7);
const gallery=readFileSync('dist/proyectos/index.html','utf8');
for(const slug of ['soy-altar','constructora-ld','lifes-gym','desloque-party']){
  assert(gallery.includes('href="/proyectos/'+slug+'/"'),slug);
  for(const prefix of ['/proyectos/','/en/projects/'])assert(paths.has(prefix+slug+'/'),prefix+slug);
}
for(const url of urls){
  assert.equal(url.origin,site);
  assert(!url.hash&&!url.search&&!url.pathname.includes('edufinance')&&!url.pathname.startsWith('/lab/'));
  const html=readFileSync('dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':''),'utf8');
  assert(html.includes('href="'+url.href+'"'),url.href);
  assert.match(html,/<title>[^<]+<\/title>/);
  assert.match(html,/<meta name="description" content="[^"]+"/);
  assert.doesNotMatch(html,/<meta[^>]+noindex/i);
  for(const json of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(json[1]);
}
console.log('Sitemap verified',urls.length,'pages');

// Walk ordinary links in the published HTML, without the browser's hash router.
const depth=new Map([['/',0]]);
for(const [path,level] of depth){
  const html=readFileSync('dist'+path+'index.html','utf8');
  for(const [,href] of html.matchAll(/<a\b[^>]*?\shref=["']([^"']+)["']/gi)){
    const target=new URL(href,site+path);
    if(target.origin===site && paths.has(target.pathname) && !depth.has(target.pathname)){
      depth.set(target.pathname,level+1);
    }
  }
}
for(const path of paths)assert(depth.has(path),'Sitemap page without internal links: '+path);
assert.match(readFileSync('dist/404.html','utf8'),/name="robots" content="noindex/);
assert(!paths.has('/404.html'));
console.log('Reachable from home via HTML links:',depth.size,'pages, max clicks:',Math.max(...depth.values()));
