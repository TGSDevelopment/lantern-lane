import * as T from 'three'
import {bake,box,cyl,curve,group,material,mesh,oval,pi,rod} from './art.js'
import {categories,piece} from './outfits.js'

const cream='#fff2db',gold='#ffbd56',ring=new T.TorusGeometry(.148,.018,6,24)
const cone=new T.ConeGeometry(1,1,6)
function star(g,x,y,z,r){
  for(let i=0;i<5;i++){
    const a=i*2*pi/5
    oval(g,'!#ffe39a',x,y+Math.cos(a)*r*.4,z+Math.sin(a)*r*.4,.015,r*.61,r*.29).rotation.x=a
  }
}
function headset(g,id){
  const [band,top,base,cup,edge,center]={
    pink:['#ab3f71','#ff8fb4','#962e62','#fb6295','#ffa3c4','#fc79a7'],
    kitty:['#562e71','#ae86da','#533462','#754890','#ffb2d2','#774990'],
    walnut:['#54353a','#a76443','#492e37','#985333','#f3b762','#a55431'],
    stars:['#262452','#5570cd','#2b2954','#35418b','#86b6ef','#2e285e']
  }[id]
  for(const [r,y,c] of [[.062,0,band],[.055,.038,top]]){
    curve(g,c,Array.from({length:17},(_,i)=>[.554*Math.cos(i*pi/16),.535*Math.sin(i*pi/16)+y,.045]),r,32)
  }
  for(const s of [-1,1]){
    oval(g,base,s*.5,0,.054,.108,.23,.21)
    oval(g,cup,s*.566,0,.054,.114,.218,.204)
    oval(g,edge,s*.634,0,.054,.066,.175,.165)
    oval(g,center,s*.668,0,.054,.044,.139,.13)
    if(id==='stars'){
      star(g,s*.712,0,.054,.114)
      for(let i=0;i<3;i++)oval(g,'!#fff1a9',s*(.14+i*.093),.55-i*.053,-.012,.025)
    }else if(id==='walnut'){
      for(let i=-1;i<=1;i++)oval(g,'#e29954',s*.71,0,.054+i*.05,.009,.103-i*i*.029,.012)
    }else{
      for(const k of [-1,1])oval(g,cream,s*.712,0,.054+k*.033,.021,.08,.047).rotation.x=k*.62
      if(id==='kitty'){
        const ear=group(g,s*.46,.427,.225)
        ear.rotation.z=-s*.4
        mesh(ear,cone,cup,0,0,0,.177,.491,.131)
        for(const k of [-1,1])mesh(ear,cone,edge,0,0,k*.064,.121,.35,.087)
      }
    }
  }
}
export function hat(g,{id,color}){
  if(id==='pom'){
    oval(g,color,0,.537,0,.415,.245,.396)
    oval(g,cream,0,.483,0,.452,.095,.435)
    oval(g,cream,0,.803,0,.115)
  }else{
    g.rotation.z=-.14
    oval(g,color,0,.494,0,.436,.164,.402)
    cyl(g,color,0,.654,0,.036,.113)
    if(id==='artist')for(let i=-1;i<=1;i++)oval(g,[gold,cream,'#ee7e8f'][i+1],.14+i*.071,.526,.36-i*.025,.044)
  }
}
function accessory(g,item,fat){
  const {id,slot,color}=item,w=fat?.42:.345,d=fat?.37:.308
  if(slot==='phones')headset(g,id)
  if(slot==='hat')hat(g,item)
  if(slot==='glasses'){
    for(const s of [-1,1]){
      mesh(g,ring,color,s*.221,.012,.492).rotation.y=s*.23
      rod(g,color,[s*.36,.02,.46],[s*.514,.043,.058],.016)
    }
    curve(g,color,[[-.078,.025,.519],[0,.053,.519],[.078,.025,.519]],.016)
  }
  if(slot==='scarf'){
    oval(g,color,0,.172,0,w+.049,.108,d+.092)
    const end=group(g,-.16,.105,d+.035)
    end.rotation.z=-.23
    box(end,color,0,-.166,0,.148,.326,.058)
    for(const y of [-.251,-.301])box(end,cream,0,y,0,.15,.021,.061)
    for(let i=-2;i<=2;i++)cyl(end,color,i*.031,-.355,0,.012,.073)
    for(const s of [-1,1])oval(g,cream,s*.2,.165,-d*.98,.029,.088,.033)
  }
  if(slot==='bag'){
    for(const s of [-1,1])curve(g,'#834553',[[s*.163,.105,-d],[s*.23,.22,-.05],[s*.204,.087,d*.86],[s*.24,-.15,0],[s*.136,-.08,-d]],.03)
    const pack=group(g,0,-.006,-d-.051)
    box(pack,color,0,0,0,.49,.341,.18)
    oval(pack,color,0,.126,0,.254,.117,.105)
    box(pack,'#794051',0,.044,-.093,.49,.033,.016)
    if(id==='picnic')for(let i=-2;i<=2;i++){
      box(pack,cream,i*.087,0,-.104,.021,.334,.01)
      box(pack,cream,0,i*.064,-.104,.49,.02,.01)
    }
    if(id==='petal')for(let i=0;i<6;i++)oval(pack,cream,.06*Math.sin(i*pi/3),.06*Math.cos(i*pi/3),-.105,.046)
    oval(pack,gold,0,0,-.117,.036)
  }
  if(slot==='coat'){
    for(const s of [-1,1]){
      oval(g,id==='varsity'?gold:cream,s*.106,.127,d-.018,.067,.134,.037).rotation.z=-s*.6
      for(const y of [.035,-.076])oval(g,gold,s*.071,y,d-.005,.023)
    }
    if(id==='varsity'){
      const badge=group(g,0,0,-d,pi/2)
      star(badge,-.005,0,0,.151)
    }
  }
}

// Accessories follow the animated head and torso. Build each style just once per explorer.
export function dresser(head,body,fat,coat,sleeves){
  const cache=new Map(),original=sleeves[0].material
  const phones=group(head)
  function dress(look={}){
    for(const g of cache.values())g.visible=false
    const tint=piece(look.coat)?.color
    for(const m of [coat,...sleeves])m.material=tint?material(tint):original
    for(const slot of Object.keys(categories)){
      const id=look[slot]||(slot==='phones'?'pink':null)
      const item=id==='pink'?{id,slot}:piece(id)
      if(!item||item.slot!==slot)continue
      if(!cache.has(id)){
        const parent=slot==='phones'?phones:['hat','glasses'].includes(slot)?head:body
        const g=group(parent)
        accessory(g,item,fat)
        bake(g);cache.set(id,g)
      }
      cache.get(id).visible=true
    }
  }
  dress()
  return {dress,phones}
}
