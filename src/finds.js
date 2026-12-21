import * as T from 'three'
import {bake,box,cyl,glow,group,oval,paint,plane,shadow,pi} from './art.js'

const face=new T.MeshBasicMaterial({map:paint(128,128,c=>{
  c.fillStyle='#ffc348';c.beginPath();c.arc(64,64,64,0,2*pi);c.fill()
  c.strokeStyle='#c97628';c.lineWidth=5;c.beginPath();c.arc(64,64,53,0,2*pi);c.stroke()
  c.textAlign='center';c.font='84px Georgia';c.fillStyle='#a55a24';c.fillText('★',64,97)
  c.fillStyle='#fff7a5';c.fillText('★',64,94)
}),alphaTest:.5})
function model(scene,type){
  const root=group(scene),body=group(root)
  shadow(root,0,0,1.16,.86)
  if(type==='coins'){
    cyl(body,'!#ef9830',0,0,0,.259,.098).rotation.x=pi/2
    for(const s of [-1,1])plane(body,face,0,0,.051*s,.481,.481).rotation.y=s===1?0:pi
  }else if(type==='wood'){
    for(let j=0;j<3;j++){
      const y=j===2?.099:-.098,z=(j===2?0:j?1:-1)*.109
      cyl(body,'#a4613d',0,y,z,.122,.604).rotation.z=pi/2
      for(const s of [-1,1])cyl(body,'!#ffd489',s*.307,y,z,.097,.019).rotation.z=pi/2
    }
    box(body,'#ffe29f',0,-.021,0,.084,.43,.451)
  }else{
    for(let j=-1;j<=1;j++)box(body,j===0?'#93549a':'#ff8ec2',0,j*.119,0,.564,.118,.434)
    box(body,'!#ffe9ad',0,0,0,.088,.394,.45)
    for(const s of [-1,1])oval(body,'!#ffe9ad',.095*s,.24,0,.128,.058,.051).rotation.z=s*.427
  }
  glow(body,0,0,0,1.076)
  bake(body);root.visible=false
  return {root,body}
}
export function scatter(scene,world,life,collect){
  const items=[],types=['coins','wood','cloth']
  function add(x,z,type){
    if(!world.valid(x,z,.66)||Math.hypot(x,z-14)<1.1||items.some(b=>Math.hypot(x-b.x,z-b.z)<2.34))return
    items.push({id:type+'-'+x.toFixed(2)+'-'+z.toFixed(2),x,z,type,amount:type==='coins'?3:1})
  }
  // A first trail runs down the quay ahead of the studio doorstep, in view as you leave home.
  for(const [x,z,type] of [[4.2,-10.6,0],[4.2,-13.2,1],[4.2,-15.8,2],[0,-5,0]])add(x,z,types[type])
  const pattern=[0,1,0,0,2,0,2,1]
  for(const z of [-41,-5,32])for(let i=0;i<28;i++)add(-52+i*3.7,z,types[pattern[(i+2)%8]])
  for(const x of [0,-26,16,41,-51])for(let i=0;i<29;i++)add(x,-57+i*3.74,types[pattern[i%8]])
  for(let z=-57;z<49;z+=7)for(let x=-50;x<52;x+=7)add(x,z,types[pattern[Math.abs(x+z)%8]])
  const pools=Object.fromEntries(types.map(type=>[type,Array.from({length:12},()=>model(scene,type))]))
  let nearby=[],refresh=-1
  function update(state,t,speed){
    const now=Date.now()
    if(t>=refresh){
      refresh=t+.28
      const count={coins:0,cloth:0,wood:0}
      for(const list of Object.values(pools))for(const obj of list)obj.root.visible=false
      nearby=items.filter(b=>life.data.picked[b.id]>now?false:Math.hypot(b.x-state.x,b.z-state.z)<17)
      nearby.sort((a,b)=>Math.hypot(a.x-state.x,a.z-state.z)-Math.hypot(b.x-state.x,b.z-state.z))
      for(const b of nearby){
        const obj=pools[b.type][count[b.type]++]
        b.obj=obj
        if(!obj)continue
        obj.root.visible=true;obj.root.position.set(b.x,0,b.z)
      }
    }
    for(const b of nearby){
      if(!b.obj||!b.obj.root.visible)continue
      const {body,root}=b.obj
      body.position.y=.627+.091*Math.sin(t*2.4+b.x)
      body.rotation.y=t*(b.type==='coins'?1.96:.94)+b.z
      if(speed>.01&&Math.hypot(b.x-state.x,b.z-state.z)<.981){
        const bonus=life.pickup(b,now)
        if(bonus!==undefined){root.visible=false;collect(b,bonus)}
      }
    }
  }
  return {items,update,refresh(){refresh=-1},hide(){for(const b of nearby)if(b.obj)b.obj.root.visible=false}}
}

