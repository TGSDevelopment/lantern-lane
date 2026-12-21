import * as T from 'three'

// One point per light. The cross and soft halo share a single blended pass.
export function motes(parent,items,color,drift=0,sky=false){
  const geometry=new T.BufferGeometry()
  const positions=new T.Float32BufferAttribute(items.flatMap(p=>p.slice(0,3)),3)
  const sizes=new T.Float32BufferAttribute(items.map(p=>p[3]),1)
  geometry.setAttribute('position',positions)
  geometry.setAttribute('size',sizes)
  const uniforms={time:{value:0},drift:{value:drift},tint:{value:new T.Color(color)},height:{value:innerHeight}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time, drift, height;
      attribute float size;
      varying float flicker;
      void main(){
        float seed=float(gl_VertexID)*37.231;
        vec3 p=position+drift*vec3(sin(time*.9+seed),sin(time*1.44+seed*4.),cos(time*.7+seed));
        vec4 v=modelViewMatrix*vec4(p,1.);
        float pulse=.5+.5*sin(seed+time*(1.4+.6*sin(seed)));
        flicker=(.19+.81*pulse*pulse)*smoothstep(.95,3.2,-v.z);
        gl_Position=projectionMatrix*v;
        gl_PointSize=min(68.,size*height*(.72+.33*pulse)/max(1.,-v.z));
        if(size<=0.)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      varying float flicker;
      uniform vec3 tint;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float r=length(p);
        float crossLight=max(0.,1.-r*1.2-sqrt(p.x*p.y)*5.);
        float halo=pow(max(0.,1.-r),3.);
        vec3 light=tint*(halo*.66+crossLight*1.78)+vec3(1.,.94,.8)*exp(-r*r*86.);
        gl_FragColor=vec4(light,flicker);
      }`
  })
  const cloud=new T.Points(geometry,material)
  cloud.frustumCulled=false
  if(sky)cloud.renderOrder=-1
  parent.add(cloud)
  return (time,data)=>{
    uniforms.time.value=time;uniforms.height.value=innerHeight
    if(data){
      for(let i=0;i<data.length;i++){
        const p=data[i]
        positions.setXYZ(i,p.x,p.y,p.z)
        sizes.setX(i,p.size)
      }
      positions.needsUpdate=sizes.needsUpdate=true
    }
  }
}

export function stardust(scene){
  const data=Array.from({length:140},()=>({size:0,x:0,y:0,z:0,life:0}))
  const draw=motes(scene,data.map(()=>[0,0,0,0]),'#ffe789')
  let cursor=0,last=0
  function emit(start,x,y,z,r,life){
    const angle=Math.random()*Math.PI*2
    const p=data[cursor++%data.length]
    Object.assign(p,{start,x0:x,z0:z,y0:y,dx:r*Math.sin(angle),dz:r*Math.cos(angle),rise:r*(.22+Math.random()),life})
  }
  function burst(t,x,z,y=1){
    for(let i=0;i<58;i++)emit(t+Math.random()*.15,x,y,z,.56+Math.random()*1.56,1.55)
  }
  function update(t,state,speed){
    if(speed>.48&&t-last>.026){
      const offset=state.riding?.76:.22
      emit(t,state.x-offset*Math.sin(state.angle),.087,state.z-offset*Math.cos(state.angle),.21+Math.random()*.34,.91)
      last=t
    }
    for(const p of data){
      if(!p.life)continue
      const a=(t-p.start)/p.life
      if(a<0||a>=1){p.size=0;continue}
      const u=1-(1-a)**2
      p.x=p.x0+u*p.dx;p.z=p.z0+u*p.dz;p.y=p.y0+p.rise*u
      p.size=(1-a)*(.26+.11*Math.sin(31*a))
    }
    draw(t,data)
  }
  return {burst,update}
}
