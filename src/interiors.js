import * as T from 'three'
import {bake,box,cyl,floor,glow,group,oval,paint,pi,plane,pool,rod,shadow,sign} from './art.js'
import {bistro,flowers,shops} from './scenery.js'
import {animal} from './actors.js'
import {atelier,piece} from './outfits.js'
import {hat} from './clothes.js'
import {human} from './people.js'
import {crown,charm,ivy} from './ornaments.js'
import {motes} from './sparkles.js'

const wood='#915043',walnut='#5b3342',honey='#c27b50',milk='#ffe6b5',gold='#efaa48'
const colors=['#e87578','#5faaa1','#fab048','#836092','#efaa95','#8aa156']
const keepers=[
  ['Rose','The whole street smells of cocoa when I open the windows.','What’s the house special?','Rose hot chocolate. I steep the petals in warm milk while the chocolate melts.'],
  ['Basile','You’re just in time. The second batch is cooling on the rack.','Do you get up very early?','At four, when the only lights on the quay are the lanterns and my oven.'],
  ['Léonie','You can read here as long as you like. Even the chairs have bookmarks.','Can you recommend a book?','Try the blue one by the window. A mouse finds a tiny city inside a station clock.'],
  ['René','Mind the watering can! The camellias have been especially thirsty.','How do I share a flower?','Pick a bloom here, then chat with a friend. You’ll be able to offer it to them.'],
  ['Adèle','I’ve been matching icing colors to tonight’s sunset.','Which one tastes like sunset?','The peach and lavender one. My little secret is a pinch of salt.'],
  ['Théo','The turntable is free. Put on anything you like.','How do you find new music?','I trade records with boat captains. Sometimes a song arrives before its singer does.'],
  ['Zoé','Welcome to Arcade Étoile! The cabinets are free. Keep the coins you win!','Which game should I try?','I love Berry Pop. Look for a big group of the same fruit to score a bunch of points.']
]
const visitors=[
  ['Plume','bunny','My ears got in the cocoa again.','Does that happen often?','Only when I try to count the marshmallows.'],
  ['Miel','bear','I can hear the crust crackling.','What’s your favorite loaf?','The one with walnuts. Each slice has a little surprise.'],
  ['Alba','fox','Shh! I’m three pages from finding out who stole the moon.','Any suspects?','The magpie is awfully fond of shiny things.'],
  ['Lili','tabby','The roses tickle my whiskers.','Do you have a garden?','A window box, three pots, and a very determined tomato.'],
  ['Prune','rat','I’ll trade you two pistachios for a raspberry.','Planning a party?','A tiny tea party for the mice in the attic.'],
  ['Jazz','raccoon','The little hiss before a record starts is my favorite sound.','Do you play anything?','I’m learning drums on a biscuit tin. My neighbors are very patient.'],
  ['Pixel','bunny','I’m trying to jump for every star in Moon Hop.','What’s your lucky number?','Eight! It looks like two little moon buns stacked together.']
]
const browse=[
  ['Order a drink','A rose hot chocolate with a tiny cloud of cream.','A cinnamon latte with a heart in the foam.'],
  ['Try a pastry','A flaky almond croissant, still warm from the oven.','A pain au chocolat for the road.'],
  ['Read a poem','“The river keeps a light for every window.”','“I know the sound of your bicycle before I see you.”'],
  ['Pick a camellia'],['Taste a macaron','Raspberry, with a little crunch and a soft center.','Pistachio with a lemon cream surprise.'],
  ['Listen to records'],['Visit the prize counter','A tiny plush fox sits beside a row of shiny star badges.']
]
import {games as cabinetNames} from './progress.js'
keepers[atelier]=['Sylvie','Bienvenue! Try anything on. I keep a little room in every hat for ears.','What happens to the scraps?','I sew them into secret pockets. Everyone needs a place to hide a tiny treasure.']
visitors[atelier]=['Bobine','fox','Sylvie made me a coat with seven pockets!','What goes in the seventh?','A spare button. I’m still deciding about the other six.']
browse[atelier]=['Try on clothes']
export function windowPane(g,x){
  const tex=paint(288,320,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#342c75');grad.addColorStop(.38,'#9557ae');grad.addColorStop(.61,'#ff8f90');grad.addColorStop(1,'#ffd186')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.fillStyle='#ffedab'
    if(x<0){
      c.shadowColor='#ffae77';c.shadowBlur=21
      c.beginPath();c.arc(200,74,32,-1.56,0.04,true)
      c.arc(231,42,32,1.56,pi,false);c.fill()
      c.shadowBlur=0
    }
    for(let j=0;j<63;j++){
      const X=j*73%288,Y=(j*47+Math.abs(x)*11)%130
      if(j%9===0){c.font='18px Georgia';c.fillText('✦',X,Y)}
      else c.fillRect(X,Y,2,2)
    }
    for(let i=0;i<7;i++){
      const y=160+Math.cos(i*2.8+x)*28
      c.fillStyle='#563d75';c.fillRect(i*46,y,46,186);c.fillRect(i*46+7,y-12,7,19)
      c.fillStyle='#ffd579'
      for(let j=0;j<4;j++)c.fillRect(i*46+13,y+11+j*28,12,16)
    }
  })
  box(g,walnut,x,2.47,.055,2.72,3.18,.097)
  plane(g,new T.MeshBasicMaterial({map:tex}),x,2.47,.11,2.55,3.05)
  box(g,wood,x,2.47,.146,.071,3.12,.08)
  box(g,wood,x,2.91,.146,2.64,.071,.08)
  box(g,honey,x,.906,.172,2.96,.133,.514)
  flowers(g,x,.217,1.89,false,.99)
  ivy(g,x,4.096,.224,2.877)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(g,i%2?'#b64c63':'#8c4356',x+s*(1.38+i*.083),2.48,.149+i*.04,.124,3.27,.13)
    box(g,gold,x+s*1.459,2.02,.31,.386,.087,.045)
  }
}

