import {animal} from './actors.js'
import {human} from './people.js'
import {group,box,oval,glow,pi} from './art.js'
import {lantern} from './sky.js'
import {picture} from './apartment.js'

export const chapters={
  arrival:{title:'A spare key',unlocked:()=>true,lines:[
    'There you are! I could hear that bicycle bell all the way from the café.',
    'Here. The brass key is for my little studio. Turn it twice, then give the door a little nudge.',
    'Stay as long as you like. Look for the window with all the flowers. I left a light on for you.'
  ]},
  light:{title:'One last light',hint:'Finish Inès’s first favor.',unlocked:d=>d.friends.Inès?.completed>0,lines:[
    'I tried to sketch this bridge all winter. Want to know how many times I started over?',
    'Sixteen. I kept drawing the water perfectly still. Then you let that lantern go…',
    'Look at the ripples! One light in the sky and a hundred more dancing in the river.'
  ]},
  painting:{title:'The little dot with ears',hint:'Send Inès 40 coins.',unlocked:d=>d.paid,lines:[
    'Forty coins, all counted out in little stacks. You remembered.',
    'I made you something too. See that little dot by the water? The one with ears?',
    'That’s you, on your first evening here. Wherever you move, take a little of the quay with you.'
  ]}
}

// Stage the memories on the middle bridge. These actors and props never
// change the positions or animation state of the playable characters.
export function director({scene,world,party,finds,camera,sky,particles,state,chime,outfits}){
  const x=-14.7,z=-5.6
  const stage=group(scene,x,.086,z),cast={}
  stage.visible=false
  const ines=human(stage,0)
  const art=group(stage),key=group(stage)
  picture(art,{id:'sketch'})
  art.scale.setScalar(.58)
  const brass='!#ffdb7e'
  box(key,brass,.075,0,0,.55,.075,.065)
  for(const dx of [.16,.31])box(key,brass,dx,-.075,0,.064,.15,.065)
  for(let i=0;i<24;i++)oval(key,brass,-.29+.132*Math.cos(i*pi/12),.132*Math.sin(i*pi/12),0,.044)
  glow(key,0,0,0,1.65)
  const lamps=Array.from({length:13},(_,i)=>lantern(stage,0,0,0,i?.63+(i%3)*.15:.71))
  const hud=document.querySelector('#hud')
  const bars=document.createElement('section')
  bars.id='cinema';bars.hidden=true;hud.append(bars)
  let hero,chapter,beat,age,paused,previousFocus
  function caption(){
    bars.querySelector('p').textContent=chapters[chapter].lines[beat]
    bars.querySelector('b').textContent=chapters[chapter].title+'   ·   '+(beat+1)+' / 3'
    bars.querySelector('.next').textContent=beat===2?'Finish ♡':'Next ›'
    age=0
  }
  function finish(){
    stage.visible=false;bars.hidden=true
    for(const n of world.walkers)n.root.visible=true
    party.visible=true;finds.refresh()
    state.cinematic=false;state.paused=false
    hud.classList.remove('watching')
    previousFocus?.focus()
  }
  function next(){
    if(beat===2)return finish()
    beat++;caption();chime()
  }
  function start(id){
    chapter=id;beat=0;paused=false
    state.cinematic=true;state.paused=true
    previousFocus=document.activeElement
    party.visible=false;finds.hide()
    for(const n of world.walkers)n.root.visible=false
    if(hero)hero.root.visible=false
    hero=cast[state.kind]??=animal(stage,state.kind,'portrait')
    hero.dress(outfits[state.kind])
    hero.root.visible=true
    stage.visible=true;bars.hidden=false;hud.classList.add('watching')
    bars.innerHTML=`<header><b></b><button class="pause">Pause</button><button class="skip">Skip</button></header>
      <footer><div><strong>Inès</strong><p aria-live="polite"></p></div><button class="next"></button></footer>`
    bars.querySelector('.skip').onclick=finish
    bars.querySelector('.next').onclick=next
    bars.querySelector('.pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Resume':'Pause'}
    caption();bars.querySelector('.next').focus();chime()
  }
  function draw(t,dt){
    if(!paused)age+=dt
    if(age>6){next();if(!state.cinematic)return}
    const u=age/6,time=beat*6+age,smooth=u*u*(3-2*u)
    const approach=chapter==='arrival'&&beat===0?Math.max(0,1-age/2.2):0
    hero.root.position.set(-1-2*approach,0,0)
    hero.root.rotation.y=.86+approach*.7
    hero.animate(time,dt,approach>0?.91:0,false,state.phones)
    ines.root.position.set(1,0,0);ines.root.rotation.y=-.77+.16*Math.sin(time*1.2)
    ines.animate(time,0,0)
    key.visible=chapter==='arrival'&&beat===1
    key.position.set(.48-smooth,.98+.27*Math.sin(u*pi),.61)
    key.rotation.z=.23*Math.sin(age)
    art.visible=chapter==='painting'&&beat>0
    art.position.set(.14,.82+.31*(beat===1?smooth:1),.64)
    art.rotation.y=.17*Math.sin(time)
    lamps.forEach((lamp,i)=>{
      const rise=Math.max(0,time-7)
      lamp.visible=i>0||chapter==='light'
      if(!i)lamp.position.set(.21*Math.sin(time),1+rise*.48,.49-rise*.39)
      else lamp.position.set((i%2?1:-1)*(1.85+i*.46),1.6+(i*1.63+time*.25)%5,-2-i*.72)
      lamp.rotation.z=.12*Math.cos(time+i)
    })
    const aspect=Math.max(1,1.05/camera.aspect)
    const far=beat===0?6.5-1.95*smooth:beat===1?3.75-.35*smooth:4.1+1.65*smooth
    const pan=beat===0?-2+smooth*2.3:beat===1?.78-1.19*smooth:-.7+smooth*1.85
    const lift=chapter==='light'&&beat===2?smooth*3.4:0
    camera.position.set(x+pan,1.6+(beat===0?2.4*(1-smooth):.38)+lift*.38,z+far*aspect)
    camera.lookAt(x-approach,.85+lift-.12*(aspect-1),z)
    world.clearView(x,z,0,1)
    sky.position.copy(camera.position)
    sky.userData.tick(t,x,z,0)
    particles.update(t,camera.position,{x,z},0)
  }
  return {start,draw,finish,next}
}
