import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {createLife,saveKey,bubbleCoins} from './src/progress.js'

const store={getItem(){return this.raw??null},setItem(k,v){this.raw=v}}
const legacy=createLife(store).data
legacy.best=[14,90,249]
delete legacy.scores
delete legacy.friends
store.raw=JSON.stringify(legacy)
const life=createLife(store)
assert.deepEqual(life.data.scores,[[14],[90],[249],[]])
assert.deepEqual([0,999,1000,2499,2500,5000,9900,10000,14999,15000,20000].map(bubbleCoins),
  [0,0,2,2,5,10,10,20,20,25,30])
for(const n of [10000,500,15000,2500,20000,4000,1000]){
  assert.equal(life.finish(3,n).coins,bubbleCoins(n))
}
assert.deepEqual(createLife(store).data.scores[3],[20000,15000,10000,4000,2500])
life.meet('Lou',null,1);life.meet('Lou',null,2)
assert.equal(life.data.friends.Lou.points,1)
life.listen('Lou');life.listen('Lou')
assert.equal(life.data.friends.Lou.points,2)
assert.ok(life.accept('Lou')&&!life.accept('Lou'))
life.track('bell');life.track('bell')
assert.ok(!life.complete('Lou'))
life.track('bell')
assert.ok(life.complete('Lou')&&!life.complete('Lou')&&life.accept('Lou'))
assert.equal(life.quest('Lou').type,'record')
life.meet('Aya');life.accept('Aya')
life.track('gift','Lou');assert.ok(!life.quest('Aya').ready)
life.track('gift','Aya');assert.ok(life.quest('Aya').ready)
console.log('Verified old saves, score tiers, rankings, friendship and quest prerequisites')
const server=await createServer({server:{host:'127.0.0.1',port:5197},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1000,height:710}})
page.setDefaultTimeout(45000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
const snap=name=>page.screenshot({path:'checks/'+name+'.jpg',quality:92})
const click=s=>page.locator(s).first().click()
const key=k=>page.keyboard.press(k)
const data=()=>page.evaluate(()=>debugGame.life.data)
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const action=a=>click('[data-action="'+a+'"]')
try{
  await page.goto(server.resolvedUrls.local[0])
  await action('scene');await frame()
  await click('.pause');await click('.next');await frame();await snap('arrival')
  await key('Escape');await frame()
  assert.ok(await page.evaluate(()=>debugGame.state.atHome&&!debugGame.state.paused))
  await key('o');await action('friends');await action('findFriend')
  assert.equal(await page.locator('.chat h2').innerText(),'Inès')
  await click('[data-say=answer]');await click('[data-favor=offer]');await snap('request')
  await click('[data-favor=later]');assert.equal((await data()).friends.Inès.progress,null)
  await click('[data-favor=offer]');await click('[data-favor=accept]');await action('bye')
  await page.reload();await page.waitForSelector('#objectives')
  await click('#objectives');await snap('objectives')
  assert.match(await page.locator('.questCard').innerText(),/One last light/)
  await click('#close');await key('b')
  await page.evaluate(()=>Object.assign(debugGame.state,{x:-14.7,z:-7.2}))
  await frame();await key('e')
  await key('o');await action('findFriend');await click('[data-favor=complete]')
  assert.equal((await data()).friends.Inès.points,5)
  assert.match(await page.locator('#present').innerText(),/Inès’s beret/)
  assert.equal((await data()).coins,12)
  await action('scene');await click('.pause');await click('.next');await click('.next')
  await frame();await snap('light');await click('.skip')
  assert.ok(await page.evaluate(()=>!debugGame.state.room&&!debugGame.state.paused))
  console.log('Verified optional scenes, accepting, saving and completing a quest')
  await key('j');await action('stores');await click('[data-value="6"]')
  await page.evaluate(()=>Object.assign(debugGame.state,{x:-4.88,z:-1.96}))
  await frame();await key('e')
  assert.equal(await page.locator('#content h2').innerText(),'Bubble Pop')
  await click('.startRound');await snap('bubble')
  await key('ArrowLeft');await key('Space');await page.waitForSelector('.bank:enabled')
  await click('#close');assert.equal((await data()).rounds,0)
  await key('e')
  // A board of one color guarantees each test shot clears the ceiling.
  await page.evaluate(()=>{window.rand=Math.random;Math.random=()=>.1})
  await click('.startRound')
  // 42 bubbles on the opening board, then 34 per refill. Each shot
  // counts too, and clearing a board adds 1,000 points.
  for(const [score,coins] of [[5300,10],[9800,10],[14300,20]]){
    await page.locator('.bubbles canvas').click()
    await page.waitForSelector('.bank:enabled')
    assert.equal(await page.locator('.gameBar b').innerText(),'Score '+score)
    assert.equal(await page.locator('.bank').innerText(),'Bank '+coins+' coins & finish')
  }
  await page.evaluate(()=>{Math.random=window.rand})
  await click('.bank')
  assert.equal((await data()).best[3],14300)
  assert.equal((await data()).coins,40)
  await action('bye');await key('j');await action('repay');await action('scene')
  await click('.pause');await click('.next');await frame();await snap('painting');await click('.skip')
  await page.reload();await page.waitForSelector('#objectives')
  await page.setViewportSize({width:390,height:844})
  await key('o');await action('scores');await snap('records')
  assert.deepEqual((await data()).scores[3],[14300])
  assert.equal((await data()).coins,0)
  assert.ok(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).paid,saveKey))
  await action('friends');await action('findFriend');await snap('friend-mobile')
  assert.deepEqual(errors,[])
  console.log('Verified new cabinet, payouts, score persistence, repayment and mobile navigation')
} catch(e){
  await snap('story-error')
  throw e
}finally{await browser.close();await server.close()}
