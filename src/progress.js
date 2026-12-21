export const saveKey='lantern-lane.life.v1'
import {social} from './friends.js'
import {wardrobe} from './outfits.js'
export const thankYou=40
export const homes=[
  {name:'Borrowed studio',w:8,d:7,trim:'#a55167',walls:'#ffc8ab',description:'A snug room on the quay, lent by Inès.'},
  {name:'Harbor loft',w:11,d:9,trim:'#387778',walls:'#ffdeb3',coins:110,wood:4,cloth:3,description:'A reading nook and a little kitchen near the port.'},
  {name:'Star terrace',w:14,d:11,trim:'#715289',walls:'#e4bef0',coins:240,wood:8,cloth:6,description:'A spacious home with a private roof garden and fountain.'}
]
// Each décor shop sells two pieces. Pieces in the same slot are interchangeable.
export const catalog=[
  ['sketch','Quay at dusk','art','#ec8a83',-1,0],
  ['rose','Rose velvet sofa','seat','#ce617a',0,28,1,2],
  ['honey','Honey reading lamp','lamp','#ecad40',0,14],
  ['gingham','Berry picnic rug','rug','#dc6861',1,18,0,1],
  ['bistro','Oak bench','seat','#b57751',1,23,2],
  ['midnight','Moonlit rooftops','art','#59458f',2,22,1],
  ['library','Pocket library','shelf','#a75545',2,36,3],
  ['cherry','Blossom tree','plant','#ff91ae',3,20,1],
  ['fern','Potted fern','plant','#69a56c',3,12],
  ['peach','Peach quilt','quilt','#ec806e',4,22,0,2],
  ['macaron','Macaron lamp','lamp','#78cbb0',4,19,0,1],
  ['violet','Midnight rug','rug','#785999',5,30,0,2],
  ['stereo','Vinyl cabinet','shelf','#426d75',5,40,3],
  ['bunny','Plush bunny','toy','#d98cbe',6,16,0,1],
  ['star','Starlight quilt','quilt','#5f65b1',6,34,0,2]
].map(([id,name,slot,color,shop,coins,wood=0,cloth=0])=>({id,name,slot,color,shop,coins,wood,cloth}))

export const games=['Moon Hop','Star Taxi','Berry Pop','Bubble Pop']
export function bubbleCoins(score){
  if(score>=10000)return 20+5*Math.floor((score-10000)/5000)
  if(score>=5000)return 10
  if(score>=2500)return 5
  return score>=1000?2:0
}
const tracks=[
  [['talk','Meet three different neighbors',3,12],['gift','Give a camellia to a friend',1,10],['talk','Chat with two different friends',2,8]],
  [['collect','Gather three bundles of wood or cloth',3,10],['lantern','Release a lantern on a bridge',1,8],['fruit','Try fruit at two different market stalls',2,12],['wish','Make a wish at the tower or a fountain',1,7]],
  [['play','Finish an arcade game',1,8],['play','Play two different cabinets',2,14],['play','Try all three cabinets',3,24]]
]
const initial=()=>({
  coins:0,wood:0,cloth:0,paid:false,level:0,owned:[],placed:{},best:games.map(()=>0),
  friends:{},scores:games.map(()=>[]),clothes:[],outfits:{},
  tasks:tracks.map(()=>({step:0,done:[]})),picked:{},kind:'tabby',intro:true,rounds:0
})
export function createLife(storage){
  const data=initial()
  let saved=true
  try{
    storage??=window.localStorage
    const old=JSON.parse(storage.getItem(saveKey))
    if(old){
      if(!homes[old.level]||!Array.isArray(old.owned)||!Array.isArray(old.tasks)||old.tasks.length!==tracks.length||
        !['coins','wood','cloth'].every(k=>Number.isSafeInteger(old[k])&&old[k]>=0))throw Error('Unreadable save')
      Object.assign(data,old)
      // Seed the top five with the personal best from older three-cabinet saves.
      data.scores=games.map((_,i)=>data.scores[i]?.length?data.scores[i]:data.best[i]?[data.best[i]]:[])
      data.best=data.scores.map(list=>list[0]||0)
    }
  }catch{saved=false}
  function save(){
    if(!saved)return
    try{storage.setItem(saveKey,JSON.stringify(data))}catch{saved=false}
  }
  const friends=social(data,save)
  function tasks(){
    return data.tasks.map(({step,done},i)=>{
      const [event,label,target,reward]=tracks[i][step%tracks[i].length]
      return {event,label,target,reward,done}
    })
  }
  function event(type,key){
    friends.track(type,key)
    const i=tasks().findIndex(goal=>goal.event===type)
    if(i<0)return 0
    const {done,target,reward}=tasks()[i]
    if(done.includes(key))return 0
    done.push(key)
    if(done.length===target){
      data.tasks[i]={step:data.tasks[i].step+1,done:[]}
      data.coins+=reward
    }
    save()
    return done.length===target?reward:0
  }
  function pickup(item,now){
    if(data.picked[item.id]>now)return
    data.picked[item.id]=now+90000
    data[item.type]+=item.amount
    const bonus=item.type==='coins'?0:event('collect',item.id+'-'+now)
    save()
    return bonus
  }
  function finish(i,points){
    const coins=i===3?bubbleCoins(points):points===0?0:Math.min(28,6+Math.ceil(points/[1,4,11][i]))
    const record=points>data.best[i]
    if(points>0){
      data.scores[i]=[...data.scores[i],points].sort((a,b)=>b-a).slice(0,5)
      data.best[i]=data.scores[i][0]
    }
    data.coins+=coins;data.rounds++
    if(coins&&i===3)friends.track('bubble',i)
    if(coins&&i===0)friends.track('hop',i)
    const bonus=coins?event('play',i):0
    save()
    return {coins,bonus,record}
  }
  function afford(item){
    return ['coins','wood','cloth'].every(k=>data[k]>=(item[k]||0))
  }
  function spend(item){
    if(!afford(item))return false
    for(const k of ['coins','wood','cloth'])data[k]-=item[k]||0
    return true
  }
  function repay(){
    if(data.paid||!spend({coins:thankYou}))return false
    data.paid=true;data.owned.push('sketch')
    data.placed.art??='sketch'
    save();return true
  }
  function buy(id,shop){
    const item=catalog.find(o=>o.id===id)
    if(!item||shop<0||item.shop!==shop||data.owned.includes(id)||!spend(item))return false
    data.owned.push(id);data.placed[item.slot]=id
    save();return true
  }
  function toggle(id){
    const item=catalog.find(o=>o.id===id)
    if(!item||!data.owned.includes(id))return
    if(data.placed[item.slot]===id)delete data.placed[item.slot]
    else data.placed[item.slot]=id
    save()
  }
  function move(){
    const next=homes[data.level+1]
    if(!data.paid||!next||!spend(next))return false
    data.level++;save();return true
  }
  return {data,save,...friends,...wardrobe(data,spend,save),get saved(){return saved},afford,repay,buy,toggle,move,pickup,event,finish,tasks}
}
