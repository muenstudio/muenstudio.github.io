const fs=require('node:fs')
const articles=require('./notes.json')
const base='https://muenstudio.github.io/'
const link=(href,label)=>'<a href="'+href+'">'+label+'</a>'
const pdf=link('/services/kayakoy-drawings.pdf','Download three drawings (PDF)')+' · '+link('/projects/project-12/','Full thesis gallery')
const sources=link('https://help.autodesk.com/view/RECAP/ENU/?contextId=supported_file_formats','ReCap formats')+' · '+link('https://help.autodesk.com/cloudhelp/2023/ENU/Revit-Model/files/GUID-B89AD692-C705-458F-A638-EE7DD83D694C.htm','Linking a cloud in Revit')
module.exports=function build(pages,titles){
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 const preview=src=>src.replace(/[^/]+$/,name=>'previews/'+name)
 const archive='notes/'
 const groups=[['Restoration and heritage BIM','hbim'],['Survey and Scan-to-BIM','scan'],['Revit and architectural practice','revit']]
 const archiveTitle='Field Notes on Revit, Scan-to-BIM and Restoration'
 const description='Illustrated notes by Muzaffer Enes Bulgay on measured surveys, architectural drawings, Revit workflows and the conservation of historic buildings.'
 const items=groups.flatMap(([,key])=>articles.filter(a=>a[4]===key))
 const collection={'@context':'https://schema.org','@type':'CollectionPage',url:base+archive,name:archiveTitle,description,mainEntity:{'@type':'ItemList',itemListElement:items.map(([id,,name],i)=>({'@type':'ListItem',position:i+1,name,url:base+archive+id+'/'}))}}
 const intro=groups.map(([group,key])=>`<aside><h2>${group}</h2><div>${items.filter(a=>a[4]===key).map(([id,,name,summary])=>`<a href="/notes/${id}/"><strong>${escape(name)} ↗</strong></a><p>${escape(summary)}</p>`).join('\n')}</div></aside>`).join('\n')
 fs.mkdirSync(archive,{recursive:true})
 fs.writeFileSync(archive+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${archiveTitle} | MUEN Studio</title><link rel="canonical" href="${base+archive}"><meta name="description" content="${description}">
<meta property="og:title" content="${archiveTitle}"><meta property="og:url" content="${base+archive}"><meta property="og:image" content="${base}projects/project-13/2.webp"><meta property="og:description" content="${description}">
<link rel="alternate" type="application/rss+xml" title="MUEN Studio Field Notes" href="/notes/feed.xml">
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/services/notes.css?v=2">
<script type="application/ld+json">${JSON.stringify(collection)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js"></script></head>
<body><nav><a href="/">muen</a><a href="/#services">Services</a><a href="/#contact">Contact ↗</a></nav>
<main><p class="eyebrow">MUEN Studio / Muzaffer Enes Bulgay</p><h1>Field notes</h1><p class="lede">${description}</p>
<p><a href="/scan-to-bim-calculator/">Scan-to-BIM cost calculator ↗</a> · <a href="/bim-templates/">Free BIM templates ↗</a></p>
${intro}</main><footer><a href="/">Portfolio ↗</a><a href="/#services">Services ↗</a></footer></body></html>\n`)
 pages.set(archive,[])
 const feedItems=[...articles].reverse().map(([id,category,title,summary])=>{
   const url=base+archive+id+'/'
   return `<item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid><category>${escape(category)}</category><description>${escape(summary)}</description></item>`
 })
 fs.writeFileSync(archive+'feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>MUEN Studio Field Notes</title><link>${base+archive}</link>
<atom:link href="${base+archive}feed.xml" rel="self" type="application/rss+xml"/>
<description>${escape(description)}</description><language>en</language>
${feedItems.join('\n')}
</channel></rss>\n`)
 const list=articles.map(([id,,name])=>'- ['+name+']('+base+archive+id+'/)').join('\n')
 fs.writeFileSync('llms.txt',fs.readFileSync('llms.txt','utf8').split('## Field notes')[0]+'## Field notes\n- [Browse all notes]('+base+archive+')\n'+list+'\n')

 for(const [slug,category,title,summary,service,plates,sections] of articles){
 const folder='notes/'+slug+'/',url=base+folder
 const servicePath=service==='hbim'?'hbim-heritage-bim':service==='revit'?'revit-bim-support':'scan-to-bim'
 const images=plates.map(([id])=>typeof id==='string'?id:'projects/project-12/'+id+'.webp')
 const src=images[0],project=src.split('/')[1],projectTitle=titles[Number(project.split('-')[1])-1]
 const projectLink=link('/projects/'+project+'/',escape(projectTitle)+' · Project gallery ↗')
 const figures=plates.map(([,number,caption,description],i)=>{
   const path='/'+images[i]
   const label=number?'Plate '+number:escape(projectTitle)
   const [w,h]=window.projectPreviews[project].sizes[images[i].split('/').pop()]
   const responsive=w>960 && fs.existsSync(preview(images[i])) ? `srcset="/${preview(images[i])} 960w, ${path} ${w}w" sizes="(max-width: 1266px) 90vw, 1140px"` : ''
   return `<figure>
<a href="${path}" target="_blank" rel="noopener"><img src="${path}" width="${w}" height="${h}" ${responsive} loading="${i?'lazy':'eager'}" alt="${escape(projectTitle)} · ${escape(caption)}"></a>
<figcaption><div><strong>${label} · ${caption}</strong><p>${description}</p></div>
<a href="${path}" target="_blank" rel="noopener" aria-label="Open ${caption} at full resolution">Full resolution ↗</a></figcaption>
</figure>`
 })
 const related=articles.filter(x=>x[0]!==slug&&x[4]===service).map(x=>link('/notes/'+x[0]+'/',x[2]+' ↗')).join('\n')
 const markup=sections.map(([h,p],i)=>'<section><h2>0'+(i+1)+' / '+h+'</h2><div><p>'+p+'</p></div></section>'+(i===1?'\n'+figures[1]:'')).join('\n')
 const meta=JSON.stringify({'@context':'https://schema.org','@type':'Article',mainEntityOfPage:url,isPartOf:{'@type':'CollectionPage',url:base+archive},headline:title,description:summary,image:images.map(path=>base+path),url,author:{'@type':'Person',name:'Muzaffer Enes Bulgay',url:base+'#about'}})
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(folder+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | MUEN Studio</title><link rel="canonical" href="${url}"><meta name="description" content="${escape(summary)}">
<meta name="twitter:card" content="summary_large_image"><meta property="og:description" content="${escape(summary)}"><meta property="og:image:alt" content="${escape(plates[0][2])}"><meta property="og:site_name" content="MUEN Studio"><meta property="og:title" content="${title}"><meta property="og:image" content="${base+src}"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<link rel="alternate" type="application/rss+xml" title="MUEN Studio Field Notes" href="/notes/feed.xml">
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/services/notes.css?v=2">
<script type="application/ld+json">${meta}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js"></script></head>
<body><nav><a href="/">muen</a><a href="/#services">Services</a><a href="/?service=${service}#contact">Request a quote ↗</a></nav>
<main><p class="eyebrow"><a href="/notes/">Field notes</a> &nbsp; / &nbsp; ${category}</p><h1>${title}</h1><p class="lede">${summary}</p>
<p>Muzaffer Enes Bulgay · MUEN Studio</p>
${figures[0]}
${markup}
<p>${project!=='project-12'?projectLink:service==='hbim'?pdf:'Autodesk references · '+sources}</p>
<section><h2>Work with me</h2><div><p>Send a marked-up image or drawing and tell me what you need to receive. I’ll confirm the scope, fee and delivery date before work begins.</p><a class="cta" href="/?service=${service}#contact">Request a pilot quote ↗</a></div></section>
<aside><h2>Further reading</h2><div>${related}<a href="/bim-templates/">Free BIM templates ↗</a>${service==='scan'?'<a href="/scan-to-bim-calculator/">Scan-to-BIM cost calculator ↗</a>':''}<a href="/notes/">All field notes ↗</a></div></aside></main>
<footer><span>MUEN Studio · Italy</span><a href="/${servicePath}/">Service details ↗</a></footer></body></html>\n`)
 pages.set(folder,images)
 }
}
