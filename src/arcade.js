import {games} from './progress.js'
import {bubbles} from './bubbles.js'
import {piece} from './outfits.js'
const guide=[
  'Tap or press Space to jump for stars. You have 20 seconds.',
  'Pick up the star and bring it to the flag. Make three deliveries in as few moves as possible. Tap a neighboring street or use the arrow keys.',
  'Tap a group of two or more matching fruits that touch along an edge. Bigger groups score more. You have 10 moves.',
  'Tap to shoot or aim with ← → and press Space. Match 3 to pop. Bounce off walls and drop loose bubbles for double points. Five misses add a row. Bank anytime or finish at the pink line.'
]
export function rankings(scores){
  return '<div class="rankings"><b>Top five</b> '+(scores.length?scores.map(n=>'<span>'+n.toLocaleString('en-US')+'</span>').join(''):'No scores yet')+'</div>'
}
export function runArcade(host,i,life,reward){
  const game=games[i]
  let cleanup=()=>{}
  function view(html){
    host.innerHTML='<h2>'+game+'</h2>'+html
  }
  function start(){
    cleanup()
    const controller=new AbortController()
    const signal=controller.signal
    cleanup=()=>controller.abort()
    view('<div class="bestNow">Personal best · '+life.data.best[i]+'</div><div class="gameBar"><b></b><span></span></div><div class="playfield"></div><p class="how">'+guide[i]+'</p>')
    const field=host.querySelector('.playfield')
    const status=(score,info)=>{
      host.querySelector('.gameBar b').textContent='Score  '+score
      host.querySelector('.gameBar span').textContent=info
    }
    function end(points){
      if(signal.aborted)return
      controller.abort()
      const jacket=piece('varsity'),owned=life.owns(jacket)
      const {coins,bonus,record}=life.finish(i,points)
      reward()
      view(`<div class="finish"><div>✦</div><h2>${record?'New best!':'Round complete'}</h2>
        <p>${points} points · Best ${life.data.best[i]}</p>
        <strong>${coins?'+'+coins+' coins':i===3?'1,000 points earns 2 coins':'Catch a star to earn coins'}</strong>
        ${bonus?'<p>Task bonus · +'+bonus+' coins</p>':''}
        ${!owned&&life.owns(jacket)?'<p>★ Your arcade jacket is waiting in the wardrobe!</p>':''}
        <p>Wallet · ${life.data.coins} coins</p></div>${rankings(life.data.scores[i])}
        <button class="primary startRound">Play again</button> <button class="secondary" data-action="bye">Leave</button>`)
      host.querySelector('.startRound').onclick=start
    }
    ;[hop,taxi,berries,bubbles][i](field,signal,status,end)
  }
  view(`<div class="gameCover cover${i}"><span>${['☾','★','♥','◌'][i]}</span><b>Best · ${life.data.best[i]}</b></div>
    ${rankings(life.data.scores[i])}<p>${guide[i]}</p>
    ${i===3?'<p class="tiers">1,000 → 2 coins · 2,500 → 5 · 5,000 → 10<br>10,000 → 20 · 15,000 → 25 · +5 per 5,000 more</p>':''}
    <button class="primary startRound">Play for free</button>`)
  host.querySelector('.startRound').onclick=start
  return ()=>cleanup()
}

function hop(field,signal,status,end){
  const canvas=document.createElement('canvas')
  canvas.width=720;canvas.height=510;canvas.tabIndex=0
  canvas.setAttribute('aria-label','Tap to jump')
  field.append(canvas)
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const sky=c.createLinearGradient(0,0,0,240)
  sky.addColorStop(0,'#332261');sky.addColorStop(.7,'#a16bbc');sky.addColorStop(1,'#ffa899')
  let score=0,elapsed=0,jump=-2,prev=performance.now(),frame
  const stars=Array.from({length:15},(_,i)=>({at:1.66+1.255*i+Math.random()*.19,y:75+Math.random()*54,hit:false}))
  const leap=()=>{if(elapsed-jump>.86)jump=elapsed}
  canvas.onpointerdown=leap
  window.addEventListener('keydown',e=>{
    if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)leap()}
  },{signal})
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  function draw(now){
    if(signal.aborted)return
    elapsed+=Math.min(.09,(now-prev)/1000);prev=now
    const u=Math.min(1,(elapsed-jump)/.86),y=182-4*u*(1-u)*97
    c.fillStyle=sky;c.fillRect(0,0,360,255)
    oval(289,57,33,33,'#fff0b1');oval(300,47,30,30,'#534080')
    for(let j=0;j<57;j++)oval(360-(j*57.87+elapsed*7)%360,(j*91)%156,1,1,'#ffedb6')
    for(let j=0;j<12;j++){
      const x=360-(j*34+elapsed*31)%408,h=138+(j*71)%52
      c.fillStyle='#674786';c.fillRect(x,h,36,81)
      c.fillStyle='#ffbe9c'
      for(let k=0;k<3;k++)c.fillRect(x+7+k*9,h+7,4,8)
    }
    c.fillStyle='#8f5f99';c.fillRect(0,207,360,48)
    for(let j=0;j<14;j++)oval(360-(j*30+elapsed*78)%420,213,26,16,'#ffdfdf')
    for(const s of stars){
      if(s.hit)continue
      const x=71+(s.at-elapsed)*181
      if(Math.abs(x-71)<30&&Math.abs(s.y-y)<34){s.hit=true;score++;continue}
      c.fillStyle='#fff18e';c.font='bold 32px Georgia';c.fillText('★',x-15,s.y+11)
    }
    oval(71,207,21,4,'#966589')
    for(const d of [-1,1]){
      oval(71+d*8,y-25,6,17,'#fff2de')
      oval(71+d*8,y-25,3,11,'#ffaab8')
      oval(71+d*9,y+16,6,7,'#fff2de')
    }
    oval(71,y,21,18,'#fff2de')
    for(const d of [-1,1])oval(74+d*8,y-2,2.2,3,'#523456')
    oval(75,y+3,3,2,'#e38188')
    status(score,Math.max(0,Math.ceil(20-elapsed))+'s')
    if(elapsed>=20)end(score)
    else frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame))
}

