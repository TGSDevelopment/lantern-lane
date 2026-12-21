import * as T from 'three'
import {bake,box,cyl,floor,glow,group,oval,paint,pi,plane,pool,rod,shadow,sign} from './art.js'
import {charm,ivy} from './ornaments.js'
import {flowers} from './scenery.js'
import {rug,windowPane} from './interiors.js'
import {homes,catalog} from './progress.js'
import {motes} from './sparkles.js'

const walnut='#643a40',oak='#b56a48',linen='#ffe6c5',gold='#e9ac56',navy='#453250'
export function picture(g,item){
  const sunset=item.id==='sketch'
  const map=paint(360,254,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,sunset?'#b96f98':'#2a255d')
    gradient.addColorStop(.7,sunset?'#ffbc88':'#985da0')
    gradient.addColorStop(1,'#e9a19e')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    c.fillStyle='#ffe7a7';c.beginPath();c.arc(sunset?100:260,90,44,0,2*pi);c.fill()
    for(let i=0;i<30;i++)c.fillRect(i*89%360,i*17%138,3,3)
    for(let i=0;i<15;i++){
      const y=152+Math.cos(i*2.3)*27
      c.fillStyle='#673e62';c.fillRect(i*25,y,26,125)
      c.fillStyle='#ffdc97';c.fillRect(i*25+10,y+12,7,10)
    }
    c.strokeStyle='#39284b';c.lineWidth=7
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(180,25);c.quadraticCurveTo(180,126,180+s*57,197);c.stroke()
    }
    for(let i=1;i<=4;i++)c.fillRect(180-i*i*3,44+i*36,6*i*i,5)
  })
  box(g,oak,0,0,0,2.1,1.56,.13)
  box(g,gold,0,0,.069,1.99,1.45,.03)
  plane(g,new T.MeshBasicMaterial({map}),0,0,.092,1.83,1.29)
}
function furnish(g,item,X,Z){
  const {slot,id,color}=item
  if(slot==='art')picture(group(g,1.99,2.36,-Z+.129),item)
  if(slot==='rug')floor(g,rug(id==='violet'?2:4,color),0,.01,.49,4.36,2.98)
  if(slot==='lamp'){
    const x=X-1.23,z=-Z+.684
    cyl(g,gold,x,1.346,z,.044,.822);cyl(g,gold,x,.976,z,.208,.093)
    cyl(g,color,x,1.681,z,.323,.378)
    oval(g,'!#fff6bc',x,1.492,z,.182,.11,.18)
    glow(g,x,1.438,z,2.76)
    const lamp=new T.PointLight('#ffaa54',3,3.64);lamp.position.set(x,1.446,z+.18);g.add(lamp)
  }
  if(slot==='seat'){
    const a=group(g,X-.887,0,.46,-pi/2)
    box(a,walnut,0,.273,0,2.235,.459,.926)
    box(a,color,0,.973,-.389,2.276,.982,.264)
    for(const s of [-1,1]){
      box(a,color,s*.519,.572,0,.986,.228,.884)
      box(a,color,s*1.039,.643,0,.217,.564,1.01)
      if(id==='rose')oval(a,linen,s*.692,.966,-.041,.304,.327,.14).rotation.z=s*.19
    }
    shadow(a,0,0,3.26,1.84)
    return {x:X-.887,z:.46,w:1.04,d:2.25}
  }
  if(slot==='shelf'){
    const a=group(g,-X+.597,0,1.378,pi/2)
    box(a,oak,0,.623,0,1.852,1.242,.672)
    box(a,navy,0,.651,.35,1.689,1.046,.039)
    for(let j=0;j<2;j++){
      box(a,walnut,0,.119+j*.538,.329,1.86,.079,.282)
      for(let k=0;k<10;k++)box(a,[gold,color,linen,'#cb5a63'][(k+j)%4],k*.161-.724,.364+j*.539,.4,.143,.426,.171)
    }
    if(id==='stereo'){
      box(a,navy,0,1.331,0,1.71,.287,.629)
      for(let i=-1;i<=1;i++)cyl(a,i?navy:gold,0,1.508+i*.015,0,i?.249:.074,.024)
    }else flowers(a,0,0,1.02,false,1.26)
    return {x:-X+.597,z:1.378,w:.902,d:1.852}
  }
  if(slot==='plant'){
    const a=group(g,-X+.565,0,Z-.593)
    cyl(a,oak,0,.295,0,.297,.59)
    cyl(a,linen,0,.525,0,.327,.101)
    cyl(a,walnut,0,.917,0,.062,.92)
    for(let i=0;i<13;i++){
      const y=1.01+.304*Math.sin(i*5.67)
      oval(a,color,.246*Math.sin(i*2.4),y+.365,.243*Math.cos(i*2.4),.238,.384,.241).rotation.z=i
    }
    if(id==='cherry')for(let i=0;i<9;i++)oval(a,linen,.43*Math.sin(i*2.4),1.46+.317*Math.sin(i),.43*Math.cos(i*2.4),.086)
    return {x:-X+.565,z:Z-.593,w:.7,d:.7}
  }
  if(slot==='toy'){
    const a=group(g,X-2.456,.975,-Z+.639)
    oval(a,color,0,.185,0,.184,.189,.156);oval(a,color,0,.446,0,.247,.207,.204)
    for(const s of [-1,1]){
      oval(a,color,s*.107,.681,0,.078,.171,.077)
      oval(a,navy,s*.093,.462,.191,.027)
    }
    oval(a,linen,0,.39,.202,.041)
  }
  if(slot==='quilt'){
    const a=group(g,-X+1.628,.896,-Z+2.032)
    box(a,color,0,0,0,2.213,.182,1.914)
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const patch=box(a,linen,i*.398,.102,j*.54,.153,.009,.153)
      patch.rotation.y=pi/4
    }
  }
}

