const fs=require('node:fs'),assert=require('node:assert/strict')
global.window={}
require('./projects/preview-sizes.js')
const base='https://muenstudio.github.io/'
const save=(path,text)=>fs.writeFileSync(path,text.trim()+'\n')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const pages=new Map([['',[]],['scan-to-bim/',['services/media/scan.webp','services/media/revit.webp']],['hbim-heritage-bim/',['services/media/heritage.webp','services/media/assembly.webp']],['revit-bim-support/',[]]])
const titles=['Technology and Science Center','Student Housing & Culinary Hub','Nursing Home','Sports Complex','Social Housing in Bardin','Social Housing in Rome','Villa Complex · Prizma Architecture','Wedding Hall · Nokta Grup Architecture','Ulus İş Hanı · ZKN Project','Viernheim Municipal Building · Alphabet Bau','Hotel Complex · Nokta Grup Architecture','Kayaköy Upper Church Restoration','Restoration of the Aurelian Walls in Rome']
const sheet={16:'Photogrammetry survey and camera positions',18:'Measured ground plan and triangulation',23:'From point cloud to Revit · Four modelling stages',29:'Historic masonry and material mapping'}
for (const [j,title] of titles.entries()){
 const i=j+1,slug='project-'+i,path='projects/'+slug+'/'
 require('./'+path+'project-data.js')
 const p=window.portfolioProjects[slug],images=[...new Set([p.coverImage,...p.images,i===1?'image11.webp':i===8?'plan5.webp':null].filter(Boolean))]
 const t=esc(title),url=base+path,hero=url+images[0]
 pages.get('').push(path+'previews/cover-thumb.webp')
 pages.set(path,images.map(file=>path+file))
 const desc=esc(i===12?'A conservation study of Kayaköy Upper Church. Explore the survey, measured drawings, masonry analysis and Heritage BIM model by Muzaffer Enes Bulgay.':title+' · '+p.year+' · '+(images.length===1?'Architectural visualization':images.length+' architectural images')+' from the portfolio of Muzaffer Enes Bulgay.')
 const gallery=images.map((file,k)=>{
   const kind=i===12&&sheet[parseInt(file)]||({render:'Architectural rendering',plan:'Floor plan',section:'Section',sections:'Sections',elevations:'Elevations',site:'Site plan',systemsection:'Detail section'})[file.replace(/[0-9]*\.webp$/,'')]||'Project image'
   const alt=t+' · '+kind+' '+(k+1)
   const size=window.projectPreviews[slug].sizes[file]
   const small=fs.existsSync(path+'previews/'+file)
   return '<figure id="image-'+(k+1)+'"><a href="'+file+'"><img src="'+file+'" '+(size?'width="'+size[0]+'" height="'+size[1]+'" ':'')+(small&&size&&size[0]>960?'srcset="previews/'+file+' 960w, '+file+' '+size[0]+'w" sizes="(max-width: 1280px) 94vw, 1200px" ':'')+'loading="'+(k?'lazy':'eager')+'" decoding="async" alt="'+alt+'" data-pin-media="'+url+file+'" data-pin-url="'+url+'#image-'+(k+1)+'" data-pin-description="'+alt+' | MUEN Studio"></a><figcaption>'+String(k+1).padStart(2,'0')+' / '+images.length+' &nbsp; '+kind+'</figcaption></figure>'
 }).join('\n')
 save(path+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t} | MUEN Studio</title>
<link rel="icon" type="image/png" sizes="96x96" href="../../favicon.png">
  <link rel="icon" type="image/svg+xml" sizes="any" href="../../favicon.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png">
  <meta property="og:site_name" content="MUEN Studio">
<link rel="canonical" href="${url}"><meta name="robots" content="max-image-preview:large">
<meta name="description" content="${desc}">
<meta property="og:title" content="${t} | MUEN Studio"><meta property="og:type" content="website">
<meta property="og:url" content="${url}"><meta property="og:image" content="${hero}"><meta property="og:description" content="${desc}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'ImageGallery',name:title,url,creator:{'@type':'Person',name:'Muzaffer Enes Bulgay'},image:images.map(n=>url+n)})}</script>
<link rel="stylesheet" href="../gallery.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="../../services/subpage.js?v=3"></script><script defer src="../../services/events.js"></script></head>
<body${i===12?' class="heritage"':''}>
<nav><a href="../../" class="brand">muen</a><a href="../../#services">services</a><a href="../../?service=${i===12||i===13?'hbim':'revit'}#contact">contact</a></nav>
<main><header><p>Muzaffer Enes Bulgay &nbsp; / &nbsp; ${p.year}</p><h1>${t}</h1>
<a href="../../#project/${slug}">Open interactive gallery ↗</a></header>
${i===12?'<p><a href="/notes/kayakoy-hbim/">From point cloud to Revit in four steps · Download three drawings ↗</a></p>':''}
${gallery}
</main><footer><a href="../../">← All projects</a><a href="../project-${i%13+1}/">Next project →</a></footer>
</body></html>`)
}
const head='<?xml version="1.0" encoding="UTF-8"?>\n',ns='http://www.sitemaps.org/schemas/sitemap/0.9'
const map=(list)=>head+'<urlset xmlns="'+ns+'" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+list.map(([path,imgs])=>{
 for(const file of imgs)assert(fs.existsSync(file),file)
 return '  <url>\n    <loc>'+base+path+'</loc>\n'+imgs.map(file=>'    <image:image><image:loc>'+base+file+'</image:loc></image:image>\n').join('')+'  </url>'
}).join('\n')+'\n</urlset>'
require('./tools/notes.cjs')(pages)
save('sitemap.xml',map([...pages]))
save('sitemap.txt',[...pages.keys()].map(x=>base+x).join('\n'))
console.log(pages.size,'pages',Array.from(pages.values()).flat().length,'images')
