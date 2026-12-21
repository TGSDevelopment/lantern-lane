import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/fraunces/latin-600.css'
import './style.css'
import {places,bridges,district} from './world.js'
import {stations} from './audio.js'
import {pages,goal} from './journal.js'
import {runArcade} from './arcade.js'
import {thankYou} from './progress.js'
import './life.css'
import {roadmapPage} from './roadmap.js'
import {atelier,piece} from './outfits.js'
import {fittingRoom} from './fitting.js'
import {meter,favor,objectives} from './quests.js'

const paths={
  settings:'<path d="M10 2h4l.65 2.7 2 .9 2.5-1.2 2.2 3.4-2 2 .3 2.1 2.4 1.4-1 3.8-2.9-.1-1.55 1.6.1 2.4-3.8 1.1-1.4-2.1-2.2-.4-2 1.65L4 19l1.1-2.48-.85-1.98L2 14v-4l2.5-.65.8-2.02L4.25 5.1l3.2-2.13 1.4 1.74Z"/><circle cx="12" cy="12" r="3.4"/>',
  play:'<path d="M7 4.7a1 1 0 0 1 1.53-.85l11.03 7.29a1 1 0 0 1 0 1.72L8.53 20.15A1 1 0 0 1 7 19.3Z" fill="currentColor" stroke="none"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  phones:'<path d="M2 14v-3a10 10 0 0 1 20 0v3" stroke-width="2.5"/><g fill="currentColor" stroke="none"><rect x="1" y="11" rx="2.8" width="6.7" height="10"/><rect x="16.3" y="11" rx="2.8" width="6.7" height="10"/></g><path d="M11 14v4q0 3 2.5 3" opacity=".3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  switch:'<path d="M4 10a8.2 8.2 0 0 1 14.5-3L21 10m-5 .2h5V5M20 14a8.2 8.2 0 0 1-14.5 3L3 14m5-.2H3V19"/>',
  map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  tick:'<path d="m5 13 4 4L20 6"/>',
  bell:'<path d="M3 17h18c-2-2-2-4-2-6a7 7 0 0 0-14 0q0 4-2 6m7 3q2 3 4 0M12 2v2"/>',
  bike:'<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 4-7h7l-5 7H5m6 0L8 6H5m14 10L15 4h4"/>',
  compass:'<path d="M12 2 3 21l9-4 9 4Z" fill="currentColor"/>',
  moon:'<path fill="#ffda8b" stroke="none" d="M10 2A10 10 0 1 0 22 14 9 9 0 0 1 10 2"/><path fill="#fff4cf" stroke="none" d="m17 2 1.1 3.9L22 7l-3.9 1.1L17 12l-1.1-3.9L12 7l3.9-1.1Z"/>'
}
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[n]}</svg>`
const species={tabby:'Tabby cat',raccoon:'Raccoon',rat:'Rat'}
function portrait(kind){
  const cat=kind==='tabby',rat=kind==='rat'
  const fur=cat?'#a8a3af':rat?'#bdacb5':'#b69f94',dark=rat?'#986573':'#544051'
  let ears='',eyes=''
  for(const side of [1,-1]){
    const transform=side===1?'':'translate(80) scale(-1 1)'
    ears+=`<g transform="${transform}" stroke="${dark}" stroke-width="2.2" stroke-linejoin="round">${cat?
      '<path d="M12 35 13 9Q14 5 19 8L37 21" fill="'+fur+'"/><path stroke="none" d="M18 28V14l12 8" fill="#ffb1b5"/>':
      '<circle cx="17" cy="22" r="14" fill="'+fur+'"/><circle cx="17" cy="22" r="9" fill="#f7a2ab" stroke="none"/>'}</g>`
    eyes+=`<g transform="${transform}">${cat?'<path d="M10 38l12 2-12 4m1 3 11 1-9 4M27 19l6 12 1-14" fill="#686175"/>':rat?'':'<ellipse cx="24" cy="41" rx="14" ry="10" fill="#65515b"/>'}<ellipse cx="27" cy="42" rx="3.1" ry="4.3" fill="#3f2b3a"/><circle cx="26" cy="41" r="1" fill="white"/><ellipse cx="22" cy="49" rx="5" ry="2.5" fill="#ff9ca8"/><path d="M40 51q-4 6-7 1" stroke="#4d3443" fill="none" stroke-width="1.9" stroke-linecap="round"/></g>`
  }
  return `<svg viewBox="0 0 80 76">${ears}<path d="M40 16Q16 15 10 35Q0 68 40 68T70 35Q64 15 40 16Z" fill="${fur}" stroke="${dark}" stroke-width="2.5"/><path fill="#fff4de" d="M40 37Q34 48 14 54Q19 67 40 67T66 54Q46 48 40 37"/>${cat?'<path fill="#686175" d="M36 17h8l-4 15Z"/>':''}${eyes}<ellipse cx="40" cy="49" rx="${rat?5:3.5}" ry="${rat?4:2.6}" fill="${rat?'#ed7d9b':'#503542'}"/></svg>`
}
const $=s=>document.getElementById(s)
export function interfaceFor(world,state,audio,act,getArea,life,speak=()=>{}){
  $('hud').innerHTML=`
    <div class="glass location"><div class="weather">${icon('moon')}</div><div><strong id="area"></strong><small>${icon('clock')}<span id="time"></span><b>✦</b> Paris</small></div></div>
    <div id="top"><div class="glass radio"><button id="radio" title="Radio & headphones (R)">${icon('phones')}<span id="station"></span></button><button id="play"></button></div>
    <button class="glass round" id="settings" title="Settings & controls (Esc)" aria-label="Settings">${icon('settings')}</button></div>
    <button id="mini" aria-label="Open map" title="Map (M)"><canvas width="330" height="330"></canvas><span>N</span><i>${icon('map')}</i></button>
    <div id="hint" class="glass"><span><kbd>WASD</kbd> Move</span><span>${icon('mouse')} Drag to look</span><button id="bike"><kbd>B</kbd> <span id="mode"></span></button><button id="bell"><kbd>Space</kbd> Bell</button></div>
    <div id="touch"><div id="stick"><i></i></div><button id="tBike" class="glass round" aria-label="Bicycle">${icon('bike')}</button><button id="tBell" class="glass round" aria-label="Ring">${icon('bell')}</button></div>
    <button id="character" title="Choose a character (C)" aria-label="Choose a character"><span id="avatar"></span><i>${icon('switch')}</i></button>
    <div id="life"><button class="glass" id="journal" aria-label="Open journal" title="My journal (J)"><i class="coin">★</i><span id="coins"></span><span id="objective"></span><span class="journalHint">Journal</span></button>
    <div class="lifeTools"><button class="glass" id="furnish"></button><button class="glass" id="objectives" title="Objectives (O)"></button></div></div>
    <div id="gain" hidden role="status"></div>
    <button id="interact" hidden></button><div id="message" role="status" hidden></div>
    <dialog id="panel"><div id="content"></div><button id="close" aria-label="Close">${icon('close')}</button></dialog>`
  const dialog=$('panel'),mini=document.querySelector('#mini canvas')
  let current='',notice,oldPlace,oldMinute,prompt,cleanup,gainTimer
  const d=life.data
  function inventory(){
    $('coins').textContent=d.coins
    $('objective').textContent=goal(d)
    const active=Object.keys(d.friends).map(life.quest).filter(q=>q.active)
    $('objectives').textContent='✦ Objectives'+(active.length?' · '+active.length:'')+(active.some(q=>q.ready)?' ✓':'')
    $('furnish').textContent=state.atHome?'⌂  Decorate':state.shop===atelier?'✦  Try on clothes':state.room?'✦  Décor shop':'⌂  Home'
  }
  function earned(text,bonus){
    inventory()
    $('gain').textContent=text+(bonus?'   ·   +'+bonus+' bonus coins':'')
    $('gain').hidden=false;clearTimeout(gainTimer)
    gainTimer=setTimeout(()=>$('gain').hidden=true,1950)
  }
  function draw(canvas,big=false){
    const c=canvas.getContext('2d'),W=canvas.width,span=big?124:39,S=W/span
    const pin=state.street||state
    c.setTransform(1,0,0,1,0,0)
    c.fillStyle='#eed4b2';c.fillRect(0,0,W,W)
    c.translate(W/2,W/2);c.scale(S,S);c.translate(big?1:-pin.x,big?5:-pin.z)
    function rect(x,z,w,d,color,r=.5){
      c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,r);c.fill()
    }
    if(state.room&&!big){
      c.setTransform(W/17,0,0,W/17,W/2,W/2)
      const {w=12,d=11}=getArea()
      rect(0,0,w+.53,d+.53,'#9f6c64')
      rect(0,0,w,d,'#f8e6c3')
      for(const b of getArea().solid)rect(b.x,b.z,b.w,b.d,'#cf8e78',.14)
      for(const n of getArea().walkers)rect(n.root.position.x,n.root.position.z,.83,.83,'#816590')
      rect(0,d/2-.12,2.24,.78,'#489c8c',.11)
      c.translate(state.x,state.z);c.rotate(Math.PI-state.angle)
      c.scale(.63,.63)
    }else{
    rect(-14.7,-5,16.6,240,'#87bfca')
    for(const z of bridges)rect(-14.7,z,17,7.6,'#fff2ce')
    for(const {x,z,w,d} of world.gardens)rect(x,z,w,d,'#a9c28e',2)
    for(const {x,z,w,d} of world.blocks){
      rect(x,z,w,d,'#be8078');rect(x,z-.44,w-.6,d-.86,'#e09f8c')
    }
    for(const b of world.solid)if(b.w>.5&&b.w<.92&&b.d<1)rect(b.x,b.z,2.59,2.59,'#749c73',1.4)
    rect(.45,-53,11,11,'#ad787a',3)
    if(!big){
      for(const n of world.walkers)rect(n.root.position.x,n.root.position.z,1.36,1.36,'#fffced',1)
      const now=Date.now()
      for(const b of world.items)if(Math.abs(b.x-pin.x)<20&&Math.abs(b.z-pin.z)<20&&!(d.picked[b.id]>now))
        rect(b.x,b.z,1.05,1.05,b.type==='coins'?'#ef9f19':b.type==='wood'?'#986040':'#df65ad')
    }
    for(const a of world.activities)if(a.kind==='shop')rect(a.x,a.z,1.3,1.3,a.id.id===6?'#7640a4':'#fff2a3')
    c.translate(pin.x,pin.z);c.rotate(Math.PI-pin.angle)
    c.scale(big?2.05:1.53,big?2.05:1.53)
    }
    c.fillStyle='#b54865';c.strokeStyle='#fff7da';c.lineJoin='round';c.lineWidth=.55
    c.beginPath();c.moveTo(0,-1.78);c.lineTo(1.17,1.32);c.lineTo(0,.78);c.lineTo(-1.17,1.32);c.closePath();c.stroke();c.fill()
  }
  function close(){
    cleanup?.();cleanup=null
    if(state.talking)speak(null)
    dialog.close();current='';state.paused=false;state.talking=false;dialog.className=''
    inventory()
  }
  function chat(person,locked){
    state.paused=true;state.talking=true;current='chat'
    $('message').hidden=true
    dialog.classList.add('chat')
    const f=d.friends[person.name]
    $('content').innerHTML=`<div class="chatHeading"><h2>${person.name}</h2><div id="friendship">${meter(f)}</div></div>
      <p id="line" aria-live="polite">${person.greeting}</p>
      <div id="present" role="status"></div>
      <div id="favor" aria-live="polite">${favor(life,person.name)}</div>
      <div class="replies">
        <button data-say="answer">${person.question}</button>
        <button data-say="hint">Where should I go next?</button>
        ${person.name==='Inès'&&!d.paid&&d.coins>=thankYou?'<button data-action="repay">Thank Inès · '+thankYou+' coins</button>':''}
        ${state.gift?'<button data-say="thanks">Give a camellia</button>':''}
        <button data-action="bye">See you soon!</button>
      </div>`
    function say(text){$('line').textContent=text;speak(person,text)}
    function refresh(){
      const gift=locked.find(life.owns)
      if(gift)$('present').textContent='♡ '+gift.name+' is waiting in your wardrobe!'
      $('friendship').innerHTML=meter(f)
      $('favor').innerHTML=favor(life,person.name)
      inventory()
    }
    $('favor').onclick=e=>{
      const choice=e.target.closest('[data-favor]')?.dataset.favor
      if(!choice)return
      if(choice==='offer'||choice==='later'){
        $('favor').innerHTML=favor(life,person.name,choice)
        return
      }
      const q=life.quest(person.name)
      if(choice==='accept'&&life.accept(person.name)){
        say('Thank you! '+q.hint+' Come back when you’re ready.')
      }
      if(choice==='complete'&&life.complete(person.name)){
        say(q.thanks+'  +'+q.coins+' coins')
        if(person.name==='Inès'&&f.completed===1){
          $('line').insertAdjacentHTML('afterend','<button class="pieceBtn" data-action="scene" data-value="light">▶ Watch One last light</button>')
        }
        if(state.effects)audio.chime()
      }
      refresh()
    }
    for(const button of dialog.querySelectorAll('[data-say]')){
      button.onclick=()=>{
        const reply=button.dataset.say
        say(person[reply])
        if(reply==='answer')life.listen(person.name)
        if(reply==='thanks'){act('give');button.remove()}
        refresh()
      }
    }
    refresh()
    dialog.showModal()
    speak(person,person.greeting)
  }
  function open(which,value){
    if(which===current)return close()
    state.paused=true;current=which
    $('message').hidden=true
    let body=''
    if(['objectives','friends','memories','scores'].includes(which)){
      dialog.className='book'
      body=objectives(life,which)
    }
    if(['journal','decor','shop','stores','confirm','welcome'].includes(which)){
      dialog.className=which==='welcome'?'chat welcome':'book'
      body=pages(which,life,state,value)
    }
    if(which==='roadmap'){dialog.className='book roadmap';body=roadmapPage()}
    if(which==='character')body=`<h2>Choose your explorer</h2><div class="picks">${Object.keys(species).map(k=>`<button data-action="choose" data-value="${k}" class="${state.kind===k?'chosen':''}">${portrait(k)}${species[k]}</button>`).join('')}</div>`
    if(which==='radio')body=`<h2>Paris radio</h2><div class="options">${stations.map((s,i)=>`<button data-action="tune" data-value="${i}" class="${audio.index===i&&audio.playing?'chosen':''}"><i style="background:${s.color}">♫</i><span>${s.name}<small>${s.style}</small></span>${icon(i===audio.index&&audio.playing?'pause':'play')}</button>`).join('')}</div>
    <label>Music volume <input id="volume" type="range" min="0" max="1" step=".01" value="${audio.volume}"></label>
    <button class="check" data-action="phones">${icon('phones')} ${piece(d.outfits[state.kind]?.phones)?.name||'Pink'} headphones<i>${state.phones?icon('tick'):''}</i></button>`
    if(which==='map')body=`<h2>Explore Paris</h2><p>Choose a stop to travel there.</p><div class="bigmap"><canvas id="town" width="720" height="720"></canvas>${places.map(([name,x,z],i)=>`<button data-action="travel" data-value="${i}" style="left:${50+(x+1)*100/124}%;top:${50+(z+5)*100/124}%">${name}</button>`).join('')}</div>`
    if(which==='settings')body=`<h2>Lantern Lane</h2><p>A little piece of Paris, just for you.</p>
      <div class="guide"><span>Move</span><b>WASD · Arrows</b><span>Look around</span><b>Drag · Q and F</b><span>Interact</span><b>E</b><span>Journal · Objectives</span><b>J · O</b><span>Bike · Bell</span><b>B · Space</b><span>Character · Map</span><b>C · M</b><span>Radio · Headphones</span><b>R · H</b></div>
      <button class="check" data-action="effects">Sound effects<i>${state.effects?icon('tick'):''}</i></button>
      <button class="check" data-action="ambience">Nature sounds: wind, birds and river<i>${state.ambience?icon('tick'):''}</i></button>
      <button class="check" data-action="scenic">Hide controls for a scenic view <kbd>P</kbd></button>
      <button class="primary" data-action="home">Return to the quay</button>`
    if(which==='map')body+='<div class="quick"><button class="primary" data-action="apartment">Go home</button><button class="primary" data-action="stores">Shops</button></div>'
    $('content').innerHTML=body
    if(which==='wardrobe'){
      dialog.className='book fitting'
      fittingRoom($('content'),life,state,act,species[state.kind])
    }
    if(which==='arcade'){
      dialog.className='arcade'
      cleanup=runArcade($('content'),value,life,()=>{inventory();if(state.effects)audio.chime()})
    }
    if(which==='map')draw($('town'),true)
    if($('volume'))$('volume').oninput=e=>audio.volume=Number(e.target.value)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.onclick=e=>{
    if(e.target===dialog||e.target.closest('#close'))return close()
    const btn=e.target.closest('[data-action]')
    if(!btn)return
    const {action,value}=btn.dataset
    if(['phones','effects','ambience','tune'].includes(action)){
      const panel=current
      act(action,value);current='';open(panel)
    }else{close();if(action!=='bye')act(action,value)}
  }
  for(const [id,command] of Object.entries({mini:'map',radio:'radio',settings:'settings',play:'play',character:'character',bike:'bike',bell:'bell',interact:'interact',tBike:'bike',tBell:'bell'}))$(id).onclick=()=>act(command)
  const stick=$('stick')
  $('journal').onclick=()=>act('journal')
  $('objectives').onclick=()=>act('objectives')
  $('furnish').onclick=()=>act(state.atHome?'decor':state.shop===atelier?'wardrobe':state.room?'shop':'apartment')
  function steer(e){
    const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    const d=Math.max(32,Math.hypot(x,y))
    state.stick=[x/d,y/d];stick.firstChild.style.transform='translate('+x/d*32+'px,'+y/d*32+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
  stick.onlostpointercapture=()=>{state.stick=[0,0];stick.firstChild.style.transform=''}
  function update(){
    inventory()
    $('avatar').innerHTML=portrait(state.kind)
    $('mode').textContent=state.atHome?'Go outside':state.room?'Leave shop':state.riding?'Hop off':'Ride'
    $('tBike').innerHTML=icon(state.room?'close':'bike')
    $('tBike').setAttribute('aria-label',state.atHome?'Go outside':state.room?'Leave shop':'Bicycle')
    $('station').textContent=stations[audio.index].name
    $('play').innerHTML=icon(audio.playing?'pause':'play')
    $('play').title=audio.playing?'Pause music':'Play music'
    $('play').setAttribute('aria-label',$('play').title)
    $('radio').classList.toggle('off',!state.phones)
  }
  function message(str,duration=3200){
    clearTimeout(notice);$('message').textContent=str;$('message').hidden=false
    notice=setTimeout(()=>$('message').hidden=true,duration)
  }
  function tick(t,near){
    const place=state.room||places[district(state.x,state.z)][0]
    if(oldPlace!==place){$('area').textContent=place;oldPlace=place}
    const m=18*60+42+Math.floor(t/15)
    if(oldMinute!==m){
      $('time').textContent=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
      oldMinute=m
    }
    const text=state.sitting?'Stand up':near?.action
    if(text!==prompt){
      $('interact').hidden=!text
      $('interact').innerHTML='<kbd>E</kbd> '+(text||'')
      prompt=text
    }
    draw(mini)
  }
  update()
  return {open,close,update,tick,message,chat,earned}
}