export function apartment(level){
  const {w,d,trim,walls:wall}=homes[level],X=w/2,Z=d/2
  const scene=new T.Scene(),g=group(scene),walls=[],solid=[],items=[]
  scene.background=new T.Color('#54324c')
  scene.add(new T.HemisphereLight('#fff0fc','#d085ad',1.5))
  const sun=new T.DirectionalLight('#ffcca2',1.64)
  sun.position.set(-3,6,4);scene.add(sun)
  const light=new T.PointLight('#ffb264',16,8)
  light.position.set(-1,3.36,-2);scene.add(light)
  const glints=motes(scene,Array.from({length:66},(_,i)=>[
    Math.sin(i*69)*(X-.5),.72+(i*1.321)%3.72,Math.cos(i*52)*(Z-.5),.161
  ]),'#ffce73',.21)
  const front=Z-.59
  const wardrobeX=level?-2:2.42
  const activities=[
    {kind:'wardrobe',x:wardrobeX,z:Z-.81,action:'Open wardrobe',range:1.66},
    {kind:'exit',x:0,z:front,action:'Go outside',range:1.14},
    {kind:'decorate',x:X-1.861,z:-Z+1.32,action:'Decorate home',range:1.94},
    {kind:'journal',x:-X+1.763,z:-Z+2.694,action:'Open journal',range:1.72}
  ]
  for(let i=0;i<d*3;i++){
    box(g,['#ba7559','#c3825c','#cc865d'][i%3],0,-.059,-Z+(i+.5)/3,w,.117,.329)
    for(let j=-1;j<=1;j++)box(g,'#925757',j*3+i%3-1,.001,-Z+(i+.5)/3,.014,.007,.323)
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2,D=i%2?X:Z,W=i%2?d:w
    const side=group(scene,-Math.sin(a)*D,0,-Math.cos(a)*D,a)
    walls.push(side)
    box(side,wall,0,3,-.121,W,6,.24)
    for(let j=1;j<W*3;j++)box(side,'#ffdbb9',j/3-W/2,2.77,.014,.022,3.34,.013)
    box(side,trim,0,.571,0,W,1.14,.138)
    for(const y of [.103,1.15,4.312])box(side,oak,0,y,.068,W,.101,.164)
    if(i===2){
      // Hang the wardrobe on the cutaway wall so it never hides the explorer.
      const armoire=group(side,-wardrobeX,0,.41)
      box(armoire,walnut,0,1.25,0,1.58,2.5,.68)
      for(const s of [-1,1]){
        box(armoire,oak,s*.377,1.25,.35,.734,2.32,.068)
        box(armoire,trim,s*.377,1.42,.393,.605,1.77,.034)
        oval(armoire,gold,s*.127,1.16,.446,.064)
      }
      box(armoire,oak,0,2.52,0,1.71,.135,.804)
      sign(armoire,'Wardrobe',0,2.072,.421,1.24,.366,trim)
      solid.push({x:wardrobeX,z:Z-.41,w:1.58,d:.82})
      box(side,oak,0,1.468,.094,1.96,2.94,.199)
      sign(side,'SORTIE',0,1.92,.2,1.289,.398,trim)
      oval(side,gold,.74,1.16,.225,.081)
    }else if(i===0){
      windowPane(side,-.52)
      for(let j=0;j<17;j++){
        const x=(j-8)*(w-.4)/16,y=4.216-.47*Math.cos(x*1.19)
        oval(side,'!#ffe38b',x,y,.466,.057)
        glow(side,x,y,.466,.61)
        if(j%4===0)charm(side,x,y,.452,.44,.131)
      }
      ivy(side,-X+1.496,3.37,.139,2.081)
    }else windowPane(side,0)
    bake(side)
  }
  const bed=group(g,-X+1.628,0,-Z+1.628)
  box(bed,walnut,0,.341,0,2.18,.529,2.756)
  box(bed,oak,0,.768,-1.332,2.244,1.34,.17)
  box(bed,linen,0,.684,0,2.154,.271,2.752)
  box(bed,trim,0,.844,.408,2.18,.127,1.883)
  for(const s of [-1,1])oval(bed,'#fff2d8',s*.515,.876,-.88,.478,.162,.347)
  shadow(bed,0,0,3.2,4)
  solid.push({x:-X+1.628,z:-Z+1.628,w:2.22,d:2.79})
  const desk=group(g,X-1.88,0,-Z+.634)
  box(desk,oak,0,.863,0,2.714,.174,.973)
  for(const s of [-1,1])box(desk,walnut,s*1.143,.436,0,.138,.877,.88)
  box(desk,linen,0,.972,.093,.55,.036,.378).rotation.y=.27
  oval(desk,'#ba3957',0,1.011,.094,.049,.016,.049)
  solid.push({x:X-1.88,z:-Z+.634,w:2.71,d:1})
  const l=group(g,-X+3.108,0,-Z+.632)
  cyl(l,walnut,0,.631,0,.059,1.226)
  cyl(l,trim,0,1.396,0,.334,.492)
  oval(l,'!#ffe9a9',0,1.148,0,.208,.13,.21);glow(l,0,1.097,0,1.643);pool(l,0,0,2.8)
  sign(g,'PARIS   ↓',0,.02,front,1.967,.553,trim).rotation.x=-pi/2
  if(level>0){
    const bar=group(g,X-2.291,0,Z-.664,pi)
    box(bar,trim,0,.548,0,3.311,1.091,.959);box(bar,linen,0,1.122,0,3.397,.094,1.022)
    for(let j=0;j<4;j++)cyl(bar,j%2?gold:oak,j*.393-.574,1.325,0,.135,.312)
    solid.push({x:X-2.29,z:Z-.664,w:3.397,d:1.022})
    const nook=group(g,-X+1.65,0,Z-1.28)
    box(nook,oak,0,.29,0,1.76,.563,.836)
    box(nook,linen,0,.619,0,1.815,.173,.848)
    box(nook,trim,0,.933,.376,1.836,.891,.167)
    solid.push({x:-X+1.65,z:Z-1.28,w:1.83,d:.93})
  }
  if(level===2){
    floor(g,'#688061',0,.005,-Z+1.65,5.24,3.26)
    for(const s of [-1,1])flowers(g,s*1.85,-Z+1.34,1.25)
    const f=group(g,0,0,-Z+1.61)
    cyl(f,linen,0,.22,0,1.001,.44);cyl(f,'!#89dce2',0,.45,0,.913,.033)
    cyl(f,oak,0,.824,0,.128,.928);oval(f,'!#ffed88',0,1.279,0,.233);glow(f,0,1.279,0,2.68)
    solid.push({x:0,z:-Z+1.61,w:5,d:1.82})
  }
  bake(g)
  const base=solid.length
  for(const item of catalog){
    const root=group(scene)
    const bounds=furnish(root,item,X,Z)
    bake(root);items.push({root,item,bounds})
  }
  function decorate(placed){
    solid.length=base
    for(const {root,item,bounds} of items){
      root.visible=placed[item.slot]===item.id
      if(root.visible&&bounds)solid.push(bounds)
    }
  }
  function valid(x,z){
    return Math.abs(x)<X-.397&&Math.abs(z)<Z-.291&&
      !solid.some(b=>Math.abs(x-b.x)<b.w/2+.348&&Math.abs(z-b.z)<b.d/2+.348)
  }
  function clearView(camera){
    walls[0].visible=camera.position.z>-Z
    walls[1].visible=camera.position.x>-X
    walls[2].visible=camera.position.z<Z
    walls[3].visible=camera.position.x<X
  }
  return {scene,solid,walkers:[],activities,valid,decorate,clearView,update:t=>glints(t),w,d,exitZ:Z-.375}
}
