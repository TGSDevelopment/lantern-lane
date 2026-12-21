import * as T from 'three'
import {group,box,leaf,rod,glow,plane,floor,paint,pi} from './art.js'

// Small repeatable sprays of leaves and five-petalled blossoms. Two-sided
// cutouts keep the lacy silhouettes legible without a mesh for every petal.
function spray(blossom){
  const map=paint(256,256,(c,w,h)=>{
    const rng=T.MathUtils.seededRandom;rng(451)
    function petal(x,y,r,a,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,r*.62,r,a,0,2*pi);c.fill()
    }
    for(let i=0;i<69;i++){
      const a=i*2.4,r=Math.sqrt(rng())*103,x=w/2+Math.sin(a)*r,y=h/2+Math.cos(a)*r
      const color=blossom?['#af4d7a','#d06486','#ed7290','#f7979f']:['#275260','#427261','#60905b','#8cb575']
      petal(x,y,10+rng()*16,a+1,color[i%4])
      if(!blossom||i%3>0)continue
      const size=5+rng()*8
      for(let j=0;j<5;j++){
        const t=j*2*pi/5
        petal(x+Math.sin(t)*size,y-Math.cos(t)*size,size,t,i%2?'#ffd2cd':'#ffa9b3')
      }
      petal(x,y,size*.51,0,'#ffe6a4')
    }
  })
  return new T.MeshBasicMaterial({map,alphaTest:.38,side:T.DoubleSide})
}
const pink=spray(true),green=spray(false)
const star=new T.Shape()
for(let i=0;i<=10;i++){
  const a=i*pi/5,r=i%2?.446:1
  if(i===0)star.moveTo(0,1)
  else star.lineTo(Math.sin(a)*r,Math.cos(a)*r)
}
const starGeometry=new T.ExtrudeGeometry(star,{depth:.125,bevelEnabled:false})
const starMat=new T.MeshBasicMaterial({color:'#ffe796'})
export function charm(g,x,y,z,length,size){
  rod(g,'#c98143',[x,y,z],[x,y-length,z],.008)
  const m=new T.Mesh(starGeometry,starMat)
  m.scale.setScalar(size);m.position.set(x,y-length,z);g.add(m)
  leaf(g,'!#fff6bd',x,y-length*.49,z,.034)
  glow(g,x,y-length,z,size*5)
}
export function canopy(g,blossom){
  const rng=T.MathUtils.seededRandom;rng(Math.floor(321+g.rotation.y*100))
  const clusters=g.children.filter(o=>o.geometry?.type==='DodecahedronGeometry'&&o.scale.x>.4)
  for(const o of clusters){
    const {x,y,z}=o.position
    for(let j=-1;j<=1;j+=2){
      const a=Math.atan2(x,z)+j*.58,dy=rng()*1.2-.48,r=o.scale.x*.938
      const size=r*(.71+rng()*.5)
      const m=plane(g,blossom?pink:green,x+Math.sin(a)*r*Math.cos(dy),y-r*Math.sin(dy),z+Math.cos(a)*r*Math.cos(dy),size,size)
      m.rotation.set(dy,a,rng()*pi,'YXZ')
      if(rng()<.29)leaf(g,'!#ffdf83',m.position.x*1.05,m.position.y-.21,m.position.z*1.05,.041)
    }
  }
  for(let i=0;i<7;i++){
    const a=i*2.4,h=.26+rng()*.75
    const f=group(g,Math.sin(a)*1.82,3.26,Math.cos(a)*1.82,a)
    charm(f,0,0,0,h,.124)
  }
  for(let i=0;i<50;i++){
    const a=i*2.4,r=.45+rng()**2*3.46
    const m=floor(g,blossom?['#ff95ab','#ea758e','#ffc7b3'][i%3]:'#92a05e',r*Math.sin(a),.031,r*Math.cos(a),.064,.124)
    m.rotation.z=i
  }
}
export function ivy(g,x,y,z,width){
  for(let i=0;i<9;i++){
    const X=x+width*(i/8-.5)
    const count=1+(i*5)%4
    for(let k=0;k<count;k++){
      const m=plane(g,k===0&&i%2===0?pink:green,X+.065*Math.sin(k*4),y-k*.135,z+k*.018,.38-k*.047,.36-k*.039)
      m.rotation.z=i+k
    }
  }
}
export function garden(g,x,z,w,d){
  const rng=T.MathUtils.seededRandom;rng(432+Math.floor(x+z))
  for(let i=0;i<w*d*1.29;i++){
    const X=x+(rng()-.5)*w,Z=z+(rng()-.5)*d
    leaf(g,i%2?'#9abf85':'#60826a',X,.056,Z,.026,.113,.032).rotation.z=.45
    if(i%4===0){
      const color=['#ffcf6f','#ffa6b6','#c499ee','#fff3cd'][i/4%4]
      for(let j=0;j<4;j++)leaf(g,color,X+.052*Math.cos(j*pi/2),.185,Z+.053*Math.sin(j*pi/2),.061,.052,.061)
      leaf(g,'!#ffd374',X,.217,Z,.044)
    }
  }
}
export function crown(g,x,y,z){
  const rim=group(g,x,y,z)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    const gem=box(rim,'!#ffc96b',Math.sin(a)*.35,0,Math.cos(a)*.35,.068,.068,.068)
    gem.rotation.z=pi/4
  }
}
