import * as T from 'three'
import {atmosphere,magic,lantern} from './sky.js'
import {buildWorld,places} from './world.js'
import {group,oval,cyl,paint,pi} from './art.js'
import {animal} from './actors.js'
import {radio} from './audio.js'
import {soundscape} from './sounds.js'
import {interfaceFor} from './ui.js'
import {buildShop,sample} from './interiors.js'
import {conversation} from './people.js'
import {createLife,homes,catalog,games} from './progress.js'
import {atelier,gifts} from './outfits.js'
import {apartment} from './apartment.js'
import {scatter} from './finds.js'
import {director,chapters} from './story.js'

const canvas=document.querySelector('#game')
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
// Only fixed outdoor scenery casts into this map. Moving actors use contact shadows.
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
let streetShadowsReady=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.53,320)
const sky=atmosphere(scene),world=buildWorld(scene),particles=magic(scene)
const rooms=new Map()
let area=world,speaker=null
const party=group(scene)
const audio=radio(),sounds=soundscape(audio),keys=new Set(),heroes={}
for(const kind of ['tabby','raccoon','rat']){
  heroes[kind]=animal(party,kind,true)
  heroes[kind].root.visible=false
}
const life=createLife(),data=life.data
for(const hero of Object.values(heroes))hero.dress(data.outfits[hero.kind])
const state={kind:data.kind,riding:true,phones:true,paused:false,effects:true,ambience:true,sitting:false,
  angle:-1.04,x:0,z:14,yaw:0,stick:[0,0],gift:'',room:null,street:null,talking:false}
