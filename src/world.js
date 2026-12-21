import * as T from 'three'
import {pi,rand,pick,group,box,cyl,glow,oval,leaf,rod,floor,shadow,bake,occluder} from './art.js'
import {tower,cobbles,tree,flowers,lamp,bench,facade,bistro,board,morris} from './scenery.js'
import {posterTexture} from './roadmap.js'
import {atelier} from './outfits.js'
import {animal} from './actors.js'
import {human} from './people.js'
import {eveningLight} from './reflections.js'
import {charm,garden} from './ornaments.js'


export const bounds=[-55,52,-62,52], river=[-23,-6.4], bridges=[-41,-5,32]
export const places=[
  ['Quai des Fleurs',0,14],['Tour Lumière',.45,-46],['Jardin des Lilas',-39,-18],
  ['Place de la Lune',29,-1],['Port des Rêves',-31,33],['Marché Rose',29,36],
  ['Arcade',4.88,27]
]
export function district(x,z){
  if(x<-15)return z<4?2:4
  if(z<-31)return 1
  if(x>14)return z<13?3:5
  return 0
}
const iron='#493854',stone='#ebad8b',gold='!#ffd27a'
export function buildWorld(scene){
  const lighting=eveningLight()
  const land=group(scene),blocks=[],solid=[],activities=[],gardens=[],walkers=[],boats=[],obstructions=[]
  function block(x,z,w,d,tall=false){
    const b={x,z,w,d,tall};solid.push(b)
    if(tall)blocks.push(b)
  }
  function spot(x,z,action,kind,id,range=2.7){activities.push({x,z,action,kind,id,range})}
  function plant(x,z,size=1,bloom=true){
    const root=group(land)
    tree(root,x,z,size,bloom);block(x,z,.57*size,.57*size)
    obstructions.push(occluder(root,x,z,.69*size))
  }
  function light(x,z){
    const root=group(land)
    lighting.record(x,z,3.38);lamp(root,x,z);block(x,z,.357,.357)
    obstructions.push(occluder(root,x,z,.13))
  }
  function seat(x,z,a){
    bench(land,x,z,a);block(x,z,a?.71:2.23,a?2.23:.71)
    spot(x,z,'Take a seat','bench',a)
  }
  function bed(x,z,w=1.6,a=0){
    flowers(group(land,x,0,z,a),0,0,w)
    block(x,z,a?.6:w,a?w:.6)
    spot(x,z,'Pick a flower','flower',0,1.91)
  }
  const paving=cobbles()
  floor(land,paving,-1,0,-5,120,120)
  // River and the cobbled bridge decks sit just above the continuous street surface.
  const water=new T.MeshBasicMaterial({color:'#977ba3'})
  floor(land,water,-14.7,.039,-5,16.6,128)
  function railing(x,z,a,len){
    const g=group(land,x,0,z,a)
    box(g,stone,0,.146,0,len,.3,.365)
    box(g,iron,0,.955,0,len,.066,.092)
    box(g,iron,0,.798,0,len,.039,.067)
    for(let j=0;j<len;j+=.26)box(g,iron,j-len/2,.573,0,.035,.712,.047)
    for(let j=0;j<len;j+=3){
      box(g,iron,j-len/2,.566,0,.115,1.116,.117)
      oval(g,'#dea064',j-len/2,1.153,0,.105)
    }
  }
  for(const z of bridges){
    box(land,'#cf9a91',-14.7,.038,z,16.68,.06,7.82)
    for(const s of [-1,1]){
      railing(-14.7,z+s*3.78,0,16.6)
      for(const x of river)light(x,z+s*3.88)
    }
    for(let k=-8;k<=8;k++)box(land,'#edbea0',-14.7+k,.071,z,.04,.012,7.55)
    spot(-14.7,z-3.6,'Release a lantern','lantern',0,3.31)
  }
  let end=-66
  for(const z of [...bridges,61]){
    for(const x of river)railing(x,(end+z-3.8)/2,pi/2,z-3.8-end)
    end=z+3.8
  }
  for(let i=0;i<5;i++){
    const g=group(scene,-19+(i%2)*8,0,[-53,-28,-15,11,44][i])
    boats.push(g)
    for(const k of [-1,1])lighting.record(g.position.x,g.position.z+k,2.4,'0,255,0')
    oval(g,'#664454',0,.186,0,1.26,.41,3.72)
    box(g,'#ffe1ae',0,.575,0,2.01,.675,4.82)
    box(g,'#ad4a59',0,.976,0,2.23,.169,5.08)
    for(let j=-4;j<=4;j++){
      for(const s of [-1,1])oval(g,'!#fff5b0',s*1.109,.953,j*.57,.063)
    }
    for(const s of [-1,1])for(let j=-2;j<=2;j++)box(g,gold,s*1.01,.583,j*.884,.028,.426,.689)
  }
  for(const x of [-4.3,3.1]){
    for(const z of [-22,12,42]){
      const length=z===12?28:23
      for(let k=0;k<length*1.25;k++)box(land,'#deb199',x,.004,z+k*.8-length/2,.255,.017,.77)
      box(land,'#f7c68d',x+(x>0?-.25:.25),.007,z,.041,.019,length)
    }
  }
  for(const z of [-51,-28,-16,2,16,25,47]){
    plant(-5.19,z,1.05)
    plant(-24.47,z+1,.965,false)
    bed(-5.51,z+1.6,1.7,pi/2)
  }
  for(const z of [-34,-21,5.2,13.5,21,43]){
    light(-5.66,z);light(-23.57,z)
  }
  for(const z of [9,19,-25,40])seat(-5.58,z,pi/2)
  // Street fronts face the river. The other rows face their nearest square.
  function row(x,z,a,count,start,detail=false,lastShop){
    for(let i=0;i<count;i++){
      const X=x+Math.cos(a)*8*i,Z=z-Math.sin(a)*8*i
      const id=i===count-1&&lastShop!=null?lastShop:start>=6?start:(start+i)%6
      const root=group(land)
      for(const j of [-2.32,0,2.32])lighting.record(X+j*Math.cos(a),Z-j*Math.sin(a),2.5,'0,255,0')
      const name=facade(root,X,Z,a,id,2+(i+start)%3,detail)
      block(X-Math.sin(a)*3.94,Z-Math.cos(a)*3.94,7.93,7.93,true)
      const center=blocks.at(-1)
      obstructions.push(occluder(root,center.x,center.z,4.2))
      spot(X+Math.sin(a)*1.02,Z+Math.cos(a)*1.02,'Enter '+name,id>=7&&id<=9?'residence':'shop',{id,name,a},2.75)
      if(detail){
        const sx=X+3.5*Math.cos(a)+Math.sin(a),sz=Z-3.5*Math.sin(a)+Math.cos(a)
        bed(sx,sz,1.11,a)
      }
    }
  }
  row(7,3,-pi/2,3,5,true);row(7,-32,-pi/2,3,1,true,atelier)
  row(7,40,-pi/2,2,3)
  row(19.5,-16,0,3,3,true);row(20,3,pi,1,2)
  row(44,-29,-pi/2,5,4)
  row(20,24,0,3,0,true);row(44,20,-pi/2,4,2)
  row(19.5,45,pi,1,4);row(36,45,pi,2,3)
  row(-32,2,pi,3,1,true);row(-32,23,pi,3,5)
  row(-49,-50,0,3,1);row(13,-47,0,4,3)
  for(const z of [8.61,13.31]){
    bistro(land,4.54,z);block(4.54,z,1.11,2.353)
  }
  board(land,3.72,11.57);block(3.72,11.57,.91,.38)
  // The roadmap column stands on the river side of the quay, its poster turned
  // toward the spot where you arrive on the Quai des Fleurs.
  {
    const root=group(land),x=-4.75,z=11.3,face=Math.atan2(0-x,14-z)
    morris(root,x,z,face-pi/2,posterTexture());block(x,z,1.15,1.15)
    obstructions.push(occluder(root,x,z,.62))
    spot(x+Math.sin(face)*1.05,z+Math.cos(face)*1.05,'Read the roadmap','roadmap',face,2.3)
  }
  for(const z of [-34,-21,6.21,16,23.61,39])light(3.66,z)
  // String lights hang in shallow arcs across the lanes.
  for(const z of [-20,1.5,26,42]){
    let last
    for(let i=0;i<=23;i++){
      const u=i/23,pt=[-5.46+u*12.46,5.71-1.76*Math.sin(u*pi),z]
      if(last)rod(land,iron,last,pt,.014)
      if(i%4===2)charm(land,...pt,.24+.27*Math.cos(i)**2,.152)
      if(i%2){
        oval(land,'!#fff4af',pt[0],pt[1]-.066,z,.061,.101,.061)
        glow(land,pt[0],pt[1]-.05,z,.78)
      }
      last=pt
    }
  }
  tower(land,.45,-53)
  for(const s of [-1,1])for(const t of [-1,1])block(.45+s*5.85,-53+t*5.85,1.98,1.98)
  spot(.45,-53,'Make a wish','wish',0,5)
  for(const [x,z,w,d] of [[-39,-23,24,24],[26,-34,20,11],[29,12,13,9],[-39,42,23,12],[29,-5,16,11]]){
    gardens.push({x,z,w,d})
    for(const s of [-1,1])for(const t of [-1,1]){
      const X=x+s*(w/4+.8),Z=z+t*(d/4+.8)
      floor(land,'#618970',X,.012,Z,w/2-1.6,d/2-1.6)
      garden(land,X,Z,w/2-1.6,d/2-1.6)
      plant(X,Z,.833+rand()*.523,rand()>.37)
      light(X-s*w*.142,Z-t*d*.142)
      bed(X,Z+1.5,2.4)
    }
    seat(x+2.84,z+1.66,0);seat(x-2.84,z+1.66,0)
  }
  for(const [x,z] of [[29,-5],[-39,-23]]){
    const g=group(land,x,0,z)
    lighting.record(x,z,4,'0,0,255')
    shadow(g,0,0,6.2);cyl(g,stone,0,.258,0,2.13,.516)
    cyl(g,'!#94cdda',0,.533,0,1.887,.059)
    cyl(g,stone,0,1,0,.333,1.5);cyl(g,stone,0,1.61,0,1,.24)
    oval(g,gold,0,2.051,0,.339);glow(g,0,2.051,0,2.411)
    for(let i=0;i<16;i++){
      const dx=Math.cos(i*pi/8),dz=Math.sin(i*pi/8)
      rod(g,'!#ceebec',[dx*.86,1.61,dz*.86],[dx*1.49,.534,dz*1.49],.035)
    }
    block(x,z,3.692,3.692);spot(x,z,'Toss a coin','wish',0,3.85)
  }
  for(let i=0;i<4;i++){
    const x=21+i*5.4,z=32
    const g=group(land,x,0,z)
    shadow(g,0,0,5.2,3.5);box(g,'#ae6c52',0,.577,0,3.42,1.151,1.59)
    for(let s of [-1,1])box(g,iron,s*1.54,1.74,0,.088,1.781,.092)
    for(let j=0;j<10;j++){
      box(g,j%2?'#fff2c3':'#db6175',j*.36-1.62,2.43,0,.36,.15,2.65).rotation.x=.21
      leaf(g,pick(['#ff795f','#ffab45','#eb375b']),j*.337-1.521,1.236,.331,.213)
    }
    block(x,z,3.46,1.59);spot(x,z+1,'Sample the fruit','fruit',i)
  }
  for(let i=0;i<35;i++){
    const X=-61+i*3.6
    if(X>-26&&X<-5)continue
    plant(X,-65,1.24,i%4===0);plant(X,55,1.24,i%3===0)
  }
  for(let i=0;i<31;i++){
    plant(-58,-60+i*3.7,1.32,false);plant(55,-60+i*3.7,1.32,i%4===0)
  }
  for(let i=0;i<110;i++){
    const a=i*2.4,x=Math.sin(a)*(72+rand()*23),z=Math.cos(a)*(72+rand()*23),h=5+rand()*18
    box(land,pick(['#966f8a','#a27996','#cd8990']),x,h/2-1,z,9,h,10)
    box(land,iron,x,h-1,z,8.7,2,9.7)
    for(let j=0;j<4;j++)box(land,gold,x-3+j*2,h-3,z,1,1,10.2)
  }
  row(7,27,-pi/2,1,6,true)
  row(7,-8,-pi/2,1,7,true)
  row(-32,13,pi,1,8,true)
  row(44,11,-pi/2,1,9,true)
  lighting.finish(paving,water)
  bake(land,26)
  const low=new T.SphereGeometry(1,8,6)
  land.traverse(o=>{
    if(o.isInstancedMesh&&o.geometry.type==='SphereGeometry')o.geometry=low
    if(o.isMesh&&o.material.isMeshLambertMaterial){
      o.castShadow=o.geometry.type!=='PlaneGeometry'
      o.receiveShadow=true
    }
  })
  function npc(name,kind,x,z,X,Z,phase,line){
    const a=typeof kind==='number'?human(scene,kind):animal(scene,kind)
    if(!a.human)a.root.scale.setScalar(.84)
    walkers.push({...a,kind,name,x,z,X,Z,phase,line,wait:0})
  }
  npc('Fifi','bunny',1.94,16,1.94,-6,.32,'I always take the long way home. The bakery smells like butter all the way to the bridge.')
  // Lou walks the middle of the promenade, clear of the roadmap column.
  npc('Lou','bear',-2.3,-7,-2.3,22,.54,'Ring your bell when you pass a friend. I know that little ding anywhere!')
  npc('Roux','fox',-30,-2.87,15,-2.87,.705,'A tiny secret for you. Stand in the middle of a bridge and send up a lantern.')
  npc('Mimi','raccoon',1,-47,1,-10,.6,'I made a wish under the tower. Then I met you. Quick work, little star.')
  npc('Pip','rat',-27,47,-27,-50,.45,'I packed a picnic for two and ate both halves on the way here.')
  npc('Blanche','bunny',-52,-34,-28,-34,.4,'In the lilac garden I like to close my eyes and count the birds.')
  npc('Marcel','bear',18,-9,42,-9,.31,'I left my lucky coin in the fountain. It’s everyone’s lucky coin now.')
  npc('Coco','fox',17,28,42,28,.58,'The market peaches taste like a whole summer in one bite.')
  npc('Sol','tabby',-45,32,17,32,.43,'I play the piano on the late station. Listen for the little waltz just before midnight.')
  npc('Émile','rat',39,-11,39,16,.55,'There’s a little record shop on the quay. Have you heard their new tunes?')
  npc('Inès',0,-1.95,3,-1.95,26,.112,'Hold that pose! I’m drawing everyone who passes the café today.')
  npc('Jules',1,1.85,35,1.85,18,.34,'I’m off to deliver bread to the arcade. Warm rolls keep the night shift going.')
  npc('Aya',2,-48,-16,-29,-16,.35,'I’ve been looking for a pink flower all afternoon. Have you seen any?')
  npc('Noé',3,-25,32.9,2,32.9,.46,'My little boat has a brass bell just like the one on your bike.')
  npc('Camille',4,26,-13,39,-13,.58,'Listen to the fountains. It’s almost a waltz, isn’t it?')
  function valid(x,z,r=.483){
    if(x<bounds[0]+r||x>bounds[1]-r||z<bounds[2]+r||z>bounds[3]-r)return false
    if(x>river[0]-r&&x<river[1]+r&&!bridges.some(v=>Math.abs(z-v)<3.75-r))return false
    return !solid.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)
  }
  function update(t,dt){
    lighting.update(t)
    boats.forEach((g,i)=>{g.position.y=.047*Math.cos(t+i);g.rotation.z=.035*Math.sin(t+i)})
    for(const n of walkers){
      n.wait=Math.max(0,n.wait-dt)
      if(!n.wait)n.phase=(n.phase+dt*.853/Math.hypot(n.x-n.X,n.z-n.Z))%2
      const u=1-Math.abs(n.phase-1)
      n.root.position.set(n.x+(n.X-n.x)*u,.03,n.z+(n.Z-n.z)*u)
      if(!n.wait)n.root.rotation.y=Math.atan2(n.X-n.x,n.Z-n.z)+(n.phase<1?0:pi)
      n.animate(t,dt,n.wait?0:.853)
    }
  }
  function clearView(x,z,dx,dz){
    for(const o of obstructions){
      const rx=o.x-x,rz=o.z-z
      if(o.visible!==false && (Math.abs(rx)>12||Math.abs(rz)>12))continue
      const distance=rx*dx+rz*dz
      let visible=true
      if(distance>.25&&distance<7+o.radius*1.42){
        // Sample the sightline in world space, allowing room for ears and wheels.
        for(let d=.4;d<=6.7;d+=.32){
          const width=o.radius+.54
          if(Math.abs(rx-dx*d)<width&&Math.abs(rz-dz*d)<width){visible=false;break}
        }
      }
      o.show(visible)
      o.visible=visible
    }
  }
  return {activities,walkers,blocks,gardens,solid,valid,update,clearView}
}



