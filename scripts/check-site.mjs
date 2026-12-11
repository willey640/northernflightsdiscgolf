import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const assetRoot=process.env.NFDG_ASSET_SOURCE||root;
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const excluded=new Set(['cards.html','entertainment.html','draw.html','lotto.html','mario.html','running.html','privacy.html','cribbage_privacy.html']);
const errors=[];
const nav=read('partials/site-nav.html').trim();
let count=0;
for(const file of fs.readdirSync(root).filter(name=>name.endsWith('.html')&&!excluded.has(name))){
 count++;
 const html=read(file);
 if(!html.includes(nav))errors.push(`${file}: shared navigation differs`);
 if((html.match(/<h1\b/gi)||[]).length!==1)errors.push(`${file}: expected one H1`);
 for(const marker of ['name="description"','rel="canonical"','property="og:image"','static/site-refresh.css','aria-controls="nav-links"','data-current-year'])if(!html.includes(marker))errors.push(`${file}: missing ${marker}`);
 const markup=html.replace(/<script\b[\s\S]*?<\/script>/gi,'');
 for(const match of markup.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)){
  const value=match[1];if(/^([a-z]+:|\/\/|#)/i.test(value)||/[${}]/.test(value))continue;
  const relative=decodeURIComponent(value.replaceAll('&amp;','&').split(/[?#]/)[0]).replace(/^\//,'')||'index.html';
  if(!fs.existsSync(path.join(root,relative))&&!fs.existsSync(path.join(assetRoot,relative)))errors.push(`${file}: missing ${relative}`);
 }
}
for(const post of JSON.parse(read('content/news/posts.json')))if(!fs.existsSync(path.join(root,`news-${post.slug}.html`)))errors.push(`Missing news article: ${post.slug}`);
for(const match of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)){
 const url=new URL(match[1]);if(url.origin!=='https://www.northernflightsdiscgolf.ca')errors.push(`Unexpected canonical host: ${url}`);
 if(!fs.existsSync(path.join(root,url.pathname==='/'?'index.html':url.pathname.slice(1))))errors.push(`Missing sitemap route: ${url}`);
}
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(`PASS: ${count} content pages, navigation, headings, metadata, local links, news articles, and sitemap.`);