// Neighbors mumble their lines aloud; closing the chat hushes them.
const speak=(person,text)=>{if(person&&state.effects)sounds.babble(text,person.voice);else sounds.hush()}
const ui=interfaceFor(world,state,audio,act,()=>area,life,speak)
const finds=scatter(scene,world,life,({amount,type,x,z},bonus)=>{
  ui.earned('+'+amount+' '+type,bonus)
  particles.burst(t,x,z,.65)
  if(state.effects)audio.pickup(type)
})
world.items=finds.items
const story=director({scene,world,party,finds,camera,sky,particles,state,chime,outfits:data.outfits})
const velocity=new T.Vector2(),aim=new T.Vector2()
let near,t=0,then=performance.now(),drag,seatOrigin
const heartTexture=paint(128,128,c=>{
  c.textAlign='center';c.font='108px Georgia';c.fillStyle='#ff608d'
  c.strokeStyle='#fff3cb';c.lineWidth=8;c.strokeText('♥',64,97);c.fillText('♥',64,97)
})
const heart=new T.Sprite(new T.SpriteMaterial({map:heartTexture,depthWrite:false}))
party.add(heart);heart.visible=false
const wishes=Array.from({length:6},()=>{
  const g=lantern(scene,0,0,0,1);g.visible=false;return g
})
const flower=group(party)
cyl(flower,'#48995b',0,.13,0,.02,.365)
for(let i=0;i<6;i++)oval(flower,'#ff678a',Math.cos(i*pi/3)*.087,.355+Math.sin(i*pi/3)*.087,0,.074)
oval(flower,'#ffbf42',0,.355,.022,.067)
function emote(x,z){
  heart.visible=true;heart.position.set(x,1.98,z);heart.userData.start=t
}
function chime(bell){if(state.effects)audio.chime(bell)}
function greet(n){
  n.wait=3.6
  n.root.rotation.y=Math.atan2(state.x-n.root.position.x,state.z-n.root.position.z)
  emote(n.root.position.x,n.root.position.z)
}
function release(x,z){
  particles.burst(t,x,z,1.28)
  sky.userData.shoot(t,state.yaw)
  const g=wishes.find(l=>!l.visible)||wishes.reduce((a,b)=>a.position.y>b.position.y?a:b)
  g.visible=true;g.position.set(x,1.14,z);g.userData.start=t
}
function stand(){
  if(!state.sitting)return
  state.sitting=false
  ;[state.x,state.z]=seatOrigin
}
function pickFlower(){
  state.gift='a camellia'
  ui.message('A pink camellia! Give it to a neighbor when you say hello.')
}
function transition(next){
  area=next
  ;(area.scene||scene).add(party)
  velocity.set(0,0)
  keys.clear();state.stick=[0,0];near=null
  heart.visible=false
  finds.refresh()
  ui.update()
}
const addresses=world.activities.filter(a=>a.kind==='residence')
function decorate(){
  if(!state.atHome)return
  area.decorate(data.placed)
  if(!area.valid(state.x,state.z)){state.x=0;state.z=1.4}
}
// Step out from the front door and face along the street, angled away from the
// facade, so the follow camera sits clear of the shop awnings instead of inside them.
// Narrow lanes get a shorter step so the doorstep stays walkable.
function doorstep(door,riding){
  const a=door.id.a,dx=Math.sin(a),dz=Math.cos(a),yaw=a+pi/2-.45
  let step=1.6
  while(step>0&&!world.valid(door.x+dx*step,door.z+dz*step))step-=.2
  step=Math.max(step,0)
  return {x:door.x+dx*step,z:door.z+dz*step,angle:yaw+pi,yaw,riding}
}
function goHome(){
  stand()
  const door=addresses[data.level],home=homes[data.level]
  const riding=state.street?.riding??state.riding
  if(!rooms.has(home.name))rooms.set(home.name,apartment(data.level))
  state.street=doorstep(door,riding)
  Object.assign(state,{x:0,z:1.39,angle:-.58,yaw:0,riding:false,room:home.name,atHome:true,shop:null})
  transition(rooms.get(home.name))
  decorate()
}
function enter(door){
  if(door.kind==='residence'){
    if(door===addresses[data.level])return goHome()
    return act('decor')
  }
  const {id,name,a}=door.id
  if(!rooms.has(id))rooms.set(id,buildShop(id))
  state.street={x:door.x,z:door.z,riding:state.riding,angle:a,yaw:state.yaw}
  Object.assign(state,{x:0,z:3.12,angle:pi,yaw:0,riding:false,room:name,shop:id,atHome:false})
  transition(rooms.get(id))
  ui.message(name+'  ·  Walk up to a display or say hello.',2700)
}
function leave(){
  if(!state.room)return
  const fromHome=state.atHome
  Object.assign(state,state.street,{room:null,street:null,shop:null,atHome:false})
  transition(world)
  if(fromHome&&!data.paid)ui.message('Ride through coins and bundles. Tap your wallet to see tasks.',3500)
  else ui.message('Back on the street',1150)
}
function task(type,id){
  const bonus=life.event(type,id)
  if(bonus)ui.earned('Task complete',bonus)
}
function findFriend(name){
  stand();leave()
  const shop=data.friends[name]?.shop
  if(shop!=null)enter(world.activities.find(a=>a.kind==='shop'&&a.id.id===shop))
  const n=area.walkers.find(n=>n.name===name)
  if(!n)return
  const pos=n.root.position
  for(const distance of [1.58,1.1,2.12]){
    for(let i=0;i<16;i++){
      const a=i*pi/8,x=pos.x+Math.sin(a)*distance,z=pos.z+Math.cos(a)*distance
      if(!area.valid(x,z)||area.walkers.some(b=>Math.hypot(x-b.root.position.x,z-b.root.position.z)<.85))continue
      Object.assign(state,{x,z,angle:a+pi,yaw:a,riding:false})
      velocity.set(0,0)
      n.wait=8
      near={kind:'talk',id:n}
      interact()
      return
    }
  }
  ui.message('Try again in a moment. '+name+' is on the move.')
}
function interact(){
  if(state.sitting)return stand()
  if(!near){ui.message('Move close to a friend, shop or bench to interact.');return}
  const {kind,id,x,z}=near
  chime()
  if(kind==='talk'){
    const locked=gifts.filter(item=>!life.owns(item))
    id.met=!!data.friends[id.name]
    life.meet(id.name,state.shop??null)
    task('talk',id.name)
    greet(id)
    speaker=id
    state.angle=Math.atan2(id.root.position.x-state.x,id.root.position.z-state.z)
    keys.clear();state.stick=[0,0];velocity.set(0,0)
    const lines=conversation(id),praise=life.compliment(id.name,state.phones)
    if(praise)lines.greeting=praise+' '+lines.greeting
    ui.chat(lines,locked)
    frameConversation()
    id.met=true
  }else if(kind==='flower')pickFlower()
  else if(kind==='shop'||kind==='residence')enter(near)
  else if(kind==='journal'||kind==='decorate')act(kind==='journal'?'journal':'decor')
  else if(kind==='exit')leave()
  else if(kind==='roadmap'||kind==='wardrobe')act(kind)
  else if(kind==='cabinet')act('arcade',games.indexOf(id))
  else if(kind==='browse'){
    if(id===atelier)return act('wardrobe')
    life.track(['cocoa','pastry','poem','flower','sweet','record','prize'][id],id)
    if(id===5)return act('radio')
    if(id===3)return pickFlower()
    ui.message(sample(id,near.visits||0),4200)
    near.visits=(near.visits||0)+1
    emote(state.x,state.z)
  }else if(kind==='fruit'){
    task('fruit',id)
    ui.message(['A juicy white peach.','A handful of wild strawberries.','A crisp little apple.','A slice of summer melon.'][id]);emote(state.x,state.z)
  }else if(kind==='bench'){
    life.track('bench',x+','+z)
    seatOrigin=[state.x,state.z]
    state.riding=false;state.sitting=true;velocity.set(0,0)
    state.x=x+Math.sin(id)*.127;state.z=z+Math.cos(id)*.127
    state.angle=id;state.yaw=id-.34
    ui.message('A little moment to yourself. Move to stand up.')
  }else{
    release(x,z)
    task(kind,x+','+z)
    if(kind==='wish'){
      release(x+1.2,z-.3);release(x-1.2,z-.3)
      ui.message('Somewhere in Paris, another light comes on for you.')
    }else ui.message('Up it goes, over the rooftops…')
  }
}
function act(command,value){
  if(command==='scenic'){
    state.scenic=!state.scenic
    document.getElementById('hud').classList.toggle('scenic',state.scenic)
    if(state.scenic)ui.message('Tap the view or press P to bring the controls back.',2300)
    return
  }
  if(state.scenic&&command!=='bell')act('scenic')
  if(['map','settings','character','radio','journal','stores','decor','shop','confirm','arcade','objectives','friends','memories','scores','roadmap','wardrobe'].includes(command)){
    keys.clear();state.stick=[0,0];velocity.set(0,0);ui.open(command,value);return
  }
  switch(command){
    case 'scene':
      if(chapters[value]?.unlocked(data))story.start(value)
      break
    case 'findFriend':findFriend(value);break
    case 'dress':
      if((state.atHome||state.shop===atelier)&&life.dress(value.slot,value.id,state.shop)){
        heroes[state.kind].dress(data.outfits[state.kind])
        if(value.slot==='phones')state.phones=true
        chime()
      }
      break
    case 'apartment':goHome();break
    case 'visitStore':{
      const id=Number(value)
      const door=world.activities.find(a=>a.kind==='shop'&&a.id.id===id)
      stand();leave();enter(door)
      break
    }
    case 'repay':
      if(life.repay()){
        decorate();chime()
        act('journal','“Thank you! I painted the quay for your wall. Now let’s find you a place of your own.” — Inès')
      }
      break
    case 'buy':
      if(life.buy(value,state.shop)){
        chime();act('shop',catalog.find(item=>item.id===value).name+' delivered!')
      }
      break
    case 'toggle':
      life.toggle(value);decorate();chime();act(state.shop!=null?'shop':'decor');break
    case 'move':
      if(life.move()){goHome();chime();ui.message('Welcome to your new home!')}
      break
    case 'bell':{
      chime(true)
      if(!state.room){life.track('bell');particles.burst(t,state.x,state.z,.61)}
      const friend=area.walkers.filter(n=>Math.hypot(n.root.position.x-state.x,n.root.position.z-state.z)<7)
        .sort((a,b)=>a.root.position.distanceTo(heroes[state.kind].root.position)-b.root.position.distanceTo(heroes[state.kind].root.position))[0]
      if(friend)greet(friend)
      else emote(state.x,state.z)
      break
    }
    case 'interact': interact();break
    case 'give':
      if(state.gift&&speaker){state.gift='';greet(speaker);chime();life.bond(speaker.name,2);task('gift',speaker.name)}
      break
    case 'bike':
      if(state.room){leave();chime()}
      else{stand();state.riding=!state.riding;sounds.clank(state.riding)}
      break
    case 'choose':
      heroes[state.kind].root.visible=false;state.kind=data.kind=value;life.save();chime();break
    case 'travel':case 'home':{
      stand();leave()
      const [name,x,z]=places[Number(value)||0]
      Object.assign(state,{x,z,angle:-1.04,yaw:name==='Arcade'?-pi/2:0})
      near=null
      velocity.set(0,0);ui.message(name,1850);chime();break
    }
    case 'effects':state.effects=!state.effects;chime();break
    case 'ambience':state.ambience=!state.ambience;break
    case 'phones':
      state.phones=!state.phones
      if(!state.phones)audio.stop()
      break
    case 'play':case 'tune':{
      const index=value===undefined?audio.index:Number(value)
      if(audio.playing&&index===audio.index)audio.stop()
      else{state.phones=true;audio.play(index)}
      break
    }
  }
  ui.update()
}
const shortcuts={KeyO:'objectives',KeyJ:'journal',KeyB:'bike',Space:'bell',KeyE:'interact',KeyC:'character',KeyR:'radio',KeyM:'map',KeyH:'phones',KeyP:'scenic',Escape:'settings'}
window.addEventListener('keydown',e=>{
  if(state.cinematic&&e.code==='Escape'){story.finish();e.preventDefault();return}
  if(state.paused||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return
  keys.add(e.code)
  if(shortcuts[e.code]){
    e.preventDefault()
    if(!e.repeat)act(shortcuts[e.code])
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
// Phones only allow sound to start inside a tap, so wake audio on any of them,
// including the joystick and the scenery, not just the music button.
for(const type of ['pointerup','touchend','click','keydown'])window.addEventListener(type,audio.unlock,true)
window.addEventListener('blur',()=>{keys.clear();state.stick=[0,0];drag=null})
let downX=0
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);downX=drag=e.clientX}
canvas.onpointerup=e=>{if(state.scenic&&Math.abs(e.clientX-downX)<5)act('scenic')}
canvas.onpointermove=e=>{
  if(state.paused||drag===null||!canvas.hasPointerCapture(e.pointerId))return
  state.yaw-=(e.clientX-drag)*.007;drag=e.clientX
}
canvas.onlostpointercapture=()=>{drag=null}
function pressed(...codes){return Number(codes.some(k=>keys.has(k)))}
function move(dt){
  state.yaw+=dt*1.8*(pressed('KeyQ')-pressed('KeyF'))
  aim.set(pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+state.stick[0],
    pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')+state.stick[1])
  if(aim.lengthSq()>.01){
    stand()
    aim.clampLength(0,1).rotateAround(origin,-state.yaw)
    const turn=Math.atan2(aim.x,aim.y)-state.angle
    state.angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*13))
  }else aim.set(0,0)
  velocity.lerp(aim.multiplyScalar(state.riding?6.35:2.9),1-Math.exp(-dt*(state.riding?6.5:12)))
  if(velocity.length()<.035)velocity.set(0,0)
  if(!state.sitting){
    const x=state.x+velocity.x*dt,z=state.z+velocity.y*dt
    if(state.room&&z>(area.exitZ??5.05)&&Math.abs(x)<1.12&&velocity.y>0){
      leave();chime();return
    }
    if(near?.kind==='shop'||near===addresses[data.level]){
      const a=near.id.a,dx=Math.sin(a),dz=Math.cos(a)
      const forward=velocity.x*dx+velocity.y*dz
      if(forward<-.5&&(x-near.x)*dx+(z-near.z)*dz<-.28&&Math.abs((x-near.x)*dz-(z-near.z)*dx)<.87){
        enter(near);chime();return
      }
    }
    if(area.valid(x,state.z))state.x=x
    else velocity.x=0
    if(area.valid(state.x,z))state.z=z
    else velocity.y=0
  }
}
const origin=new T.Vector2()
function closest(){
  let best=Infinity,result
  for(const a of area.activities){
    const d=Math.hypot(a.x-state.x,a.z-state.z)
    if(d<a.range&&d<best){
      if(a.kind==='residence')a.action=a===addresses[data.level]?'Go home':'View apartments'
      result=a;best=d
    }
  }
  for(const n of area.walkers){
    const d=Math.hypot(n.root.position.x-state.x,n.root.position.z-state.z)
    if(d<2.59&&d<best){
      best=d;result={kind:'talk',id:n,action:'Talk to '+n.name}
    }
  }
  return result
}
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2700000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  if(state.talking)frameConversation()
}
window.addEventListener('resize',resize);resize()
// Frame both faces side by side. Restore the regular follow camera and
// actual street positions when the conversation ends.
function frameConversation(){
  const person=heroes[state.kind],other=speaker.root
  const dx=other.position.x-state.x,dz=other.position.z-state.z
  const x=state.x+dx/2,z=state.z+dz/2,d=Math.hypot(dx,dz)
  let yaw=Math.atan2(-dz,dx)
  const side=Math.cos(state.yaw-yaw)<0?-1:1
  if(side===-1)yaw+=pi
  const distance=Math.max(4.45,(Math.max(1.85,d)+1.64)/(.86*camera.aspect))
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  camera.position.set(x+sin*distance,2.76,z+cos*distance)
  camera.lookAt(x,1.28-distance*.181,z)
  if(state.room)area.clearView(camera)
  else{world.clearView(x,z,sin,cos);sky.position.copy(camera.position)}
  const offset=side*Math.max(1.85,d)/2
  const pos=other.position.clone(),angle=other.rotation.y
  person.root.position.set(x-cos*offset,.028,z+sin*offset)
  other.position.set(x+cos*offset,.028,z-sin*offset)
  person.root.rotation.y=yaw+side*.87
  other.rotation.y=yaw-side*.87
  person.animate(t,0,0,false,state.phones)
  heart.visible=false;flower.visible=false
  renderer.render(area.scene||scene,camera)
  other.position.copy(pos);other.rotation.y=angle
}
function follow(){
  const dx=Math.sin(state.yaw),dz=Math.cos(state.yaw)
  if(state.room){
    camera.position.set(state.x*.82+dx*6.36,4.9,state.z*.82+dz*6.36)
    camera.rotation.set(-.492,state.yaw,0,'YXZ')
    area.clearView(camera)
    return
  }
  const height=state.riding?2.74:2.48
  camera.position.set(state.x+dx*6.42,height,state.z+dz*6.42)
  camera.rotation.set(-.096,state.yaw,0,'YXZ')
  world.clearView(state.x,state.z,dx,dz)
  sky.position.copy(camera.position)
}
function frame(now){
  const dt=Math.max(0,Math.min((now-then)/1000,.088))
  then=now
  if(state.cinematic){
    t+=dt;story.draw(t,dt)
    if(state.cinematic)renderer.render(scene,camera)
  }else if(!state.paused){
    t+=dt
    for(let left=dt;left>0;left-=1/60)move(Math.min(left,1/60))
    area.update(t,dt)
    near=closest()
    const person=heroes[state.kind]
    person.root.visible=true
    person.root.position.set(state.x,.028,state.z)
    person.root.rotation.y=state.angle
    person.animate(t,dt,velocity.length(),state.riding,state.phones,state.sitting)
    flower.visible=!!state.gift
    flower.position.set(state.x+.5*Math.cos(state.angle),state.riding?1.19:.55,state.z-.5*Math.sin(state.angle))
    flower.rotation.y=state.yaw
    if(heart.visible){
      const age=t-heart.userData.start
      heart.position.y=2.05+age*.61;heart.scale.setScalar(.72*Math.sin(pi*age/1.6))
      heart.visible=age<1.6
    }
    for(const g of wishes)if(g.visible){
      g.position.y+=dt*1.51;g.position.x+=dt*.25;g.visible=t-g.userData.start<16
    }
    follow()
    if(!state.room){
      if(!streetShadowsReady){
        renderer.shadowMap.needsUpdate=true
        streetShadowsReady=true
      }
      finds.update(state,t,velocity.length())
      sky.userData.tick(t,state.x,state.z,state.yaw)
      particles.update(t,camera.position,state,velocity.length())
    }
    ui.tick(t,near)
    renderer.render(area.scene||scene,camera)
    if(data.intro){
      data.intro=false;life.save()
      ui.open('welcome')
    }
  }
  sounds.update(dt,{active:!state.paused&&!state.cinematic,speed:velocity.length(),riding:state.riding,
    sitting:state.sitting,input:aim.lengthSq()>0,room:state.room,x:state.x,z:state.z,
    stride:heroes[state.kind].stride(),effects:state.effects,ambience:state.ambience})
  requestAnimationFrame(frame)
}
goHome()
requestAnimationFrame(frame)
if(import.meta.env.DEV)window.debugGame={T,scene,camera,renderer,world,state,act,audio,heroes,life,get area(){return area}}


