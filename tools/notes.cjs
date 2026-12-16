const fs=require('node:fs')
const articles=require('./notes.json')
const base='https://muenstudio.github.io/'
const link=(href,label)=>'<a href="'+href+'">'+label+'</a>'
const pdf=link('/services/kayakoy-drawings.pdf','Download three drawings (PDF)')+' · '+link('/projects/project-12/','Full thesis gallery')
const sources=link('https://help.autodesk.com/view/RECAP/ENU/?contextId=supported_file_formats','ReCap formats')+' · '+link('https://help.autodesk.com/cloudhelp/2023/ENU/Revit-Model/files/GUID-B89AD692-C705-458F-A638-EE7DD83D694C.htm','Linking a cloud in Revit')
module.exports=function build(pages){
 for(const [slug,category,title,summary,service,img,sections] of articles){
 const folder='notes/'+slug+'/',url=base+folder,src='services/media/'+img+'.webp',lab=slug==='kayakoy-hbim'
 const servicePath=service==='hbim'?'hbim-heritage-bim':'scan-to-bim'
 const alt={scan:'Point cloud of Kayaköy Upper Church',heritage:'Kayaköy masonry condition study',revit:'Revit wireframe of the church',assembly:'Architectural study of the church assembly'}[img]
 const image='<img src="/'+src+'" alt="'+alt+'">'
 const figure=lab?'<div class="labels"><span>01 / Point cloud</span><span>02 / Revit wireframe</span></div><div class="compare">'+image+'<img src="/services/media/revit.webp" alt="Church wireframe in Revit"></div><input id="compare" type="range" min="0" max="100" value="50" aria-label="Reveal point cloud or Revit model"><figcaption>Drag or use the arrow keys to reveal each view. The camera angles differ. Use this comparison to read the form only. It cannot measure deviation.</figcaption>':image+'<figcaption>'+alt+' · Kayaköy Upper Church, academic study by Muzaffer Enes Bulgay.</figcaption>'
 const related=articles.filter(x=>x[0]!==slug).map(x=>link('/notes/'+x[0]+'/',x[2]+' ↗')).join('\n')
 const markup=sections.map(([h,p],i)=>'<section><h2>0'+(i+1)+' / '+h+'</h2><div><p>'+p+'</p></div></section>').join('\n')
 const meta=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:title,description:summary,image:base+src,url,author:{'@type':'Person',name:'Muzaffer Enes Bulgay',url:base+'#about'}})
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(folder+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | MUEN Studio</title><link rel="canonical" href="${url}"><meta name="description" content="${summary}">
<meta property="og:site_name" content="MUEN Studio"><meta property="og:title" content="${title}"><meta property="og:image" content="${base+src}"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/services/notes.css">
<script type="application/ld+json">${meta}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js"></script></head>
<body><nav><a href="/">muen</a><a href="/#services">Services</a><a href="/?service=${service}#contact">Request a quote ↗</a></nav>
<main><p class="eyebrow">Field notes &nbsp; / &nbsp; ${category}</p><h1>${title}</h1><p class="lede">${summary}</p>
<p>Muzaffer Enes Bulgay · MUEN Studio</p>
${lab?'<p>'+pdf+'</p>':''}<figure>${figure}</figure>
${markup}
<p>${service==='hbim'?pdf:'Autodesk references · '+sources}</p>
<section><h2>Work with me</h2><div><p>Send a marked-up area, the source format and your target Revit version. I’ll confirm the scope, fee and delivery date before work begins.</p><a class="cta" href="/?service=${service}#contact">Request a pilot quote ↗</a></div></section>
<aside><h2>Further reading</h2><div>${related}</div></aside></main>
<footer><span>MUEN Studio · Italy</span><a href="/${servicePath}/">Service details ↗</a></footer></body></html>\n`)
 pages.set(folder,[])
 }
}
