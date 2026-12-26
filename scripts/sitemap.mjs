import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

// Build the list from published HTML, including the pages copied from public/.
export function sitemap(dir,site){
 const root=fileURLToPath(dir);
 const urls=new Set();
 const value=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*["\x27]?([^"\x27>\\s]+)','i'))?.[1];
 for(const file of readdirSync(root,{recursive:true})){
  if(!file.endsWith('.html'))continue;
  const path='/'+relative(root,join(root,file)).split(sep).join('/').replace(/(^|\/)index\.html$/,'$1');
  if(path.startsWith('/lab/')||path==='/404.html')continue;
  const html=readFileSync(join(root,file),'utf8').split(/<\/head>/i,1)[0];
  const metas=html.match(/<meta\b[^>]*>/gi)||[];
  if(metas.some(t=>value(t,'http-equiv')?.toLowerCase()==='refresh'||(/^(robots|googlebot)$/i.test(value(t,'name'))&&/\b(noindex|none)\b/i.test(t))))continue;
  const links=(html.match(/<link\b[^>]*>/gi)||[]).filter(t=>value(t,'rel')==='canonical');
  if(!links.length)continue;
  const loc=new URL(value(links[0],'href'),site);
  if(links.length!==1||loc.origin!==site.origin||loc.pathname!==path||loc.hash||loc.search)throw Error('Unexpected canonical for '+path+' -> '+loc.href);
  urls.add(loc.href);
 }
 if(!urls.has(site.href)||!urls.has(new URL('/proyectos/',site).href))throw Error('Missing sitemap entry point');
 const lines=[...urls].sort().map(url=>'  <url><loc>'+url.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</loc></url>');
 writeFileSync(join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+lines.join('\n')+'\n</urlset>\n');
 console.log('Sitemap:',urls.size,'canonical pages');
}
