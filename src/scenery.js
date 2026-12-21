import * as T from 'three'
import {pi,rand,pick,group,mesh,paint,box,cyl,glow,oval,leaf,rod,sign,plane,floor,shadow,pool,curve} from './art.js'
import {canopy,ivy,crown} from './ornaments.js'
import {atelier} from './outfits.js'
const iron='#493651',wood='#8f5050',cream='#ffe1ae',brass='#fbb053',green='#42695b'
export function cobbles(){
  const tex=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#947588';ctx.fillRect(0,0,w,h)
    for(let row=0;row<32;row++)for(let col=-1;col<16;col++){
      const x=(col+row%2*.5)*64,y=row*32
      ctx.fillStyle=pick(['#ab8994','#b28f9e','#b6929a','#b6939c','#b28f99','#ae8898','#b898a0'])
      ctx.beginPath();ctx.roundRect(x+1,y+1,62,30,3+rand()*5);ctx.fill()
      ctx.fillStyle='rgba(255,218,181,.29)';ctx.fillRect(x+7,y+2,49,1.5)
      for(let i=0;i<12;i++){
        ctx.fillStyle=rand()<.5?'#866b8015':'#fff4cc19'
        ctx.fillRect(x+rand()*64,y+rand()*32,rand()*6,rand()*3)
      }
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(18,20)
  return new T.MeshLambertMaterial({map:tex})
}
export function tower(p,x,z){
  const g=group(p,x,0,z),steel='#643f51',lit='!#ffce64'
  const levels=[[0,6.35],[2,5.36],[4.4,4.36],[6.6,3.38],[8.7,2.54],[10.6,1.95],[12.7,1.44],[15.5,1.04],[18.6,.77],[21.7,.51],[24.6,.35]]
  for(let s=0;s<4;s++){
    const a=group(g,0,0,0,s*pi/2)
    for(let i=1;i<levels.length;i++){
      const [y,r]=levels[i-1],[h,R]=levels[i],u=i<6?.21:.118
      rod(a,steel,[r,y,r],[R,h,R],u)
      const k=i<6?.64:-1
      rod(a,steel,[r*k,y,r],[R*k,h,R],u*.71)
      for(const [m,n] of [[1,k],[k,1]]){
        rod(a,steel,[r*m,y,r],[R*n,h,R],u*.48)
        rod(a,lit,[r*m,y,r+.1],[R*n,h,R+.1],.041)
      }
      rod(a,steel,[R*k,h,R],[R,h,R],u*.56)
      for(let j=0;j<5;j++)oval(a,lit,(r+(R-r)*j/5)+u*.76,y+(h-y)*j/5,(r+(R-r)*j/5)+u*.76,.077)
    }
    const arch=Array.from({length:21},(_,i)=>{const t=i/10-1,y=5.35-3.75*t*t;return [t*4.66,y,6.39-y*.454]})
    curve(a,steel,arch,.234)
    curve(a,lit,arch.map(([x,y,z])=>[x,y-.18,z+.17]),.066)
    for(let i=1;i<20;i++){
      const [x,y,z]=arch[i];rod(a,steel,[x,y,z],[x*.78,6.51,3.28],.061)
    }
  }
  for(const [y,r] of [[6.6,7.97],[10.6,4.73],[24.6,1.68]]){
    box(g,steel,0,y,0,r,.58,r);box(g,lit,0,y+.191,0,r+.08,.112,r+.08)
    box(g,steel,0,y+.5,0,r*.92,.17,r*.92)
  }
  cyl(g,steel,0,25.84,0,.116,2.6);oval(g,lit,0,27.16,0,.178);glow(g,0,27.16,0,3.8)
}
export function tree(p,x,z,size=1,blossom=true){
  const g=group(p,x,0,z,rand()*pi*2);g.scale.setScalar(size)
  shadow(g,0,0,4.6,3.6)
  const bark='#694153'
  cyl(g,bark,0,1.38,0,.201,2.76)
  for(let i=0;i<5;i++){
    const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a)
    rod(g,bark,[0,1.34+rand()*.75,0],[dx*1.25,3.4,dz*1.25],.097)
    rod(g,bark,[0,.57,0],[dx*.52,.03,dz*.52],.107)
  }
  const palette=blossom?['#c65f84','#e27790','#ff96aa','#ffb4b6','#ffd0c4']:['#416057','#57755a','#839755','#adb35f','#c8c571']
  for(let i=0;i<39;i++){
    const a=i*2.4,r=rand()**.5*1.87,h=(1.97-r)*.847+rand()*1.31,s=.52+rand()*.618
    leaf(g,palette[Math.min(4,Math.floor(h*1.79))],Math.sin(a)*r,2.95+h,Math.cos(a)*r,s,s*.902,s*.92).rotation.y=a
  }
  for(let i=0;i<25;i++){
    const a=i*2.4,r=rand()*2.2
    leaf(g,pick(palette.slice(2)),Math.sin(a)*r,2.48+rand()*.98,Math.cos(a)*r,.186,.21,.166)
  }
  if(Math.abs(x)<55&&z<53&&z>-61)canopy(g,blossom)
}
export function flowers(p,x,z,w=1.5,pot=true,y=0){
  const g=group(p,x,y,z)
  if(pot){
    box(g,'#9f5153',0,.213,0,w,.426,.55)
    box(g,'#c77860',0,.392,0,w+.061,.099,.611)
  }
  const base=pot?.44:.04
  for(let i=0;i<w*6;i++){
    const xx=rand()*w-w/2,zz=rand()*.4-.2,yy=base+rand()*.21
    leaf(g,pick(['#527449','#657f4c','#95a252']),xx,yy,zz,.245,.271,.22)
    for(let j=0;j<2;j++){
      leaf(g,pick(['#fff1c6','#ff7094','#fc5273','#ffbf39']),xx+rand()*.29-.14,yy+.183+rand()*.092,zz+rand()*.21-.1,.113,.09,.11)
    }
  }
}
export function lamp(p,x,z){
  const g=group(p,x,0,z)
  shadow(g,0,0,1.22);pool(g,0,.153,5.8,4)
  for(const [y,r,h] of [[.08,.235,.16],[.3,.155,.47],[.59,.126,.1],[1.61,.061,2.25],[2.72,.147,.145],[2.83,.251,.071],[3.55,.344,.077],[3.63,.237,.118],[3.744,.136,.1]])cyl(g,iron,0,y,0,r,h)
  for(const y of [.59,2.57,3.83])oval(g,brass,0,y,0,.096)
  box(g,'!#ffe7a1',0,3.19,0,.394,.671,.394)
  for(const a of [-1,1])for(const b of [-1,1])rod(g,iron,[a*.189,2.83,b*.189],[a*.252,3.55,b*.252],.026)
  glow(g,0,3.19,0,3.88);crown(g,0,3.535,0)
}
export function bench(p,x,z,a){
  const g=group(p,x,0,z,a)
  shadow(g,0,0,3.5,1.7)
  for(const s of [-1,1]){
    box(g,iron,s*.846,.267,0,.101,.54,.64)
    box(g,iron,s*.846,.784,-.295,.081,.754,.094)
    box(g,iron,s*.846,.706,0,.083,.07,.641)
  }
  for(let i=-1;i<=1;i++){
    box(g,wood,0,.479,i*.214,2.29,.11,.19)
    box(g,'#a15e50',0,.946+i*.174,-.227,2.29,.144,.089)
  }
}
export const shops=[
 ['Café Rosalie','#ad3549','#ffbfb1'],['Boulangerie','#387371','#ffdcab'],['Les Bouquins','#765078','#ffc2a7'],['Fleuriste','#477465','#ffb7ae'],['Pâtisserie','#c85d72','#ffe1b0'],['Vinyles','#474268','#eaa296']
 ,['Arcade Étoile','#643c85','#ca90c3']
 ,['Maison Lilas','#995574','#ecb7ac'],['Port Lumière','#387778','#fed2b9'],['Ciel de Paris','#715289','#f5b1bc']
 ,['Atelier','#914467','#f6c5b3']
]
export function facade(parent,x,z,a,id,floors=3,detail=true){
  const [name,color,tint]=shops[id%shops.length],g=group(parent,x,0,z,a),w=8,H=3.76+floors*2.83
  const stone='#ffe0b7',roof=pick(['#4e4666','#675275','#53516a'])
  box(g,tint,0,H*.5,-3.94,w,H,7.88)
  box(g,roof,0,H+1.07,-3.94,w,2.15,7.87)
  // Wrap the upstairs apartments and their lit windows around the block.
  for(const side of [-1,1,2]){
    const wall=group(g,side===2?0:side*4,0,side===2?-7.88:-3.94,side*pi/2)
    box(wall,'#c18076',0,.53,.021,7.82,1.06,.071)
    for(let level=0;level<=floors;level++){
      const Y=level?2.15+level*2.83:2.19
      for(let i=-1;i<=1;i++){
        const X=i*2.42
        box(wall,iron,X,Y,.042,1.32,1.71,.101)
        box(wall,(level+i+side+id)%3?'!#ffbd72':'#8d697e',X,Y,.102,1.14,1.53,.047)
        box(wall,iron,X,Y,.143,.073,1.61,.053)
        box(wall,iron,X,Y+.164,.143,1.19,.082,.052)
        box(wall,stone,X,Y-.878,.1,1.564,.142,.296)
      }
    }
    if(side===2)shadow(wall,0,0,11,3)
  }
  shadow(g,0,.44,11,3.9)
  for(const [y,h] of [[3.69,.235],[H,.24],[H+.2,.168],[H+2.12,.127]])box(g,y>H?roof:stone,0,y,-3.94,w+.12,h,8.29)
  for(const s of [-1,1]){
    box(g,stone,s*3.82,H*.5,0,.34,H,.31)
    box(g,wood,s*3.02,H+2.36,-1.947,.54,1.733,.693)
    cyl(g,roof,s*3.02,H+3.27,-1.947,.208,.372)
  }
  for(let j=0;j<=floors;j++){
    const dormer=j===floors,y=4.98+j*2.83-(dormer?.16:0)
    if(!dormer)box(g,stone,0,y-1.16,.116,w,.128,.256)
    for(const X of [-2.54,0,2.54]){
      const glass=pick(['!#ffdf8d','!#ffc374','!#ffb16a','#695474','#584e69'])
      const h=dormer?1.236:1.912
      box(g,stone,X,y,.084,1.426,h+.231,.236)
      box(g,iron,X,y,.193,1.226,h+.076,.087)
      box(g,glass,X,y,.242,1.08,h,.032)
      box(g,iron,X,y,.28,.064,h,.078)
      box(g,iron,X,y+.126,.28,1.074,.063,.078)
      if(dormer){
        box(g,roof,X,y+.861,.057,1.622,.238,.933)
      }else if(detail){
        box(g,stone,X,y-.966,.373,1.874,.127,.764)
        box(g,iron,X,y-.279,.717,1.741,.066,.073)
        for(let i=-4;i<=4;i++)box(g,iron,X+i*.206,y-.632,.717,.032,.674,.039)
        if(rand()<.38)flowers(g,X,.514,1.319,false,y-.843)
        if(j===0||j===1&&X===0)ivy(g,X,y-.919,.849,1.62)
      }
    }
  }
  box(g,color,0,1.733,.139,7.65,3.462,.316)
  for(const s of [-1,0,1]){
    const X=s*2.253,W=s?2.449:1.618
    box(g,wood,X,1.417,.326,W+.13,2.77,.141)
    box(g,'!#ffb369',X,1.524,.411,W,2.234,.069)
    box(g,'!#ffda84',X,1.412,.452,W,.834,.029)
    box(g,color,X,2.116,.49,W,.072,.118)
    if(s){
      glow(g,X,1.622,.546,2.71)
      for(const k of [-1,1])box(g,color,X+k*.48,1.518,.49,.071,2.28,.119)
      box(g,stone,X,.546,.54,W+.142,.13,.425)
      if(detail)for(let i=-3;i<=3;i++){
        rod(g,brass,[X+i*.34,2.746,1.668],[X+i*.34,2.071,1.668],.008)
        leaf(g,'!#fff398',X+i*.34,2.06,1.668,.047,.081,.047)
        oval(g,pick(['#b75e38','#eb933e','#a45138']),X+i*.32,.726,.576,.168,.116,.123)
      }
    }else{
      oval(g,brass,.571,1.221,.542,.074)
      sign(g,'OUVERT',0,1.732,.548,.74,.278,color)
    }
    pool(g,X,1.345,3.79,3.4)
  }
  sign(g,name,0,3.279,.325,5.874,.628,color)
  for(let i=0;i<20;i++){
    const X=(i-9.5)*.37,C=i%2?cream:color
    box(g,C,X,2.693,.998,.371,.113,1.51).rotation.x=.326
    box(g,C,X,2.347,1.696,.371,.211,.089)
    oval(g,C,X,2.256,1.696,.184,.104,.05)
  }
  if(detail){
    const tag=group(g,-2.84,3.65,1.449,pi/2)
    box(tag,iron,0,.655,-.011,2.788,.084,.073)
    for(const sx of [-1,1])box(tag,iron,sx*.545,.354,0,.046,.576,.051)
    box(tag,color,0,0,0,1.61,.871,.141)
    const label=id===atelier?'ATELIER':['CAFÉ','PAIN','LIVRES','FLEURS','GÂTEAUX','MUSIQUE','ARCADE'][id]||'MAISON'
    for(const s of [-1,1])sign(tag,label,0,0,s*.074,1.6,.866,color).rotation.y=s<0?pi:0
  }
  if(id===6)for(let i=-9;i<=9;i++){
    oval(g,i%2?'!#fff68c':'!#ff99d6',i*.383,2.398,1.789,.074)
    glow(g,i*.383,2.398,1.79,.49)
  }
  return name
}
export function bistro(p,x,z){
  const g=group(p,x,0,z)
  shadow(g,0,0,2.5,2.9)
  cyl(g,iron,0,.406,0,.06,.811);cyl(g,iron,0,.057,0,.334,.095)
  cyl(g,'#ffe3b4',0,.82,0,.556,.099)
  cyl(g,cream,0,.972,0,.106,.23);oval(g,'#ff7381',0,1.147,0,.142)
  cyl(g,'#fff5d3',-.274,.966,.16,.113,.186)
  cyl(g,wood,-.274,1.061,.16,.091,.01)
  for(const s of [-1,1]){
    const a=group(g,0,0,s*.886)
    cyl(a,wood,0,.477,0,.321,.08)
    for(const k of [-1,1]){
      rod(a,iron,[k*.236,0,s*.215],[k*.236,1.093,s*.223],.027)
      rod(a,iron,[k*.236,0,-s*.215],[k*.236,.48,-s*.215],.027)
    }
    box(a,wood,0,.961,s*.217,.548,.254,.068)
  }
}
// A Morris column, the round green poster column of Paris, wrapped in one
// painted texture. The poster faces +x before the group is rotated.
const band=new T.CylinderGeometry(1,1,1,40,1,true)
export function morris(p,x,z,a,poster){
  const g=group(p,x,0,z,a),trim='#2e4a42'
  shadow(g,0,0,1.75);pool(g,.9,0,3.4,3)
  cyl(g,trim,0,.08,0,.63,.16)
  cyl(g,green,0,.22,0,.57,.13)
  cyl(g,brass,0,.305,0,.535,.04)
  cyl(g,green,0,1.27,0,.5,1.9)
  mesh(g,band,new T.MeshBasicMaterial({map:poster,color:'#f1e4d6'}),0,1.255,0,.512,1.62,.512)
  cyl(g,brass,0,2.105,0,.535,.04)
  cyl(g,trim,0,2.2,0,.6,.15)
  for(let i=0;i<16;i++){
    const t=i*pi/8
    oval(g,brass,Math.sin(t)*.585,2.2,Math.cos(t)*.585,.035)
  }
  oval(g,green,0,2.27,0,.56,.44,.56)
  cyl(g,trim,0,2.66,0,.16,.14)
  oval(g,green,0,2.8,0,.17,.16,.17)
  cyl(g,brass,0,2.99,0,.025,.18)
  oval(g,brass,0,3.1,0,.06)
}
export function board(p,x,z){
  const g=group(p,x,0,z,-.64)
  for(const s of [-1,1])box(g,wood,s*.427,.59,0,.094,1.18,.144)
  box(g,wood,0,.695,0,.852,1.14,.114)
  sign(g,'Le Menu',0,.996,.061,.762,.393,'#344449')
  sign(g,'☕',0,.505,.061,.762,.572,'#344449',cream,'64px Arial')
}