function board(field,n){
  field.classList.add('gridGame')
  field.style.setProperty('--n',n)
  return Array.from({length:n*n},()=>{
    const b=document.createElement('button')
    field.append(b)
    return b
  })
}
function neighbors(i,n){
  return [i-n,i+n,i-1,i+1].filter(j=>j>=0&&j<n*n&&(Math.floor(i/n)===Math.floor(j/n)||i%n===j%n))
}
function taxi(field,signal,status,end){
  const tiles=board(field,5),blocks=[6,8,16,18]
  let pos=12,rides=0,moves=0,loaded=false,target
  function destination(){
    const options=tiles.map((_,i)=>i).filter(i=>!blocks.includes(i)&&
      Math.abs(pos%5-i%5)+Math.abs(Math.floor(pos/5)-Math.floor(i/5))>=4)
    target=options[Math.floor(Math.random()*options.length)]
  }
  function score(){return Math.max(12,rides*30-Math.max(0,moves-24))}
  function render(){
    status(score()*(rides?1:0),rides+'/3 · '+moves+' moves')
    tiles.forEach((b,i)=>{
      const adjacent=neighbors(pos,5).includes(i)&&!blocks.includes(i)
      b.className=blocks.includes(i)?'house':adjacent?'drive':'road'
      b.disabled=!adjacent
      b.textContent=i===pos?'🚕':i===target?(loaded?'⚑':'★'):blocks.includes(i)?'🏠':adjacent?'·':''
      b.classList.toggle('dest',i===target)
      b.setAttribute('aria-label',i===pos?'Taxi':i===target?(loaded?'Destination':'Passenger'):'Street '+(i+1))
    })
    field.nextElementSibling.textContent=loaded?'Drive to the flag ⚑':'Drive to the star ★'
  }
  function move(i){
    if(!neighbors(pos,5).includes(i)||blocks.includes(i))return
    pos=i;moves++
    if(pos===target){
      if(loaded&&++rides===3)return end(score())
      loaded=!loaded;destination()
    }
    render()
  }
  tiles.forEach((b,i)=>b.onclick=()=>move(i))
  window.addEventListener('keydown',e=>{
    const d={ArrowUp:-5,ArrowDown:5,ArrowLeft:-1,ArrowRight:1,KeyW:-5,KeyS:5,KeyA:-1,KeyD:1}[e.code]
    if(d){e.preventDefault();move(pos+d)}
  },{signal})
  destination();render()
}
function berries(field,signal,status,end){
  const fruit=['🍓','🍊','🍇','🍒'],tones=['#ffd3e3','#ffdfa4','#ddc7ff','#ffb3ab']
  const random=()=>Math.floor(Math.random()*4)
  const tiles=board(field,6),cells=tiles.map(random)
  let score=0,moves=10
  function render(){
    if(!cells.some((v,i)=>neighbors(i,6).some(j=>cells[j]===v)))cells[1]=cells[0]
    tiles.forEach((b,i)=>{
      b.style.background=tones[cells[i]]
      b.textContent=fruit[cells[i]]
    })
    status(score,moves+' moves left')
  }
  tiles.forEach((b,i)=>b.onclick=()=>{
    const set=new Set([i])
    for(const k of set)for(const j of neighbors(k,6))if(cells[i]===cells[j])set.add(j)
    if(set.size<2){field.nextElementSibling.textContent='Find two matching fruits side by side or stacked.';return}
    field.nextElementSibling.textContent='Sweet! +'+set.size**2+' points'
    score+=set.size**2
    if(--moves===0)return end(score)
    for(let x=0;x<6;x++){
      let at=x+30
      for(let j=x+30;j>=0;j-=6)if(!set.has(j)){cells[at]=cells[j];at-=6}
      for(;at>=0;at-=6)cells[at]=random()
    }
    for(const j of set)tiles[j].animate([{transform:'scale(.45)'},{transform:'scale(1)'}],{duration:200})
    render()
  })
  render()
}
