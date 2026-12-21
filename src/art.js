import * as T from 'three'

let seed=2419
export function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
export const pick=a=>a[Math.floor(rand()*a.length)]
export const pi=Math.PI
export function group(p,x=0,y=0,z=0,a=0){
  const g=new T.Group()
  p.add(g); g.position.set(x,y,z); g.rotation.y=a
  return g
}
const materials=new Map()
export function material(c){
  if(typeof c!=='string')return c
  if(!materials.has(c))materials.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshLambertMaterial({color:c}))
  return materials.get(c)
}
const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,16,12), puff=new T.DodecahedronGeometry(1,0)
const cylinder=new T.CylinderGeometry(1,1,1,12), quad=new T.PlaneGeometry()
export function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,material(c))
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,cube,c,x,y,z,w,h,d)
export const oval=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,sphere,c,x,y,z,w,h,d)
export const leaf=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,puff,c,x,y,z,w,h,d)
export const cyl=(p,c,x,y,z,r,h)=>mesh(p,cylinder,c,x,y,z,r,h,r)
export function rod(p,c,a,b,r){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  const m=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
export function curve(p,c,points,r,steps=16){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return mesh(p,new T.TubeGeometry(path,steps,r,8,false),c,0,0,0)
}
export function paint(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function plane(p,c,x,y,z,w,h){return mesh(p,quad,c,x,y,z,w,h,1)}
export function floor(p,c,x,y,z,w,d){
  const m=plane(p,c,x,y,z,w,d);m.rotation.x=-pi/2;return m
}
const radial=paint(128,128,ctx=>{
  let gr=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [t,a] of [[0,1],[.25,.75],[.6,.26],[1,0]])gr.addColorStop(t,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
})
const ao=new T.MeshBasicMaterial({color:'#442341',map:radial,transparent:true,opacity:.52,depthWrite:false})
export const shadow=(p,x,z,w,d=w)=>floor(p,ao,x,.018,z,w,d)
const lightPool=new T.MeshBasicMaterial({color:'#ffab57',map:radial,transparent:true,opacity:.39,blending:T.AdditiveBlending,depthWrite:false})
export const pool=(p,x,z,w,d=w)=>floor(p,lightPool,x,.025,z,w,d)
const halo=new T.MeshBasicMaterial({map:radial,color:'#ff994c',transparent:true,opacity:.51,blending:T.AdditiveBlending,depthWrite:false})
// Billboard the glow planes after batching and offset toward the viewer
// so that the glass glows without lighting up the far side of a wall.
halo.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    mat4 basis=modelViewMatrix;
    #ifdef USE_INSTANCING
      basis=basis*instanceMatrix;
    #endif
    vec4 mvPosition=basis[3];
    float width=length(basis[0].xyz);
    mvPosition.xy += position.xy*width;
    mvPosition.xyz *= 1. - min(.27, .13*width/max(.01,-mvPosition.z));
    gl_Position=projectionMatrix*mvPosition;
  `)
}
export function glow(p,x,y,z,s){
  return plane(p,halo,x,y,z,s,s)
}
const labels=new Map()
export function sign(p,label,x,y,z,w,h,bg='#493854',color='#ffeabc',font='bold 62px Georgia'){
  let key=[label,bg,color,font,w/h].join()
  if(!labels.has(key)){
    const tex=paint(Math.round(128*w/h),128,(ctx,W,H)=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(6,6,W-12,H-12)
      ctx.font=font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(label,W/2,68,W-38)
    })
    labels.set(key,new T.MeshBasicMaterial({map:tex}))
  }
  return plane(p,labels.get(key),x,y,z,w,h)
}

// Keep track of instances belonging to a building or tree so that the
// camera can hide a whole obstruction without splitting the draw call.
const hidden = new T.Matrix4().makeScale(0,0,0)
export function occluder(root,x,z,radius){
  const instances=[]
  root.traverse(o=>{if(o.isMesh)o.userData.instances=instances})
  return {x,z,radius,show(visible){
    if(root.visible===visible)return
    root.visible=visible
    for(const {batch,index,matrix} of instances){
      batch.setMatrixAt(index,visible?matrix:hidden)
      batch.instanceMatrix.needsUpdate=true
    }
  }}
}

// Bake fixed scenery into spatial batches while keeping the moving actors separate.
export function bake(parent,cell=36){
  parent.updateWorldMatrix(true,true)
  const bins=new Map(), remove=[]
  const inv=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const m=o.material
    const key=[o.geometry.id,m.map||m.transparent?m.id:m.type,Math.floor(o.matrixWorld.elements[12]/cell),Math.floor(o.matrixWorld.elements[14]/cell)].join()
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(o)
  })
  for(const items of bins.values()){
    if(items.length<2)continue
    const {geometry,material:mat}=items[0]
    const batch=new T.InstancedMesh(geometry,mat.map||mat.transparent?mat:material(mat.isMeshBasicMaterial?'!#ffffff':'#ffffff'),items.length)
    items.forEach((o,i)=>{
      const matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
      batch.setMatrixAt(i,matrix)
      o.userData.instances?.push({batch,index:i,matrix})
      if(!mat.map&&!mat.transparent)batch.setColorAt(i,o.material.color)
      remove.push(o)
    })
    batch.computeBoundingSphere()
    parent.add(batch)
  }
  remove.forEach(o=>o.removeFromParent())
}


