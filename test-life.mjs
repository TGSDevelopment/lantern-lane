import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {createLife,saveKey} from './src/progress.js'
import {atelier,clothing,gifts} from './src/outfits.js'

const memory=new Map()
const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
const sample=createLife(store)
assert.ok(!sample.repay()&&!sample.move()&&!sample.buy('honey',0))
const item={id:'a',type:'coins',amount:40}
sample.pickup(item,100)
assert.equal(sample.pickup(item,200),undefined)
assert.equal(sample.data.coins,40)
assert.ok(sample.repay()&&!sample.repay())
assert.ok(createLife(store).data.paid)
assert.equal(sample.event('talk','Fifi'),0)
assert.equal(sample.event('talk','Fifi'),0)
assert.equal(sample.event('talk','Rose'),0)
assert.equal(sample.event('talk','Lou'),12)
assert.equal(sample.finish(0,0).coins,0)
assert.equal(sample.data.coins,12)
assert.ok(!sample.buy('fern',1)&&sample.buy('fern',3)&&!sample.buy('fern',3))
sample.toggle('fern')
assert.equal(createLife(store).data.placed.plant,undefined)
assert.equal(createLife({getItem(){throw Error()}}).saved,false)
console.log('Checked costs, task uniqueness, pickups and local saves')
// A pre-Atelier save keeps its furniture, scores and friendships.
const old=JSON.parse(memory.get(saveKey))
delete old.clothes;delete old.outfits
Object.assign(old,{coins:800,cloth:0})
memory.set(saveKey,JSON.stringify(old))
const closet=createLife(store)
assert.ok(closet.saved&&closet.data.owned.includes('fern'))
assert.ok(!closet.dress('hat','berry',atelier))
assert.equal(closet.data.coins,800)
closet.data.cloth=80
assert.ok(!closet.dress('hat','berry',0)&&!closet.dress('coat','berry',atelier))
for(const gift of gifts)assert.ok(!closet.dress(gift.slot,gift.id,atelier))
for(const item of clothing){
  const {coins,cloth}=closet.data
  assert.ok(closet.dress(item.slot,item.id,atelier))
  assert.ok(closet.dress(item.slot,null)&&closet.dress(item.slot,item.id))
  assert.equal(closet.data.coins,coins-item.coins)
  assert.equal(closet.data.cloth,cloth-item.cloth)
}
closet.meet('Inès');closet.accept('Inès');closet.track('lantern',1);closet.complete('Inès')
for(const name of ['Fifi','Lou']){
  closet.meet(name);closet.bond(name,6)
  assert.ok(!closet.owns(gifts.find(g=>g.name.startsWith(name))))
  closet.bond(name,1)
}
for(let i=0;i<4;i++)closet.finish(i,i===3?1000:1)
const unlocked=createLife(store)
const balance=unlocked.data.coins
for(const gift of gifts)assert.ok(unlocked.dress(gift.slot,gift.id))
assert.equal(unlocked.data.coins,balance)
assert.ok(unlocked.compliment('Lou',true)&&!unlocked.compliment('Lou',true))
console.log('Checked clothing prices, legacy saves, gifts and compliments')
const server=await createServer({server:{host:'127.0.0.1',port:5193},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1000,height:710}})
page.setDefaultTimeout(60000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
const snap=name=>page.screenshot({path:'checks/'+name+'.jpg',quality:91})
const click=selector=>page.locator(selector).first().click()
const key=k=>page.keyboard.press(k)
const data=()=>page.evaluate(()=>debugGame.life.data)
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const play=async i=>{
  await page.evaluate(i=>{
    const {state,area}=debugGame
    const a=area.activities.filter(a=>a.kind==='cabinet')[i]
    Object.assign(state,{x:a.x,z:a.z+.73})
  },i)
  await frame();await key('e')
  await click('.startRound')
}
try{
  await page.goto(server.resolvedUrls.local[0])
  await click('.welcome [data-action=bye]')
  await click('#journal');await click('[data-action=stores]');await click('[data-value="6"]')
  await frame()
  await play(2)
  await snap('berry')
  for(let step=0;step<10;step++)await page.evaluate(()=>{
    const buttons=[...document.querySelectorAll('.gridGame button')]
    const match=buttons.find((b,i)=>[i%6===5?-1:i+1,i+6].some(j=>buttons[j]?.textContent===b.textContent))
    match.click()
  })
  assert.ok((await data()).best[2]>0)
  await click('[data-action=bye]')
  await play(1)
  await snap('taxi')
  for(let turn=0;turn<75;turn++){
    if(await page.locator('.finish').count())break
    const next=await page.evaluate(()=>{
      const b=[...document.querySelectorAll('.gridGame button')]
      const from=b.findIndex(t=>t.getAttribute('aria-label')==='Taxi')
      const q=[[from]],visited=new Set([from])
      while(q.length){
        const path=q.shift(),i=path.at(-1)
        if(b[i].classList.contains('dest'))return path[1]
        for(const j of [i+5,i-5,i%5===0?-1:i-1,i%5===4?-1:i+1]){
          if(!b[j]||visited.has(j)||b[j].classList.contains('house'))continue
          visited.add(j);q.push([...path,j])
        }
      }
    })
    assert.ok(Number.isInteger(next))
    await page.locator('.gridGame button').nth(next).click()
  }
  assert.ok((await data()).best[1]>0)
  await click('[data-action=bye]')
  await play(0)
  await snap('moon')
  await page.evaluate(()=>{
    const fire=setInterval(()=>{
      const canvas=document.querySelector('.playfield canvas')
      if(!canvas)clearInterval(fire)
      else canvas.dispatchEvent(new PointerEvent('pointerdown'))
    },163)
  })
  await page.waitForSelector('.finish')
  const played=await data()
  assert.ok(played.best.slice(0,3).every(x=>x>0)&&played.rounds===3&&played.coins>=54)
  await click('[data-action=bye]')
  await play(1);await click('#close')
  assert.equal((await data()).rounds,3)
  console.log('Played all cabinets and checked payouts',played.best,played.coins)
  await click('#journal');await click('[data-action=repay]')
  assert.ok((await data()).paid)
  assert.equal((await data()).coins,played.coins-40)
  await click('[data-action=stores]');await click('[data-value="0"]')
  await click('#furnish');await click('[data-value=honey]')
  assert.equal((await data()).placed.lamp,'honey')
  await click('[data-action=apartment]');await frame()
  await page.reload();await page.waitForFunction(()=>window.debugGame?.state.atHome)
  assert.equal((await data()).placed.lamp,'honey')
  assert.deepEqual((await data()).best,played.best)
  await click('#furnish');await click('[data-value=honey]')
  assert.ok(!(await data()).placed.lamp)
  await click('[data-value=honey]');await click('#close')
  // Supply a late-game balance to exercise both move confirmations.
  await page.evaluate(()=>{
    const {life}=debugGame
    Object.assign(life.data,{coins:750,wood:34,cloth:28})
    for(const [id,shop] of [['rose',0],['violet',5],['peach',4],['bunny',6],['library',2],['cherry',3]])life.buy(id,shop)
    debugGame.act('apartment')
  })
  await frame();await snap('decorated')
  for(const level of [1,2]){
    await click('#furnish');await click('[data-action=confirm]');await click('[data-action=move]')
    await frame()
    assert.equal((await data()).level,level)
    await page.waitForSelector('#message',{state:'hidden'})
    await snap('apartment'+level)
  }
  await page.reload();await page.waitForFunction(()=>window.debugGame?.state.atHome)
  assert.equal((await data()).level,2)
  assert.equal((await data()).placed.seat,'rose')
  await click('#journal');await click('[data-action=stores]');await click('[data-value="10"]')
  await frame();await snap('atelier')
  assert.equal(await page.evaluate(()=>debugGame.state.shop),atelier)
  await page.evaluate(()=>Object.assign(debugGame.state,{x:0,z:-1.65}))
  await frame();await key('e')
  const before=await data()
  await click('[data-try=pom]');await click('[data-turn="1"]')
  assert.deepEqual(await data(),before)
  await click('[data-try=berry]');await click('[data-wear]')
  assert.equal((await data()).coins,before.coins-22)
  assert.equal((await data()).cloth,before.cloth-1)
  for(const [slot,id] of [['scarf','mint'],['coat','plum'],['glasses','ink'],['bag','post'],['phones','stars']]){
    await click('[data-slot='+slot+']');await click('[data-try='+id+']');await click('[data-wear]')
  }
  await snap('fitting')
  const dressed=await data()
  assert.equal(Object.keys(dressed.outfits.tabby).length,6)
  await click('#close');await key('h');await frame()
  assert.equal(await page.evaluate(()=>debugGame.state.phones),false)
  await key('h');await key('c');await click('[data-value=rat]')
  await click('#furnish');await click('[data-action=apartment]');await frame()
  await page.setViewportSize({width:360,height:740})
  await page.evaluate(()=>{
    const {state,area}=debugGame,a=area.activities.find(a=>a.kind==='wardrobe')
    Object.assign(state,{x:a.x,z:a.z-.6,yaw:Math.PI})
    if(!area.valid(state.x,state.z))throw Error('Blocked wardrobe')
  })
  await frame();await click('#interact')
  await click('[data-try=berry]');await snap('wardrobe-mobile')
  assert.ok(await page.locator('.fitting').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await click('[data-wear]');await click('#close')
  await page.reload();await page.waitForFunction(()=>window.debugGame?.state.atHome)
  assert.deepEqual((await data()).outfits,{tabby:dressed.outfits.tabby,rat:{hat:'berry'}})
  await click('#furnish');await click('[data-action=wardrobe]')
  await click('[data-try=""]');await click('[data-wear]')
  assert.deepEqual((await data()).outfits.rat,{})
  assert.equal((await data()).coins,dressed.coins)
  assert.equal((await data()).cloth,dressed.cloth)
  console.log('Verified fitting, purchases, mobile wardrobe and separate outfits')
  assert.ok(await page.evaluate(k=>localStorage.getItem(k)!==null,saveKey))
  assert.deepEqual(errors,[])
  console.log('Verified repayment, shopping, decorating, moving and reloading')
}finally{
  await browser.close();await server.close()
}

