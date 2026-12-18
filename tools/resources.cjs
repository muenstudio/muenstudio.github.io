const fs=require('node:fs')
const services=require('./localised.json')
const base='https://muenstudio.github.io/'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const read=p=>fs.readFileSync(p,'utf8')
const write=(p,s)=>fs.writeFileSync(p,s.trim()+'\n')
const languages=['en','it','de']
const pathFor=(lang,slug)=> (lang==='en'?'':lang+'/')+slug+'/'
const alternate=slug=>[...languages,'x-default'].map(lang=>'<link rel="alternate" hreflang="'+lang+'" href="'+base+pathFor(lang==='x-default'?'en':lang,slug)+'">').join('\n')
const switcher=slug=>languages.map(l=>'<a lang="'+l+'" hreflang="'+l+'" href="/'+pathFor(l,slug)+'">'+({en:'English',it:'Italiano',de:'Deutsch'})[l]+'</a>').join(' · ')
const calc='scan-to-bim-calculator/',kit='bim-templates/'
const resources='<a href="/'+calc+'">Scan-to-BIM cost calculator ↗</a> · <a href="/'+kit+'">Free BIM templates ↗</a>'
module.exports=function build(pages){
 function page(path,title,description,body,options={}){
   const {lang='en',image='scan',slug='',service='scan'}=options
   const url=base+path,src='services/media/'+image+'.webp'
   const cta={en:'Request a quote',it:'Richiedi un preventivo',de:'Angebot anfragen'}[lang]
   const type=slug?'Service':path===calc?'WebApplication':'CollectionPage'
   const schema={'@context':'https://schema.org','@type':type,name:title,description,url,image:base+src,provider:{'@type':'Organization',name:'MUEN Studio',url:base}}
   if(type==='WebApplication')Object.assign(schema,{operatingSystem:'Any',applicationCategory:'BusinessApplication',offers:{'@type':'Offer',price:0,priceCurrency:'EUR'}})
   fs.mkdirSync(path,{recursive:true})
   write(path+'index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | MUEN Studio</title>
<meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
${slug?alternate(slug):''}
<meta name="robots" content="max-image-preview:large"><link rel="icon" href="/favicon.png">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${base+src}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/services/notes.css?v=2"><link rel="stylesheet" href="/services/tools.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JE53G6HM71"></script>
<script defer src="/services/subpage.js?v=3"></script><script defer src="/services/events.js?v=4"></script>
${path===calc?'<script defer src="/services/area.js?v=4"></script>':''}</head>
<body><nav><a href="/">muen</a><a href="/notes/">Journal</a><a href="/?service=${service}#contact">${cta} ↗</a></nav>
<main><p class="eyebrow">MUEN Studio / ${slug?switcher(slug):'Tools'}</p><h1>${esc(title)}</h1><p class="lede">${esc(description)}</p>
${body}</main>
<footer><a href="/#services">MUEN Studio · Italy</a><a href="/?service=${service}#contact">${cta} ↗</a></footer></body></html>`)
   pages.set(path,slug?[src]:[])
 }
 for(const {slug,key,image,en,...data} of services){
   const file=slug+'/index.html'
   let html=read(file).replace(/<title>.*?<\/title>/,'<title>'+en+' | MUEN Studio</title>').replace(/<meta property="og:title" content=".*?">/,'<meta property="og:title" content="'+en+' | MUEN Studio">')
   const tags=alternate(slug)
   if(!html.includes(tags))html=html.replace('</head>',tags+'\n</head>')
   if(!html.includes('class="local-links"'))html=html.replace('</header>','<p class="local-links">'+switcher(slug)+'</p>\n</header>')
   if(!html.includes('href="/'+kit+'"'))html=html.replace('<li><a href="/notes/">','<li>'+resources+'</li><li><a href="/notes/">')
   write(file,html)
   for(const lang of ['it','de']){
     const [title,desc,h1,p1,h2,p2,h3,p3,alt]=data[lang]
     const it=lang==='it'
     const related=services.filter(s=>s.slug!==slug).map(s=>'<a href="/'+pathFor(lang,s.slug)+'">'+s[lang][0]+' ↗</a>').join('')
     page(pathFor(lang,slug),title,desc,`<section><h2>${h1}</h2><p>${p1}</p></section>
<figure><img src="/services/media/${image}.webp" width="1200" height="780" alt="${alt}"><figcaption>${alt} · Kayaköy</figcaption></figure>
<section><h2>${h2}</h2><p>${p2}</p></section>
<section><h2>${h3}</h2><div><p>${p3}</p><a class="cta" href="/?service=${key}#contact">${it?'Parliamo del progetto':'Projekt anfragen'} ↗</a></div></section>
<aside><h2>${it?'Altri servizi':'Weitere Leistungen'}</h2><div>${related}
<a href="/${calc}">${it?'Calcolatore Scan to BIM':'Scan-to-BIM-Kostenrechner'} (EN) ↗</a>
<a href="/${kit}">${it?'Modelli CSV gratuiti':'Kostenlose CSV-Vorlagen'} (EN) ↗</a></div></aside>`,{lang,slug,image,service:key})
   }
 }
 const table=read('scan-to-bim/index.html').match(/<section class="area-fee"[\s\S]*?<table>([\s\S]*?)<\/table>/)[1]
 page(calc,'Scan-to-BIM cost calculator','Estimate the cost of a simple Revit shell from registered point clouds. Enter the gross floor area of all modelled storeys to get a starting fee in euros.',`
<section class="area-fee"><div><h2>Floor area</h2><p>Count each floor once. For two floors of 600 m², enter 1200.</p><table>${table}</table></div>
<div class="estimate"><label for="area-input">Total floor area (m²)</label>
<input id="area-input" type="number" step="any" min="0.01" max="999999999" required value="1200">
<p>Estimated shell fee</p><output for="area-input" aria-live="polite">€840.00</output>
<p id="working">1,200 m² × €0.70/m²</p><a class="cta" href="/?service=scan&amp;area=1200#contact">Request a fixed quote ↗</a></div></section>
<section><h2>How the rate works</h2><div><p>One rate applies to the whole area. At 500, 2,000 and 10,000 m² the rate drops for every square metre, so the estimate can decrease at a threshold. A 2,000 m² shell is estimated at €800.</p><p>The calculation runs in your browser. The quote link carries the area to the enquiry form. Nothing is submitted automatically.</p></div></section>
<section><h2>What is included?</h2><div><p>Simple, repetitive architectural shells from clean registered scans or coordinated CAD. Interior detailing, building services, scan repair, irregular historic fabric and drawings need a separate quote.</p><p>Share a marked floor plan, the survey format and the target Revit version to confirm scope and delivery.</p>
<a href="/notes/scan-to-bim-quote/">Which square metres belong in a Scan-to-BIM quote? ↗</a> · <a href="/scan-to-bim/">Scan-to-BIM services ↗</a> · <a href="/${kit}">Download the survey brief ↗</a></div></section>`)
 page(kit,'Free BIM templates for surveys and Revit handover','Three editable CSV templates for architects and surveyors. Download without registration, open in a spreadsheet and replace the example row with your project data.',`
<section><h2>01 / Scan-to-BIM brief</h2><div><p>Agree the survey datum, registration status, expected model elements and visible gaps before modelling. Complete one row per survey zone.</p><a class="cta" href="survey-brief.csv" download>Download survey brief · CSV ↓</a><p><a href="/notes/e57-to-revit/">From E57 to Revit, with a plan you can check ↗</a></p></div></section>
<section><h2>02 / HBIM condition register</h2><div><p>Give each observation a stable ID. Keep the photographic source and the visible condition separate from the proposed diagnosis. Match the ID to your annotated elevation.</p><a class="cta" href="hbim-condition-register.csv" download>Download condition register · CSV ↓</a><p><a href="/notes/masonry-condition-mapping/">Drawing a breach in the Aurelian Walls ↗</a></p></div></section>
<section><h2>03 / Revit issue register</h2><div><p>Record the model release, sheet number, revision, review status and next action. Import sheet IDs as text to keep leading zeros. These are spreadsheet templates, not Revit project files.</p><a class="cta" href="revit-issue-register.csv" download>Download issue register · CSV ↓</a><p><a href="/notes/revit-model-handover/">A Revit handover tested from an empty folder ↗</a></p></div></section>
<section><h2>Use in practice</h2><div><p>Free to adapt for personal and commercial projects. The sample entries are illustrative. If you share these resources with colleagues, link to this page so they can get the latest version.</p><a href="/${calc}">Estimate a Revit shell ↗</a></div></section>`,{service:'revit',image:'revit'})
 for(const [name,rows] of Object.entries({
  'survey-brief':['Zone,Revision,Format,Registered,Units,Horizontal reference,Vertical datum,Independent check,Area m2,Scope,Excluded,Target Revit release,Deliverables,Reviewer','EXAMPLE A,01,E57,Yes,m,Local grid A,Survey benchmark B,Grid 1 to 3 = 8.50 m,1200,External walls and openings,MEP and interiors,2026,RVT and PDF section,Survey lead'],
  'hbim-condition-register':['Observation ID,Segment,Face,Photo ID,Date YYYY-MM-DD,Visible condition,Extent,Uncertainty,Possible cause,Review status,Reviewer','EXAMPLE W04-017,W04,East,W04-32,2026-01-15,Loss of joint mortar,Lower three courses,Vegetation obscures edge,Unconfirmed,Inspect on site,Conservation lead'],
  'revit-issue-register':['Sheet ID,Title,Revit release,Model revision,Sheet revision,Issue date,Link check,PDF checked,Open issue,Assigned to,Status','EXAMPLE A-103A,South elevation,2026,P03,P02,2026-01-15,Passed,Pending,Confirm sill height,Model lead,Review']
 }))fs.writeFileSync(kit+name+'.csv','\uFEFF'+rows.join('\r\n')+'\r\n')
}
