// Bundle the game as one double-clickable file without runtime network requests.
import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
let html=read('dist/index.html')
html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,url)=>{
  const css=read('dist'+url).replace(/url\(([^)]+)\)/g,(_,font)=>{
    const data=readFileSync('dist'+font).toString('base64')
    return 'url(data:font/'+font.split('.').pop()+';base64,'+data+')'
  })
  return '<style>'+css+'</style>'
})
html=html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,url)=>{
  const code=read('dist'+url).replace(/<\/script/gi,'<\\/script')
  return '<script type="module">'+code+'</script>'
})
if(html.includes('src="/assets/')||html.includes('href="/assets/'))throw Error('Unbundled assets')
const licenses=['three','@fontsource/nunito','@fontsource/fraunces'].map(id=>id+'\n'+read('node_modules/'+id+'/LICENSE'))
writeFileSync('Lantern Lane.html',html+'\n<!--\n'+licenses.join('\n')+'\n-->\n')
