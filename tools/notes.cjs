const fs=require('node:fs')
const articles=require('./notes.json')
const base='https://muenstudio.github.io/'
const link=(href,label)=>'<a href="'+href+'">'+label+'</a>'
const sources=link('https://help.autodesk.com/view/RECAP/ENU/?contextId=supported_file_formats','ReCap formats')+' · '+link('https://help.autodesk.com/cloudhelp/2023/ENU/Revit-Model/files/GUID-B89AD692-C705-458F-A638-EE7DD83D694C.htm','Linking a cloud in Revit')
module.exports=function build(pages,titles){
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 const preview=src=>src.replace(/[^/]+$/,name=>'previews/'+name)
 const archive='notes/'
 const groups=[
   ['Conservation',[0,5,2,8]],
   ['Measured survey',[4,1,3,15,9]],
   ['Drawings and practice',[11,12,6,7,10,13,14]]
 ]
 const items=groups.flatMap(([,ids])=>ids.map(id=>articles[id]))
 if(new Set(items).size!==articles.length) throw Error('Review journal contents')
 const archiveTitle='Journal — Architecture, conservation and measured survey'
 const description='Illustrated essays by Muzaffer Enes Bulgay on reading buildings through surveys, architectural drawings and Revit models.'
 const rail=fs.readFileSync('index.html','utf8').split('<!-- FIXED LEFT MENU -->')[1].split('</nav>')[0]
   .replaceAll('href="#','href="/#').replace('nav-item active','nav-item').replace('class="nav-item"><a href="/notes/"','class="nav-item active"><a href="/notes/"')+
   '</nav></div><div class="rail-end"><a href="/notes/feed.xml">rss ↗</a><button id="theme-toggle">dark mode</button></div></aside>'
 const pathFor=id=>typeof id==='string'?id:'projects/project-12/'+id+'.webp'
 const collection={'@context':'https://schema.org','@type':'CollectionPage',url:base+archive,name:archiveTitle,description,mainEntity:{'@type':'ItemList',itemListElement:items.map(([id,,name],i)=>({'@type':'ListItem',position:i+1,name,url:base+archive+id+'/'}))}}
 const covers=[]
 const intro=groups.map(([group,ids],i)=>{
   const [[slug,,title,summary,,plates],...rest]=ids.map(id=>articles[id])
   const src=pathFor(plates[0][0])
   covers.push(src)
   const [,project,file]=src.split('/')
   const [w,h]=window.projectPreviews[project].sizes[file]
   return `<section class="collection"><h2>${group}</h2><div class="spread">
   <a class="lead" href="/notes/${slug}/"><img src="/${src}" width="${w}" height="${h}" ${fs.existsSync(preview(src))?'srcset="/'+preview(src)+' 960w, /'+src+' '+w+'w" sizes="(max-width:760px) 94vw, 46vw"':''} loading="${i?'lazy':'eager'}" alt="${escape(plates[0][2])}"><h3>${escape(title)} ↗</h3><p>${escape(summary)}</p></a>
   <div class="contents">${rest.map(([id,topic,name])=>`<a href="/notes/${id}/"><small>${topic}</small>${escape(name)} ↗</a>`).join('\n')}</div></div></section>`
 }).join('\n')
 fs.mkdirSync(archive,{recursive:true})
 fs.writeFileSync(archive+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${archiveTitle} | MUEN Studio</title><link rel="canonical" href="${base+archive}"><meta name="description" content="${description}">
<meta property="og:title" content="${archiveTitle}"><meta property="og:url" content="${base+archive}"><meta property="og:image" content="${base}projects/project-12/22.webp"><meta property="og:description" content="${description}">
<link rel="alternate" type="application/rss+xml" title="MUEN Studio Journal" href="/notes/feed.xml">
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/services/journal.css">
<script type="application/ld+json">${JSON.stringify(collection)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js"></script></head>
<body>${rail}<main class="journal"><header><h1>Journal</h1><p>Architecture, conservation and measured survey</p></header>
${intro}<footer><a href="/bim-templates/">BIM templates ↗</a><a href="/scan-to-bim-calculator/">Scan-to-BIM calculator ↗</a></footer></main></body></html>\n`)
 pages.set(archive,covers)
 const feedItems=[...articles].reverse().map(([id,category,title,summary])=>{
   const url=base+archive+id+'/'
   return `<item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid><category>${escape(category)}</category><description>${escape(summary)}</description></item>`
 })
 fs.writeFileSync(archive+'feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>MUEN Studio Journal</title><link>${base+archive}</link>
<atom:link href="${base+archive}feed.xml" rel="self" type="application/rss+xml"/>
<description>${escape(description)}</description><language>en</language>
${feedItems.join('\n')}
</channel></rss>\n`)
 const list=articles.map(([id,,name])=>'- ['+name+']('+base+archive+id+'/)').join('\n')
 fs.writeFileSync('llms.txt',fs.readFileSync('llms.txt','utf8').split('## Journal')[0]+'## Journal\n- [Browse the journal]('+base+archive+')\n'+list+'\n')

 for(const [slug,category,title,summary,service,plates,sections,table] of articles){
 const folder='notes/'+slug+'/',url=base+folder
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
 const next=items[(items.findIndex(a=>a[0]===slug)+1)%items.length]
 const comparison=table?`<table><caption>${escape(table[0])}</caption>${table.slice(1).map((row,r)=>'<tr>'+row.map((v,c)=>r&&c?'<td>'+escape(v)+'</td>':'<th scope="'+(r?'row':'col')+'">'+escape(v)+'</th>').join('')+'</tr>').join('')}</table>`:''
 const markup=sections.map(([h,...paragraphs],i)=>`<section class="text"><h2>${escape(h)}</h2>${paragraphs.map(p=>'<p>'+p+'</p>').join('')}${i===1?comparison:''}</section>${i===1?figures[1]:''}`).join('\n')
 const references=['e57-to-revit','rcp-to-revit','las-laz-to-revit'].includes(slug)?'<p>'+sources+'</p>':''
 const meta=JSON.stringify({'@context':'https://schema.org','@type':'Article',mainEntityOfPage:url,isPartOf:{'@type':'CollectionPage',url:base+archive},headline:title,description:summary,image:images.map(path=>base+path),url,author:{'@type':'Person',name:'Muzaffer Enes Bulgay',url:base+'#about'}})
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(folder+'index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | MUEN Studio</title><link rel="canonical" href="${url}"><meta name="description" content="${escape(summary)}">
<meta name="twitter:card" content="summary_large_image"><meta property="og:description" content="${escape(summary)}"><meta property="og:image:alt" content="${escape(plates[0][2])}"><meta property="og:site_name" content="MUEN Studio"><meta property="og:title" content="${title}"><meta property="og:image" content="${base+src}"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<link rel="alternate" type="application/rss+xml" title="MUEN Studio Journal" href="/notes/feed.xml">
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/services/journal.css">
<script type="application/ld+json">${meta}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js"></script></head>
<body>${rail}<main class="journal"><article>
<header><small><a href="/notes/">Journal</a> &nbsp; / &nbsp; ${category}</small><h1>${escape(title)}</h1><p>${escape(summary)}</p><small>Muzaffer Enes Bulgay</small></header>
${figures[0]}
${markup}
<div class="credits"><p>${projectLink}</p>${project==='project-12'?link('/services/kayakoy-drawings.pdf','Three thesis drawings (PDF) ↗'):''}${references}</div></article>
<footer><a href="/notes/">← Journal</a><a href="/notes/${next[0]}/">${escape(next[2])} →</a></footer></main></body></html>\n`)
 pages.set(folder,images)
 }
}
