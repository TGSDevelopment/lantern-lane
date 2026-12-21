import * as T from 'three'
import {bake,pi,rand,group,mesh,cyl,glow,leaf,rod,paint} from './art.js'
import {motes,stardust} from './sparkles.js'

// Paint a seamless band of wind-swept clouds once. The sky shader drifts
// two layers of it at slightly different speeds behind the skyline.
function clouds(){
  const map=paint(1024,256,(c,w,h)=>{
    const noise=T.MathUtils.seededRandom;noise(3326)
    for(let i=0;i<134;i++){
      const x=noise()*w,y=noise()*h,r=24+noise()*95
      for(let j=0;j<13;j++){
        const X=x+noise()*r-r/2,Y=y+noise()*7-4
        const R=r*(.11+noise()*.47),H=noise()*8+1.2
        for(const offset of [-w,0,w]){
          c.beginPath();c.ellipse(X+offset,Y,R,H,-.028,0,pi*2)
          c.fillStyle='rgba(255,255,255,.17)';c.fill()
        }
      }
    }
  })
  map.wrapS=T.RepeatWrapping
  return map
}
export function atmosphere(scene){
  scene.background=new T.Color('#ed96ae')
  scene.fog=new T.FogExp2('#c682ae',.014)
  const sky=mesh(scene,new T.SphereGeometry(230,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{time:{value:0},clouds:{value:clouds()}},
    vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    varying vec3 v;
    uniform float time;
    uniform sampler2D clouds;
    void main(){
      vec3 d=normalize(v);
      float h=max(d.y,0.);
      vec3 c=mix(vec3(1.,.688,.462),vec3(.974,.424,.599),smoothstep(.0,.145,h));
      c=mix(c,vec3(.411,.268,.656),smoothstep(.085,.261,h));
      c=mix(c,vec3(.118,.116,.361),smoothstep(.195,.444,h));
      c=mix(c,vec3(.057,.061,.215),smoothstep(.44,.92,h));
      vec2 uv=vec2(atan(d.x,-d.z)/6.283185,h*1.81+.04*sin(d.x*6.));
      float mist=texture2D(clouds,uv+vec2(.00071*time,0.)).a;
      float cirrus=texture2D(clouds,uv*vec2(2.,1.47)+vec2(.0014*time,.17)).a;
      c+=vec3(.43,.211,.115)*(mist+.46*cirrus)*(1.-smoothstep(.105,.41,h));
      float band=abs(h-.338-.057*sin(d.x*5.+time*.04)-.041*d.z);
      c+=vec3(.014,.116,.138)*exp(-band*23.)*(.68+.32*sin(d.x*31.+time*.15));
      vec3 moon=normalize(vec3(-.169,.27,-1.));
      float dist=length(d-moon);
      float edge=length(d-normalize(moon+vec3(.023,.014,0.)));
      c+=vec3(.226,.137,.126)*exp(-dist*10.);
      float disk=1.-smoothstep(.046,.048,dist);
      float phase=smoothstep(.042,.044,edge);
      c+=vec3(.548,.332,.094)*exp(-abs(dist-.047)*130.)*phase;
      c=mix(c,vec3(1.,.936,.686),disk*phase);
      gl_FragColor=vec4(c,1.);
    }`
  }),0,0,0)
  const points=[]
  const random=T.MathUtils.seededRandom
  random(637)
  for(let i=0;i<3400;i++){
    const a=random()*2*pi,h=.082+random()*.91,r=184*Math.sqrt(1-h*h)
    const x=r*Math.sin(a),z=r*Math.cos(a)
    if(Math.hypot(x+30,h*184-47,z+175)>12)points.push([x,h*184,z,i%9===0?6:1.72+random()*1.14])
  }
  const stars=motes(sky,points,'#fff5d6',0,true)
  const trail=Array.from({length:49},()=>({x:0,y:0,z:0,size:0}))
  const comet=motes(sky,trail.map(()=>[0,0,0,0]),'#ffe39f',0,true)
  let start=6,heading=0
  sky.userData.shoot=(time,yaw)=>{start=time+.18;heading=yaw}
  const hemi=new T.HemisphereLight('#c5bfff','#c069ae',1.34)
  const sun=new T.DirectionalLight('#ffa47e',1.84)
  sun.position.set(-78,102,-54)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-85,right:85,bottom:-85,top:85,near:1,far:250})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.039
  sun.shadow.radius=2;sun.shadow.intensity=.68
  const fill=new T.DirectionalLight('#eac9ff',.61);fill.position.set(4,6,10)
  const bounce=new T.PointLight('#ffb35f',8.5,6.8)
  scene.add(hemi,sun,fill,bounce)
  sky.userData.tick=(time,x,z,yaw)=>{
    sky.material.uniforms.time.value=time
    stars(time)
    if(time-start>19)sky.userData.shoot(time,yaw)
    trail.forEach((p,i)=>{
      const u=(time-start-i*.008)/1.54
      const a=heading+.39-u*.78
      p.x=-154*Math.sin(a);p.y=154*(.35-.145*u);p.z=-154*Math.cos(a)
      p.size=u>0&&u<1?(i===0?13:4.6*(1-i/49))*Math.sin(u*pi):0
    })
    comet(time,trail)
    bounce.position.set(x+1.55,2.92,z+1.55)
  }
  return sky
}

const paper=paint(384,128,(c,w,h)=>{
  const base=c.createLinearGradient(0,0,0,h)
  for(const [p,color] of [[0,'#f86543'],[.26,'#ffae48'],[.67,'#fff391'],[.82,'#fffaca'],[1,'#ffa643']])base.addColorStop(p,color)
  c.fillStyle=base;c.fillRect(0,0,w,h)
  c.fillStyle='#b4573155'
  for(let i=0;i<h;i+=8)c.fillRect(0,i,w,1.25)
  for(let i=0;i<w;i+=64){
    c.fillRect(i,0,2,h)
    c.fillStyle='#fffcba';c.font='32px Georgia';c.fillText('✦',i+18,61)
    c.fillStyle='#b4573155'
  }
})
const lanternShell=new T.MeshBasicMaterial({map:paper})
export function lantern(parent,x,y,z,s){
  const g=group(parent,x,y,z)
  g.scale.setScalar(s)
  cyl(g,lanternShell,0,0,0,.324,.72)
  for(const u of [-1,1]){
    cyl(g,'!#bf4951',0,u*.354,0,.298,.069)
    cyl(g,'!#ffcb55',0,u*.316,0,.329,.021)
  }
  rod(g,'!#f48e52',[0,-.35,0],[0,-.65,0],.013)
  leaf(g,'!#ffe784',0,-.655,0,.067,.126,.067)
  glow(g,0,-.045,0,3.41);bake(g,500)
  g.userData.y=y
  return g
}
export function magic(scene){
  const lamps=[]
  for(let i=0;i<98;i++){
    const x=rand()*104-52,y=5+rand()*14,z=rand()*115-60
    const depth=20.42-z,scale=.58+rand()*.86
    if(depth>0&&Math.hypot(x/depth+.169,(y-2.74)/depth-.27)<.087)continue
    lamps.push(lantern(scene,x,y,z,scale))
  }
  for(const pos of [[-6.4,6.48,-1,1.03],[4.7,6.94,-3,.92],[-1.91,8.3,-11,.85],[2.11,5.44,-6,.65],[-9,4.6,5,1.14],[-14,8,-12,1.48],[2.4,11,-12,.98]])lamps.push(lantern(scene,...pos))
  const sparks=Array.from({length:3500},()=>[rand()*108-54,.23+rand()**2*6,rand()*110-60,.17+rand()*.32])
  const fireflies=motes(scene,sparks,'#ffe676',.41)
  const tower=[]
  for(let i=0;i<155;i++){
    const y=rand()*25,r=.42+5.8*(1-y/25)**2.5
    tower.push([.45+r*(i%2?1:-1),y,-53+r,1.02+rand()*1.37])
  }
  const diamonds=motes(scene,tower,'#ffde89',0)
  const dust=stardust(scene)
  const petals=new T.InstancedMesh(new T.CircleGeometry(1,7),new T.MeshBasicMaterial({side:T.DoubleSide}),370)
  for(let i=0;i<petals.count;i++)petals.setColorAt(i,new T.Color(['#ffa5bd','#ff7fac','#ffd8d1'][i%3]))
  petals.frustumCulled=false;scene.add(petals)
  const dummy=new T.Object3D()
  dummy.scale.set(.036,.063,1)
  return {burst:dust.burst,update(t,cam,state,speed){
    lamps.forEach((l,i)=>{
      l.rotation.z=Math.sin(i+t*.52)*.098
      l.position.y=l.userData.y+Math.sin(i+t*.7)*.35
    })
    fireflies(t);diamonds(t);dust.update(t,state,speed)
    for(let i=0;i<petals.count;i++){
      dummy.position.set(cam.x+((i*13.134+t*.37-cam.x+120)%40)-20+.58*Math.cos(i+t),9-((i*1.679+t*.49)%9),cam.z+((i*5.233+t*.16-cam.z+120)%40)-20)
      dummy.rotation.set(i+t*1.41,i*2+t*.449,t+i)
      dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)
    }
    petals.instanceMatrix.needsUpdate=true
  }}
}

