// Each page belongs to one child map. Keep the existing combined URL for Bing.
const fs=require('node:fs')
module.exports=function maps(pages,base,save,map,head,ns){
  const files=new Map([['services-sitemap.xml',[]],['journal-sitemap.xml',[]],['portfolio-sitemap.xml',[]]])
  for(const entry of pages){
    const path=entry[0]
    const group=path.startsWith('projects/')?'portfolio':path.startsWith('notes/')?'journal':'services'
    files.get(group+'-sitemap.xml').push(entry)
  }
  for(const [name,list] of files){
    // Leave the service group as a simple page-only URL set. Images are in sitemap.xml.
    if(name==='services-sitemap.xml'){
      save(name,head+'<urlset xmlns="'+ns+'">\n'+list.map(([p])=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>')
    }else save(name,map(list))
  }
  const children=[...files.keys()].map(name=>'  <sitemap><loc>'+base+name+'</loc></sitemap>')
  save('sitemap-index.xml',head+'<sitemapindex xmlns="'+ns+'">\n'+children.join('\n')+'\n</sitemapindex>')
  const text=fs.readFileSync('robots.txt','utf8').replace(/^Sitemap: .*$/gm,'').trim()
  save('robots.txt',text+'\n\nSitemap: '+base+'sitemap-index.xml\nSitemap: '+base+'sitemap.xml')
}
