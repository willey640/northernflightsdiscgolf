import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Optional read-only asset source supports an isolated local review before publishing.
const assetRoot=process.env.NFDG_ASSET_SOURCE||root;
const origin='https://www.northernflightsdiscgolf.ca';
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const write=(name,text)=>fs.writeFileSync(path.join(root,name),text);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=value=>value.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|middot);/g,' ').replace(/\s+/g,' ').trim();
const shell=(title,main,extra='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><link rel="stylesheet" href="style.css">${read('content/site-head-extras.html')}</head><body><header></header><nav class="navbar"></nav>${main}<footer></footer>${extra}</body></html>`;
const posts=JSON.parse(read('content/news/posts.json'));
const card=(post,heading=3)=>`<article class="news-card"><a href="news-${post.slug}.html"><img src="${post.image}" alt="${esc(post.title)}" loading="lazy" decoding="async"></a><div class="news-card-copy">${post.date?`<time datetime="${post.date}">${post.dateLabel}</time>`:''}<h${heading}><a href="news-${post.slug}.html">${esc(post.title)}</a></h${heading}><p>${esc(post.summary)}</p><a href="news-${post.slug}.html">Read the full story</a></div></article>`;
write('index.html',shell('Northern Flights Disc Golf Inc.',read('content/home.html').replace('{{LATEST_NEWS}}',posts.slice(0,3).map(post=>card(post)).join(''))));
write('events.html',shell('Events & community rounds | Northern Flights Disc Golf',read('content/events.html'),read('content/events-extras.html')));
write('past-events.html',shell('Past events | Northern Flights Disc Golf',read('content/past-events.html')));
write('news.html',shell('News & updates | Northern Flights Disc Golf',`<main id="main-content" class="content-container"><h1>News &amp; updates</h1><p>Announcements, creative projects, and updates from Northern Flights. Dates on these stories refer to their original announcements.</p><div class="news-grid news-archive-grid">${posts.map(post=>card(post,2)).join('')}</div><p><a href="archived.html">Earlier website archive</a></p></main>`));
for(const post of posts)write(`news-${post.slug}.html`,shell(`${post.title} | Northern Flights Disc Golf`,`<main id="main-content" class="content-container news-article"><p><a href="news.html">News &amp; updates</a></p>${post.date?`<p><time datetime="${post.date}">${post.dateLabel}</time></p>`:''}${post.html}<p><a class="button" href="news.html">Back to all news</a></p></main>`).replace("</head>",post.stylesheet?`<link rel="stylesheet" href="${esc(post.stylesheet)}"></head>`:"</head>"));
const header=read('partials/site-header.html');const nav=read('partials/site-nav.html');const footer=read('partials/site-footer.html');
const tools=new Set(['cards.html','entertainment.html','draw.html','lotto.html','mario.html','running.html','privacy.html','cribbage_privacy.html']);
const noindex=new Set(['404.html','cart.html','product.html','account-verified.html','reset-password.html','coming_soon.html']);
const titles={'index.html':'Northern Flights Disc Golf Inc. | Disc golf & community in Northern Canada','cards.html':'Trading cards | Northern Flights Disc Golf','jokes.html':'Jokes | Northern Flights Disc Golf','robot.html':'Robot | Northern Flights Disc Golf','volunteer.html':'Volunteer | Northern Flights Disc Golf','archived.html':'Earlier website archive | Northern Flights Disc Golf','map.html':'Course finder map | Northern Flights Disc Golf','training.html':'Training resources | Northern Flights Disc Golf','trainingvideos1.html':'Training videos | Northern Flights Disc Golf','trainingvideo2.html':'Training videos, page 2 | Northern Flights Disc Golf','trainingvideo3.html':'Training videos, page 3 | Northern Flights Disc Golf'};
const descriptions={
  ...{
  "disc_golf_basics.html": "Learn how to play and score your first round, choose a starter disc, and share the course safely.",
  "mental_game.html": "Try a short pre-shot routine, choose a comfortable target, and recover after a missed shot.",
  "submit_a_tip.html": "Send Northern Flights a practical disc golf tip using the club’s contact form.",
  "coming_soon.html": "Find Northern Flights guides for first rounds, practice, food and water, and community tips.",
  "nutrition.html": "Pack water and simple snacks for your disc golf round, with practical ideas from Canada’s Food Guide."
},
  'index.html':'Discover disc golf across Northern Canada. Find a course, explore events, learn to play, volunteer, and follow Northern Flights community news.','events.html':'Find Northern Flights event information, league and bag-tag resources, course links, and the past-events archive. Confirm upcoming dates with Northern Flights.','about.html':'Learn about Northern Flights Disc Golf Inc., its mission, board members, and vision for accessible disc golf in Northern Canada.','map.html':'Explore the Northern Flights course map and links to disc golf course information.','games.html':'Explore original Northern Flights games on our dedicated gaming website, including Caboom, Chains of Chaos, Cribbage, and DiscMon.','contact.html':'Contact Northern Flights Disc Golf Inc. with questions about its activities, courses, events, or creative projects.','news.html':'Read Northern Flights news, game announcements, music, community updates, and original stories.','past-events.html':'Browse historical Northern Flights event pages, caddie books, and past-season resources.','volunteer.html':'Get involved with Northern Flights Disc Golf and find the existing volunteer contact form.'};
const dimensions=new Map();
function size(relative){
 if(dimensions.has(relative))return dimensions.get(relative);
 let file=path.join(root,relative);if(!fs.existsSync(file))file=path.join(assetRoot,relative);
 let result=null;
 try{const bytes=fs.readFileSync(file);if(bytes.subarray(1,4).toString()==='PNG')result=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];else if(bytes[0]===255&&bytes[1]===216){let at=2;while(at+9<bytes.length){if(bytes[at]!==255){at++;continue;}const marker=bytes[at+1];if(marker===216||marker===217){at+=2;continue;}const length=bytes.readUInt16BE(at+2);if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){result=[bytes.readUInt16BE(at+7),bytes.readUInt16BE(at+5)];break;}if(length<2)break;at+=2+length;}}}catch{}
 dimensions.set(relative,result);return result;
}
function optimizeMarkup(html){
 const scripts=[];html=html.replace(/<script\b[\s\S]*?<\/script>/gi,tag=>`___SCRIPT_${scripts.push(tag)-1}___`);
 html=html.replace(/<img\b[^>]*>/gi,tag=>{const match=tag.match(/\bsrc\s*=\s*["']([^"']*)["']/i);if(!match)return tag;if(!match[1])return '';if(!/\bloading\s*=/i.test(tag)&&!tag.includes('fetchpriority="high"'))tag=tag.replace(/\s*\/?>$/,` loading="${tag.includes('nfdg-logo.png')?'eager':'lazy'}">`);if(!/\bdecoding\s*=/i.test(tag))tag=tag.replace(/\s*\/?>$/,' decoding="async">');if(!/^https?:|^\/\//.test(match[1])){const relative=decodeURIComponent(match[1]).replace(/^\//,'');const dimensions=size(relative);if(dimensions){if(!/\bwidth\s*=/i.test(tag))tag=tag.replace(/\s*\/?>$/,` width="${dimensions[0]}">`);if(!/\bheight\s*=/i.test(tag))tag=tag.replace(/\s*\/?>$/,` height="${dimensions[1]}">`);}}return tag;});
 html=html.replace(/<iframe\b[^>]*>/gi,tag=>/\bloading=/.test(tag)?tag:tag.replace(/>$/,' loading="lazy">'));
 return html.replace(/___SCRIPT_(\d+)___/g,(_,index)=>scripts[Number(index)]);
}
const pages=[];
for(const name of fs.readdirSync(root).filter(name=>name.endsWith('.html'))){
 if(tools.has(name))continue;
 let html=read(name);
 const title=titles[name]||(/^logos\d+\.html$/.test(name)?`Logo gallery, page ${name.match(/\d+/)[0]} | Northern Flights Disc Golf`:null)||(name==='thrill_at_hill.html'?'Thrill at the Hill 2025 | Northern Flights Disc Golf':null)||strip(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||name.replace('.html',''));
 html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${esc(title)}</title>`);
 if(/<header\b/i.test(html))html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,header);else html=html.replace(/(<body\b[^>]*>)/i,'$1\n'+header);
 if(/<nav\b[^>]*class=["'](?:navbar|site-navigation)["']/i.test(html))html=html.replace(/<nav\b[^>]*class=["'](?:navbar|site-navigation)["'][^>]*>[\s\S]*?<\/nav>/i,nav);else html=html.replace(header,header+'\n'+nav);
 if(/<footer\b/i.test(html))html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i,footer);else html=html.replace(/<\/body>/i,footer+'\n</body>');
 html=html.replace(/<body\b([^>]*)>/i,(_,attributes)=>{if(/class=["']/.test(attributes))attributes=attributes.replace(/class=(["'])(.*?)\1/i,(_,q,c)=>`class=${q}${[...new Set((c+' site-updated').split(/\s+/))].join(' ')}${q}`);else attributes+=' class="site-updated"';return '<body'+attributes+'>';});
 html=html.replace(/<script\b[^>]*src=["']script\.js["'][^>]*>\s*<\/script>/gi,'');
 html=html.replace(/<link\b[^>]*href=["']static\/site-refresh\.css["'][^>]*>/gi,'');
 html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="static/site-refresh.css">\n<script src="script.js" defer></script>\n</head>');
 if(!html.includes('class="skip-link"'))html=html.replace(/(<body\b[^>]*>)/i,'$1\n<a class="skip-link" href="#main-content">Skip to content</a>');
 html=html.replaceAll('static/Phtotos/','static/Photos/');
 if(!/<main\b/.test(html)){const end=html.indexOf('</nav>')+6;const footerAt=html.indexOf('<footer');html=html.slice(0,end)+'\n<main id="main-content">'+html.slice(end,footerAt)+'</main>\n'+html.slice(footerAt);}
 html=html.replace(/<main\b([^>]*)>/i,(_,attributes)=>'<main'+(/\bid=/.test(attributes)?attributes:attributes+' id="main-content"')+'>');
 html=html.replace(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i,(_,open,content,close)=>{let found=false;content=content.replace(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi,(_,attrs,text)=>{if(!found){found=true;return `<h1${attrs}>${text}</h1>`;}return `<h2${attrs}>${text}</h2>`;});if(!found){if(/<h2\b/.test(content))content=content.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/i,'<h1$1>$2</h1>');else content=`<h1 class="standalone-title">${esc(title.split('|')[0].trim())}</h1>`+content;}return open+content+close;});
 if(['league.html','bagtag.html','popup.html','thrill_at_hill.html'].includes(name)&&!html.includes('data-historical-notice'))html=html.replace(/(<main\b[^>]*>)/i,'$1<p class="history-notice" data-historical-notice>Past-season information: the dated schedules and results below are historical. <a href="events.html">Check current event information</a> or contact us before making plans.</p>');
 const post=posts.find(post=>name===`news-${post.slug}.html`);
 const description=descriptions[name]||post?.summary||`${title.split('|')[0].replace(/\s*-\s*Northern Flights.*$/,'').trim()}: information and resources from Northern Flights Disc Golf Inc.`;
 const canonical=origin+(name==='index.html'?'/':'/'+name);
 html=html.replace(/<meta\b[^>]*(?:name=["'](?:description|twitter:card)["']|property=["']og:[^"']+["'])[^>]*>/gi,'').replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'');
 let meta=`<meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="${post?'article':'website'}"><meta property="og:site_name" content="Northern Flights Disc Golf"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/${post?.socialImage||'static/optimized/course-hero-1200.jpg'}"><meta name="twitter:card" content="summary_large_image">`;
 if(noindex.has(name)&&!/<meta[^>]*name=["']robots["']/i.test(html))meta+='<meta name="robots" content="noindex, follow">';
 html=html.replace(/<\/head>/i,meta+'\n</head>');
 html=optimizeMarkup(html);
 // Keep repeated builds stable without rewriting forms or inline application code.
 const preserved=[];
 html=html.replace(/<(script|form)\b[\s\S]*?<\/\1>/gi,tag=>`___PRESERVED_${preserved.push(tag)-1}___`);
 html=html.replace(/\r\n/g,'\n').replace(/[\t ]+$/gm,'').replace(/\n(?:[\t ]*\n){2,}/g,'\n\n').replace(/___PRESERVED_(\d+)___/g,(_,index)=>preserved[Number(index)]);
 write(name,html);
 if(!noindex.has(name))pages.push(canonical);
}
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(url=>`<url><loc>${url}</loc></url>`).join('')}</urlset>\n`);
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built shared navigation/footer, metadata, optimized markup, ${posts.length} full stories, and ${pages.length} sitemap routes.`);
