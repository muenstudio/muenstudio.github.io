const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const urls=read('sitemap.txt').trim().split(/\s+/)
const locs=file=>Array.from(read(file).matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
const groups=locs('sitemap-index.xml').map(u=>new URL(u).pathname.slice(1))
assert.deepEqual(groups.flatMap(locs).sort(),[...urls].sort())
assert.deepEqual(locs('sitemap.xml').sort(),[...urls].sort())
for(const {slug} of require('./localised.json')){
 const variants=['','it/','de/'].map(prefix=>read(prefix+slug+'/index.html'))
 const links=variants.map(s=>Array.from(s.matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)"/g),m=>[m[1],m[2]]))
 assert.equal(links[0].length,4)
 for(const set of links){
   assert.deepEqual(set,links[0])
   for(const [,url] of set)assert(urls.includes(url))
 }
}
for(const [,name] of read('bim-templates/index.html').matchAll(/href="([^"]+\.csv)" download/g)){
 const [header,row]=read('bim-templates/'+name).trim().split(/\r?\n/)
 assert.equal(header.split(',').length,row.split(',').length,name)
}
console.log('Sitemap, language alternates and CSV checks OK')
