// Capture the README screenshots in docs/screenshots/ from the current source.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'

const out='docs/screenshots/'
mkdirSync(out,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5201},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
page.setDefaultTimeout(45000)
page.on('pageerror',e=>console.error(e))
const click=s=>page.locator(s).first().click()
const key=k=>page.keyboard.press(k)
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const settle=async(ms=900)=>{await frame();await page.waitForTimeout(ms)}
const quiet=()=>page.waitForSelector('#message',{state:'hidden'}).catch(()=>{})
// Pass names to capture only those, for example: npm run screenshots roadmap hero
const only=process.argv.slice(2)
const snap=async name=>{
  if(only.length&&!only.includes(name))return
  await page.screenshot({path:out+name+'.jpg',quality:88});console.log('Saved',name)
}
const visit=async(x,z,yaw)=>{
  await page.evaluate(([x,z,yaw])=>Object.assign(debugGame.state,{x,z},yaw===undefined?{}:{yaw}),[x,z,yaw])
  await frame()
}
const travel=async i=>{await key('m');await click('[data-action=travel][data-value="'+i+'"]');await settle()}

try{
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('.welcome')
  await settle();await snap('welcome')
  await click('.welcome [data-action=bye]');await quiet();await settle()

  await key('b');await travel(0);await quiet()
  await key('p');await quiet();await settle(1200)
  await snap('hero')
  await page.mouse.click(640,300);await frame()

  // The roadmap column, seen from beside it, and its panel.
  await page.evaluate(()=>Object.assign(debugGame.state,{x:-1.9,z:12.7,yaw:.5,angle:.5+Math.PI}))
  await settle();await snap('column')
  await page.evaluate(()=>debugGame.act('roadmap'));await settle(500);await snap('roadmap')
  await click('#close');await travel(0)

  await key('m');await settle(600);await snap('map')
  await click('#close')

  await visit(-14.7,-6);await key('e');await settle(1400)
  await snap('lantern')

  await key('c');await settle(500);await snap('chooser')
  await click('[data-value=raccoon]');await settle()

  await travel(0)
  await visit(5.28,11,-Math.PI/2);await key('e');await quiet();await settle()
  await snap('cafe')
  await visit(-1.76,-.16);await key('e');await click('[data-say=answer]');await settle(600)
  await snap('conversation')
  await click('[data-action=bye]')
  await visit(0,4.8);await page.keyboard.down('s')
  await page.waitForFunction(()=>!debugGame.state.room);await page.keyboard.up('s')

  await travel(6);await page.keyboard.down('w')
  await page.waitForFunction(()=>debugGame.state.room==='Arcade Étoile');await page.keyboard.up('w')
  await quiet();await settle();await snap('arcade')
  await page.evaluate(()=>{
    const a=debugGame.area.activities.filter(a=>a.kind==='cabinet')[2]
    Object.assign(debugGame.state,{x:a.x,z:a.z+.73})
  })
  await frame();await key('e');await click('.startRound');await settle(600)
  await snap('berry-pop')
  await click('#close');await key('b');await settle()

  await key('j');await settle(500);await snap('journal')
  await click('#close')

  // A late-game save to show a decorated star terrace.
  await page.evaluate(()=>{
    const {life}=debugGame
    Object.assign(life.data,{coins:750,wood:34,cloth:28})
    life.repay()
    for(const [id,shop] of [['rose',0],['violet',5],['peach',4],['bunny',6],['library',2],['cherry',3],['honey',0]])life.buy(id,shop)
    debugGame.act('apartment')
  })
  await settle()
  for(let i=0;i<2;i++){
    await click('#furnish');await click('[data-action=confirm]');await click('[data-action=move]')
    await quiet();await settle()
  }
  await snap('terrace')

  await page.setViewportSize({width:390,height:844})
  await travel(0);await quiet();await settle()
  await snap('mobile')
  if(!only.length||only.includes('atelier')){
    await page.setViewportSize({width:1040,height:700})
    await key('j');await click('[data-action=stores]');await click('[data-value="10"]')
    await settle();await click('#furnish')
    for(const [slot,id] of [['coat','sailor'],['scarf','sunset'],['glasses','ink']]){
      await click('[data-slot='+slot+']');await click('[data-try='+id+']');await click('[data-wear]')
    }
    await click('[data-slot=phones]');await click('[data-try=stars]')
    await page.mouse.move(0,0);await settle();await snap('atelier')
  }
}finally{
  await browser.close();await server.close()
}
