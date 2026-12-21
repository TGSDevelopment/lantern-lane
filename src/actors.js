import * as T from 'three'
import {group,box,oval,cyl,rod,curve,mesh,shadow,bake,pi} from './art.js'

const cream='#fff2db',ink='#36253a',pink='#ff91a3',gum='#fb6295',gold='#ffbd56'
const coats={
  tabby:['#9895a1','#55536a','#ffbb49'],
  raccoon:['#938785','#43384b','#78bfaf'],
  rat:['#b29da9','#816882','#ee8691'],
  bunny:['#ffe7cd','#b87d75','#d85875'],
  bear:['#c28256','#814743','#6597b4'],
  fox:['#ee8750','#9c4940','#8b73bb']
}
function heart(p,x,y,z,r){
  for(const s of [-1,1])oval(p,cream,x,y,z+s*r*.34,r*.22,r*.83,r*.49).rotation.x=s*.62
}
const earGeo=new T.ConeGeometry(1,1,8)
function face(p,kind,fur,dark){
  const cat=kind==='tabby',coon=kind==='raccoon',rat=kind==='rat'
  const h=group(p)
  oval(h,fur,0,0,0,.54,.47,.475)
  for(const s of [-1,1]){
    if(cat||kind==='fox'){
      const ear=group(h,.352*s,.395,.116);ear.rotation.z=-s*.34
      mesh(ear,earGeo,fur,0,0,0,.212,.58,.145)
      mesh(ear,earGeo,pink,0,.02,.063,.156,.4,.117)
      oval(ear,fur,0,.266,0,.028)
    }else{
      const long=kind==='bunny',r=rat?.249:coon?.19:.17
      const ear=group(h,.345*s,rat||coon?.402:.35,rat||coon?.109:0);ear.rotation.z=-s*.29
      oval(ear,coon?dark:fur,0,long?.15:0,0,r,long?.41:r,.11)
      oval(ear,rat?'#ffacb9':pink,0,long?.15:0,.045,r*.74,long?.32:r*.72,.085)
    }
    if(coon)oval(h,dark,.24*s,.018,.367,.254,.151,.089).rotation.y=s*.52
    if(cat){
      for(let i=0;i<2;i++)oval(h,dark,.475*s,.09-i*.12,.085,.064,.044,.235).rotation.x=.1
    }
    oval(h,cream,.132*s,-.125,.34,.243,.194,.121).rotation.y=.33*s
    oval(h,ink,.224*s,.011,.439,.047,.067,.029)
    oval(h,'!#fffcf4',.224*s-.011,.036,.465,.014)
    oval(h,pink,.309*s,-.077,.39,.075,.034,.022).rotation.y=s*.62
    if(cat||rat)for(let i=0;i<2;i++)rod(h,dark,[s*.32,-.123-i*.045,.369],[s*.56,-.10-i*.105,.37],.008)
    curve(h,ink,[[0,-.108,.495],[s*.046,-.144,.49],[s*.087,-.121,.477]],.009,7)
  }
  oval(h,rat?pink:ink,0,-.078,.481,rat?.083:.046,rat?.065:.031,rat?.075:.032)
  if(cat)for(let i=-1;i<=1;i++){
    oval(h,dark,i*.105,.35,.246,.034,.077,.15).rotation.x=-.78
    oval(h,dark,i*.139,.153,-.405,.055,.173,.061).rotation.x=-.31
  }
  return h
}
function headset(h){
  const g=group(h)
  for(const [r,y,c] of [[.062,0,'#ab3f71'],[.055,.038,'#ff8fb4']]){
    curve(g,c,Array.from({length:17},(_,i)=>[.554*Math.cos(i*pi/16),.535*Math.sin(i*pi/16)+y,.045]),r,32)
  }
  for(const s of [-1,1]){
    oval(g,'#962e62',s*.5,0,.054,.108,.23,.21)
    oval(g,gum,s*.566,0,.054,.114,.218,.204)
    oval(g,'#ffa3c4',s*.634,0,.054,.066,.175,.165)
    oval(g,'#fc79a7',s*.668,0,.054,.044,.139,.13)
    heart(g,s*.712,0,.054,.096)
  }
  return g
}
const tire=new T.TorusGeometry(.38,.046,10,40),rim=new T.TorusGeometry(.321,.022,8,40)
function bicycle(p){
  const mint='#43c6bc',sea='#26938d',bike=group(p),wheels=[]
  for(const s of [-1,1]){
    const w=group(bike,0,.426,s*.736)
    mesh(w,tire,ink,0,0,0).rotation.y=pi/2
    mesh(w,rim,cream,0,0,0).rotation.y=pi/2
    for(let i=0;i<8;i++)rod(w,'#b5adad',[0,.32*Math.cos(i*pi/8),.32*Math.sin(i*pi/8)],[0,-.32*Math.cos(i*pi/8),-.32*Math.sin(i*pi/8)],.007)
    rod(w,gold,[-.081,0,0],[.081,0,0],.054)
    wheels.push(w)
    for(const a of [-1,1]){
      rod(bike,sea,[a*.062,.426,s*.736],[a*.045,.897,s>0?.519:-.19],.029)
      rod(bike,mint,[a*.062,.426,-.736],[a*.045,.448,0],.022)
    }
  }
  rod(bike,mint,[0,.427,0],[0,.935,-.21],.048)
  rod(bike,mint,[0,.414,0],[0,.87,.525],.049)
  rod(bike,mint,[0,.84,-.173],[0,.715,.35],.039)
  rod(bike,sea,[0,.814,.56],[0,1.187,.451],.041)
  rod(bike,gold,[-.395,1.187,.451],[.395,1.187,.451],.03)
  oval(bike,'#86484b',0,.937,-.198,.179,.066,.199)
  for(const s of [-1,1])rod(bike,'#884954',[s*.392,1.187,.451],[s*.28,1.187,.451],.049)
  oval(bike,gold,.21,1.235,.451,.057)
  const basket=group(bike,0,1.094,.773)
  box(basket,'#b56d3d',0,0,0,.472,.268,.349)
  for(let i=-2;i<=2;i++)box(basket,'#f4b763',0,i*.058,0,.494,.029,.364)
  for(let i=-2;i<=2;i++)box(basket,'#ed9c54',i*.103,0,0,.019,.262,.383)
  for(let i=0;i<8;i++){
    const x=Math.sin(i*9)*.178,z=Math.cos(i*4)*.108
    oval(basket,'#6a9658',x,.157,z,.073,.132,.071).rotation.z=-x*3
    oval(basket,[cream,gum,gold][i%3],x,.243+Math.sin(i)*.046,z,.074)
  }
  oval(basket,'!#fff3bb',0,-.08,.201,.068)
  const crank=group(bike,0,.444,0)
  for(const s of [-1,1]){
    rod(crank,gold,[.15*s,0,0],[.15*s,.158*s,0],.018)
    box(crank,ink,.208*s,.158*s,0,.146,.044,.111)
  }
  bake(bike.children[0]);bake(bike.children[1]);bake(basket)
  return {bike,wheels,crank}
}
export function animal(parent,kind,hero=false){
  const [fur,dark,coat]=coats[kind],root=group(parent),body=group(root),torso=group(body)
  const fat=['rat','raccoon','bear'].includes(kind)
  const bike=hero?bicycle(root):null
  oval(torso,coat,0,0,0,fat?.42:.345,.389,fat?.37:.308)
  oval(torso,cream,0,.225,.056,.324,.082,.295)
  for(let i=0;i<2;i++)oval(torso,'#ae6840',0,.08-.108*i,fat?.368:.306,.025)
  const h=face(body,kind,fur,dark)
  bake(h); const phones=hero?headset(h):null
  if(phones)bake(phones)
  const arms=[],feet=[],legs=[]
  for(const s of [-1,1]){
    const arm=group(body,s*.319,.126,0)
    oval(arm,coat,0,-.145,0,.118,.191,.124)
    oval(arm,cream,0,-.313,0,.095,.102,.098)
    arms.push(arm)
    feet.push(oval(root,cream,0,0,0,.121,.094,.149))
    legs.push(oval(root,fur,0,0,0,.123,.21,.115))
  }
  const tail=group(body,0,-.157,-.25)
  if(kind==='rat')curve(tail,pink,[[0,0,0],[0,-.08,-.5],[.22,.05,-.85],[.28,.26,-.76]],.036)
  else if(kind==='bunny'||kind==='bear')oval(tail,cream,0,0,-.11,.127)
  else for(let i=0;i<16;i++){
    const u=i/15,r=(fat?.156:.097)*(1+.23*Math.sin(pi*u))
    oval(tail,i>13?cream:Math.floor(i/3)%2?dark:fur,.234*u,-.085*Math.sin(u*pi)+.414*u*u,-.73*Math.sin(u*1.63),r)
  }
  bake(tail);bake(torso)
  const shade=shadow(root,0,0,1.75,hero?2.85:1.41)
  const tires=[-.736,.736].map(z=>shadow(root,0,z,.47,.94));const up=new T.Vector3(0,1,0)
  let step=0
  function animate(time,dt,speed,riding=false,wear=false,sitting=false){
    if(bike){
      bike.bike.visible=riding;phones.visible=wear
      for(const w of bike.wheels)w.rotation.x+=speed*dt/.421
      bike.crank.rotation.x=step
    }
    step+=dt*speed*(riding?1.8:4)
    const bob=Math.sin(2.66*time)*.015+(riding?0:Math.abs(Math.sin(step))*.056)
    body.position.set(0,(sitting?.856:riding?1.197:.621)+bob,riding?-.134:0)
    h.position.set(0,.533+bob*.5,riding?.068:0)
    h.rotation.z=Math.sin(time*1.7)*.029
    h.rotation.y=Math.sin(time*1.26)*.091
    tail.rotation.y=Math.sin(time*2)*.31
    for(let i=0;i<2;i++){
      const s=i*2-1,sw=Math.sin(step)*s
      arms[i].rotation.x=riding?-1.316:sw*.6
      arms[i].position.z=riding?.221:0
      const v=feet[i].position
      v.set(.207*s,sitting?.364:riding?.522+.158*s*Math.cos(step):.099+Math.max(0,s*Math.cos(step))*(speed?.095:0),sitting?.456:riding?.158*sw:.174*sw)
      const dir=new T.Vector3(.178*s,body.position.y-.125,body.position.z).sub(v)
      legs[i].position.copy(v).addScaledVector(dir,.5)
      legs[i].scale.y=dir.length()*.59
      legs[i].quaternion.setFromUnitVectors(up,dir.normalize())
    }
    for(const t of tires)t.visible=riding;shade.scale.y=riding?2.9:1.5
  }
  animate(0,0,0)
  // stride is the walk cycle's phase, so footsteps can land in time with it.
  return {root,animate,kind,stride:()=>step}
}



