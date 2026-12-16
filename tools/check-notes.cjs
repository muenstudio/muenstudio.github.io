const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(f,'utf8')
const urls=read('sitemap.txt').trim().split(/\s+/)
assert.equal(new Set(urls).size,22)
const seenPlates=new Set()
for(const url of urls){
 const file=new URL(url).pathname.slice(1)+'index.html', html=read(file)
 assert(html.includes('href="'+url+'"'),file)
 assert.equal(html.split('services/events.js').length,2,file)
 assert.equal(html.split('gtag/js?id=G-JE53G6HM71').length,2,file)
 if(url.includes('/notes/')){
  const plates = Array.from(html.matchAll(/<img src="(.*?)"/g),m=>m[1])
  assert.equal(plates.length,2)
  for(const path of plates){
   assert.match(path,/^\/projects\/project-12\/\d+\.webp$/)
   assert(!seenPlates.has(path),path)
   seenPlates.add(path)
   assert(html.includes('href="'+path+'" target="_blank"'))
  }
  assert(html.includes('property="og:image" content="https://muenstudio.github.io'+plates[0]+'"'))
  for(const [,path] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
   const name=new URL(path,url).pathname.slice(1)
   assert(fs.existsSync(name+(name.endsWith('/')||!name?'index.html':'')),path)
  }
  assert.equal(JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]).url,url)
 }
}
const events=[]
let click
const ctx={URL,document:{querySelector:()=>null,addEventListener:(name,fn)=>click=fn},window:{gtag:(...args)=>events.push(args)},location:new URL('https://muenstudio.github.io/scan-to-bim/')}
vm.runInNewContext(read('services/events.js'),ctx)
for(const href of ['/?service=scan&pilot=1#contact','mailto:example@example.com','/services/kayakoy-drawings.pdf','/notes/kayakoy-hbim/']){
 click({target:{closest:()=>({href:new URL(href,ctx.location).href})}})
}
assert.deepEqual(events.map(x=>x[1]),['service_inquiry_click','email_click','sample_pdf_click'])
assert(!JSON.stringify(events).includes('@'))
assert.equal(events[0][2].service_type,'scan')
console.log('22 pages, article links, metadata and analytics click events OK')
