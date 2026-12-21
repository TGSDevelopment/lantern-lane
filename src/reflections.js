import * as T from 'three'
import {paint} from './art.js'

// The red channel stores elevated lights, green stores window light and
// blue stores the rose-colored accent lighting. Only the water ripples move.
export function eveningLight(){
  const sources=[]
  const clock={value:0}
  function record(x,z,r=2,channel='255,0,0'){
    sources.push({x,z,r,channel})
  }
  function finish(street,river){
    const atlas=paint(1024,1024,(c,w,h)=>{
      c.fillStyle='black';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter'
      for(const source of sources){
        const x=(source.x+64)*8,z=(source.z+69)*8,r=source.r*8
        const gradient=c.createRadialGradient(x,z,0,x,z,r)
        for(const [t,v] of [[0,1],[.15,.86],[.48,.35],[1,0]]){
          gradient.addColorStop(t,'rgba('+source.channel+','+v+')')
        }
        c.fillStyle=gradient;c.fillRect(x-r,z-r,2*r,2*r)
      }
    })
    atlas.flipY=false;atlas.colorSpace=T.NoColorSpace
    const waves=paint(256,256,(c,w,h)=>{
      const pixels=c.createImageData(w,h)
      const rng=T.MathUtils.seededRandom;rng(776)
      for(let j=0;j<pixels.data.length;j+=4){
        pixels.data[j]=255*rng();pixels.data[j+1]=255*rng()
        pixels.data[j+2]=255*rng();pixels.data[j+3]=255
      }
      c.putImageData(pixels,0,0)
    })
    waves.colorSpace=T.NoColorSpace;waves.wrapS=waves.wrapT=T.RepeatWrapping
    for(const mat of [street,river]){
      const water=mat===river
      mat.customProgramCacheKey=()=>water?'river':'pavement'
      mat.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{atlas:{value:atlas},noiseMap:{value:waves},clock})
        shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>',
          'wp=(modelMatrix*vec4(position,1.)).xyz;\n#include <project_vertex>')
        shader.fragmentShader=`
        varying vec3 wp;
        uniform sampler2D atlas,noiseMap;
        uniform float clock;
        vec2 uvAt(vec2 p){return clamp((p+vec2(64.,69.))/128.,0.,1.);}
        `+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 q=wp.xz;
          vec2 slope=(q-cameraPosition.xz)/max(1.,cameraPosition.y);
          float dist=length(slope);
          vec3 n;
          ${water?`
            vec2 uv=q/vec2(67.,21.);
            n=texture2D(noiseMap,uv+vec2(.008,.024)*clock).rgb*.45
             +texture2D(noiseMap,uv.yx*vec2(.41,1.7)-vec2(.011,.006)*clock).rgb*.55;
            n+=.084*sin(2.*q.x+11.*q.y+clock*2.+8.*n.z);
          `:`
            vec2 stone=vec2(q.x*2.4,q.y*5.333);
            stone.x+=mod(floor(stone.y),2.)*.5;
            n=mix(texture2D(noiseMap,(floor(stone)+.5)/256.).rgb,
              texture2D(noiseMap,q/vec2(5.,2.)).rgb,.32);
          `}
          vec2 bump=(n.rg-.5)*.98;
          vec2 ray=slope*(.47+n.b)+bump;
          vec3 high=texture2D(atlas,uvAt(q+ray*3.19)).rgb;
          vec3 low=texture2D(atlas,uvAt(q+ray*1.51)).rgb;
          vec3 direct=texture2D(atlas,uvAt(q)).rgb;
          vec3 light=vec3(1.,.421,.092)*(high.r+.56*low.g)+vec3(.85,.124,.44)*high.b;
          ${water?`
            float wake=n.r*.65+n.g*.35;
            float horizon=smoothstep(.1,5.,dist+2.*(wake-.5));
            outgoingLight=mix(vec3(.014,.019,.118),vec3(.195,.087,.301),horizon);
            outgoingLight+=vec3(.09,.104,.173)*smoothstep(.39,.81,wake);
            outgoingLight+=light*(.22+2.17*pow(wake,2.));
            outgoingLight+=vec3(.72,.47,.23)*smoothstep(.71,.82,wake);
            outgoingLight+=vec3(.21,.05,.18)*direct.r;
          `:`
            outgoingLight*=vec3(.54,.66,.957);
            outgoingLight+=vec3(.015,.007,.061)*smoothstep(.3,6.,dist);
            outgoingLight+=light*(.043+.268*n.r*n.g)*smoothstep(.15,1.,dist);
            outgoingLight+=vec3(.195,.058,.017)*(direct.r+.54*direct.g);
          `}
          #include <opaque_fragment>
        `)
      }
    }
  }
  return {record,finish,update:t=>clock.value=t}
}
