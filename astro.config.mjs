import {defineConfig} from 'astro/config';
import {sitemap} from './scripts/sitemap.mjs';

const site='https://galiciastudio.com';
export default defineConfig({
  site,output:'static',trailingSlash:'always',
  integrations:[{
    name:'galicia-sitemap',
    hooks:{'astro:build:done':({dir})=>sitemap(dir,new URL(site))}
  }]
});