// Woven borders and a different motif for every shop.
export function rug(id,trim){
  const map=paint(768,512,(c,w,h)=>{
    c.fillStyle=trim;c.fillRect(0,0,w,h)
    c.strokeStyle='#f5b574';c.fillStyle='#ffda98'
    for(let i=0;i<3;i++){
      const k=[8,22,47][i]
      c.lineWidth=i===0?5:2
      c.strokeRect(k,k,w-2*k,h-2*k)
    }
    c.textAlign='center';c.textBaseline='middle'
    for(let k=0;k<15;k++){
      c.font='24px Georgia'
      for(const y of [35,h-35])c.fillText('✦',48*(k+1),y)
    }
    for(let k=0;k<9;k++)for(const x of [35,w-35])c.fillText('✦',x,51*(k+1))
    c.globalAlpha=.45
    c.translate(w/2,h/2)
    for(let j=0;j<16;j++){
      c.beginPath();c.ellipse(0,141,12,33,0,0,2*pi);c.stroke()
      c.rotate(pi/8)
    }
    for(const r of [104,180,188]){c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke()}
    c.font='110px Georgia';c.fillText(id===atelier?'✂':['☕','☀','☾','❀','♥','♫','★'][id],0,4)
    for(let j=0;j<4;j++){
      c.font='71px Georgia';c.fillText('✧',(j%2?1:-1)*256,(j<2?-1:1)*126)
    }
  })
  return new T.MeshLambertMaterial({map})
}
function merchandise(g,id,x,y,z,i){
  const color=colors[i%colors.length]
  if(id===atelier){
    if(i%2){
      for(const h of [.035,.368])cyl(g,honey,x,y+h,z,.172,.066)
      for(let j=0;j<6;j++)cyl(g,color,x,y+.084+j*.046,z,.144,.044)
    }else{
      for(let j=0;j<3;j++)box(g,colors[(i+j)%6],x,y+.06+j*.118,z,.435,.11,.369)
      box(g,milk,x,y+.18,z,.05,.367,.375)
    }
  }else if(id===0&&i%3===0){
    oval(g,color,x,y+.181,z,.185,.18,.166)
    cyl(g,milk,x,y+.345,z,.118,.038)
    oval(g,gold,x,y+.394,z,.041)
    rod(g,color,[x-.117,y+.17,z],[x-.257,y+.304,z],.047)
    oval(g,color,x+.164,y+.18,z,.079,.111,.037)
  }else if(id===0&&i%3===1){
    cyl(g,color,x,y+.202,z,.15,.403)
    cyl(g,milk,x,y+.181,z,.154,.159)
    cyl(g,gold,x,y+.407,z,.163,.066)
  }else if(id===0){
    cyl(g,color,x,y+.143,z,.154,.283)
    cyl(g,walnut,x,y+.288,z,.123,.015)
    oval(g,color,x+.153,y+.142,z,.088,.101,.046)
  }else if(id===1){
    oval(g,'#d77c33',x,y+.132,z,.218,.138,.18)
    for(const s of [-1,1])box(g,'#ffcb76',x+s*.068,y+.254,z,.035,.018,.143).rotation.y=.41
  }else if(id===2){
    for(let k=0;k<3;k++){
      const h=.41+.06*((k+i)%3)
      box(g,colors[(k+i)%6],x+k*.117-.117,y+h/2,z,.11,h,.313)
      box(g,milk,x+k*.117-.117,y+.128,z+.161,.105,.03,.014)
    }
  }else if(id===3){
    cyl(g,honey,x,y+.11,z,.139,.221)
    for(let j=-1;j<=1;j++){
      rod(g,'#497055',[x,y+.21,z],[x+j*.132,y+.469,z],.021)
      oval(g,color,x+j*.132,y+.483-.07*Math.abs(j),z,.098)
    }
  }else if(id===4){
    for(const s of [0,1,2])cyl(g,s===1?milk:color,x,y+.05+s*.076,z,.16,.083)
  }else if(id===5){
    box(g,color,x,y+.23,z,.448,.46,.117)
    for(let s=0;s<2;s++)cyl(g,s?milk:walnut,x,y+.23,z+.067+s*.02,s?.058:.18,.024).rotation.x=pi/2
  }else{
    oval(g,color,x,y+.19,z,.197,.17,.157)
    for(const s of [-1,1]){
      oval(g,color,x+.117*s,y+.337,z,.066,.12,.073)
      oval(g,walnut,x+.065*s,y+.193,z+.148,.019)
    }
  }
}
function display(g,id,x,z,a){
  const shelf=group(g,x,0,z,a)
  box(shelf,walnut,0,1.15,-.18,2.9,2.3,.19)
  for(const s of [-1,1])box(shelf,wood,s*1.43,1.185,0,.096,2.37,.519)
  for(let j=0;j<=3;j++){
    const y=.165+j*.709
    box(shelf,honey,0,y,.034,2.86,.105,.54)
    for(let i=0;i<5;i++)merchandise(shelf,id,(i-2)*.531,y+.054,.097,i+j*3)
  }
}
function cabinet(g,i,x,z){
  const c=['#8866cc','#279e9d','#d64980','#4e77d7'][i],neon=['!#94faff','!#fff289','!#ffb2ea','!#a6ffdc'][i]
  const a=group(g,x,0,z)
  shadow(a,0,0,2.2,1.91)
  box(a,'#30213e',0,1.31,0,1.37,2.62,.94)
  for(const s of [-1,1]){
    box(a,c,s*.697,1.36,0,.113,2.72,1.061)
    box(a,neon,s*.698,1.36,.539,.046,2.68,.02)
  }
  sign(a,cabinetNames[i],0,2.424,.485,1.26,.34,c,'#fff3c0')
  const screen=paint(256,192,ctx=>{
    ctx.fillStyle='#27184b';ctx.fillRect(0,0,256,192)
    ctx.fillStyle=neon.slice(1)
    for(let j=0;j<27;j++)ctx.fillRect(j*119%256,j*81%192,3,3)
    ctx.font='90px Georgia';ctx.textAlign='center';ctx.fillText(['☾','★','♥','○'][i],128,110)
    ctx.font='bold 22px monospace';ctx.fillText('PLAY FREE',128,159)
  })
  plane(a,new T.MeshBasicMaterial({map:screen}),0,1.706,.489,1.146,.946)
  box(a,c,0,1.066,.562,1.442,.207,.481)
  cyl(a,milk,-.361,1.233,.656,.037,.16);oval(a,'#f34861',-.361,1.334,.656,.093)
  for(let k=0;k<3;k++)cyl(a,neon,.097+k*.159,1.191,.67,.057,.043)
  box(a,walnut,0,.574,.483,.47,.271,.068);box(a,neon,0,.604,.522,.19,.031,.03)
  glow(a,0,1.802,.583,1.22)
}
export function buildShop(id){
  const scene=new T.Scene(),g=group(scene),walls=[],activities=[],solid=[],walkers=[]
  const [name,trim,tint]=shops[id],arcade=id===6
  scene.background=new T.Color(arcade?'#251c3e':'#734757')
  scene.add(new T.HemisphereLight(arcade?'#d79eff':'#e6d1fe','#cd78af',1.26))
  const sun=new T.DirectionalLight(arcade?'#72eaff':'#ffbc7e',1.66);sun.position.set(-3,7,5);scene.add(sun)
  const lamp=new T.PointLight(arcade?'#ee73ff':'#ffbb68',22,9)
  lamp.position.set(1,3.81,-2);scene.add(lamp)
  const rim=new T.PointLight(arcade?'#6d86ff':'#ff8781',16,8)
  rim.position.set(-3.1,3.69,-2.9);scene.add(rim)
  const glints=motes(scene,Array.from({length:109},(_,i)=>[
    Math.sin(i*69)*5.23,.72+(i*1.321)%3.72,Math.cos(i*52)*4.4,i%4?.134:.231
  ]),arcade?'#f6acff':'#ffce73',.249)
  function block(x,z,w,d){solid.push({x,z,w,d})}
  function spot(x,z,action,kind,range=2.1,index=id){activities.push({x,z,action,kind,id:index,range})}
  for(let i=0;i<26;i++){
    const z=-5.5+(i+.5)*11/26
    box(g,arcade?['#3b2b51','#413057'][i%2]:['#c28161','#c98463','#ce8b61'][i%3],0,-.056,z,12,.11,.418)
    for(let j=-1;j<2;j++)box(g,arcade?'#2a2141':'#995b56',j*4+i%3-1,.001,z,.016,.004,.42)
  }
  for(const side of [0,1,2,3]){
    const back=side%2===0,a=side*pi/2,w=back?12:11,r=back?5.5:6
    const wall=group(scene,-Math.sin(a)*r,0,-Math.cos(a)*r,a)
    walls.push(wall)
    box(wall,arcade?'#503563':tint,0,3,-.089,w,6,.18)
    box(wall,trim,0,.644,.027,w,1.288,.067)
    for(let i=-9;i<=9;i++)box(wall,trim,i*w/19,.61,.08,.063,1.24,.05)
    for(const y of [.092,1.28,4.64])box(wall,arcade?'!#ff85db':wood,0,y,.047,w,.105,.18)
    if(side===2){
      box(wall,wood,0,1.57,.146,2.24,3.14,.187)
      box(wall,'!#ffcd8a',0,1.967,.248,1.961,1.892,.049)
      sign(wall,'SORTIE',0,1.935,.296,1.44,.469,trim)
      oval(wall,gold,.81,1.175,.295,.085)
    }else if(back){
      sign(wall,name,0,3.515,.128,5.613,.956,trim)
      for(const s of [-1,1])windowPane(wall,s*4.217)
    }else{
      windowPane(wall,0)
      for(const s of [-1,1]){
        display(wall,id,s*3.323,.39,0)
        block(side===1?-5.56:5.56,3.323*s,.84,2.925)
        spot(side===1?-5:5,3.323*s,browse[id][0],'browse',1.76)
      }
    }
    bake(wall)
  }
  // Central rug and an exit mat that remains readable from the cutaway side.
  floor(g,rug(id,trim),0,.011,.29,5.87,4.3)
  sign(g,'SORTIE  ↓',0,.017,4.646,2.42,.608,trim).rotation.x=-pi/2
  spot(0,5.24,'Back to Paris','exit',1.91)
  for(const s of [-1,1]){
    const x=s*3.273
    cyl(g,walnut,x,4.94,-2.326,.033,2.051)
    cyl(g,trim,x,3.947,-2.326,.469,.318)
    for(const y of [3.795,4.091])cyl(g,gold,x,y,-2.326,.481,.025)
    crown(g,x,3.722,-2.326)
    for(let i=-1;i<=1;i++)charm(g,x+i*.322,3.838,-2.13,.39+.17*Math.cos(i*3),.091)
    oval(g,'!#ffe6a6',x,3.788,-2.326,.351,.17,.351)
    glow(g,x,3.684,-2.326,2.42);pool(g,x,-2.326,4.2)
    flowers(g,s*4.426,-4.82,1.71)
    block(s*4.426,-4.82,1.8,.77)
  }
  for(let i=0;i<23;i++){
    const x=(i-11)*.51,y=4.482-.4*Math.cos(i*.557)
    oval(g,i%2&&arcade?'!#ff8cde':'!#ffea83',x,y,-5.282,.069)
    glow(g,x,y,-5.282,.58)
    if(i===1||i===21||i===4||i===18)charm(g,x,y,-5.203,.39+.24*Math.sin(i),.111)
    if(i)rod(g,walnut,[x-.51,4.482-.4*Math.cos((i-1)*.557),-5.282],[x,y,-5.282],.013)
  }
  const counterX=arcade?3.417:0,counterW=arcade?3.48:5.927
  box(g,trim,counterX,.496,-3.011,counterW,.992,1.091)
  box(g,honey,counterX,1.046,-3.011,counterW+.157,.115,1.237)
  box(g,gold,counterX,.236,-2.452,counterW,.065,.035)
  sign(g,arcade?'PRIX':'BONJOUR',counterX,.642,-2.451,1.68,.401,trim)
  shadow(g,counterX,-3.011,counterW+2,2.929)
  block(counterX,-3.011,counterW+.151,1.224)
  spot(counterX,-2.348,browse[id][0],'browse')
  for(let i=0;i<(arcade?4:9);i++)merchandise(g,id,counterX+(i-(arcade?1:4))*.487,1.11,-3.058,i)
  if(arcade){
    for(let i=0;i<cabinetNames.length;i++){
      const x=[-3.05,-1.22,.61,-4.88][i]
      cabinet(g,i,x,-3.459);block(x,-3.459,1.529,1.534)
      spot(x,-2.682,'Play '+cabinetNames[i],'cabinet',1.82,cabinetNames[i])
    }
  }else{
    display(g,id,0,-5.084,0);block(0,-5.084,3,.69)
  }
  for(const s of [-1,1]){
    const x=s*3.216,z=1.183
    if([0,1,4].includes(id)){
      bistro(g,x,z);block(x,z,1.21,2.464)
    }else{
      const table=group(g,x,0,z,s*.25)
      box(table,wood,0,.44,0,1.464,.878,1.473)
      box(table,honey,0,.932,0,1.597,.116,1.597)
      if(id===atelier){
        cyl(table,gold,0,1.37,0,.047,.74)
        cyl(table,walnut,0,1.04,0,.36,.083)
        oval(table,milk,0,1.865,0,.524,.47,.47)
        hat(group(table,0,1.865,0),piece(s<0?'berry':'pom'))
      }else for(let i=0;i<6;i++)merchandise(table,id,(i%3-1)*.48,1.002,Math.floor(i/3)*.54-.27,i)
      shadow(g,x,z,2.978);block(x,z,1.773,1.773)
    }
    spot(x,z,browse[id][0],'browse',2.06)
  }
  bake(g)
  function resident(actor,data,x,z,a){
    const [name,line,...story]=data
    actor.root.position.set(x,.028,z);actor.root.rotation.y=a
    walkers.push({...actor,name,line,story,wait:0,a})
  }
  resident(human(scene,id+2),keepers[id],arcade?2.457:-1.759,arcade?-1.57:-1.426,arcade?-.53:.386)
  resident(animal(scene,visitors[id][1]),visitors[id].filter((_,i)=>i!==1),1.44,.596,-.596)
  function valid(x,z){
    return Math.abs(x)<5.52&&Math.abs(z)<5.14&&
      !solid.some(b=>Math.abs(x-b.x)<b.w/2+.37&&Math.abs(z-b.z)<b.d/2+.37)&&
      !walkers.some(n=>Math.hypot(x-n.root.position.x,z-n.root.position.z)<.83)
  }
  function update(t,dt){
    glints(t)
    lamp.intensity=22+Math.sin(t*1.38)*1.09
    for(const n of walkers){
      n.wait=Math.max(0,n.wait-dt)
      if(!n.wait)n.root.rotation.y=n.a+.157*Math.sin(t)
      n.animate(t,dt,0)
    }
  }
  function clearView(camera){
    walls[0].visible=camera.position.z>-5.35
    walls[1].visible=camera.position.x>-5.85
    walls[2].visible=camera.position.z<5.35
    walls[3].visible=camera.position.x<5.85
  }
  return {scene,activities,walkers,solid,valid,update,clearView}
}
export function sample(id,i){
  const options=browse[id].slice(1)
  return options[i%options.length]
}

