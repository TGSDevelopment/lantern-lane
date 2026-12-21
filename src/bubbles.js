import {bubbleCoins} from './progress.js'

const palette=[
  ['#ffaccd','#dd3166','♥'],['#ffdf70','#e27b26','★'],
  ['#8cfaff','#0e929c','◆'],['#dbb3ff','#8253da','☾']
]
const W=360,H=464,step=20*Math.sqrt(3),launcher=420
const pick=a=>a[Math.floor(Math.random()*a.length)]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const adjacent=(a,b)=>a!==b&&distance(a,b)<41
function flood(cells,seeds){
  const group=new Set(seeds)
  for(const p of group)for(const b of cells)if(adjacent(p,b))group.add(b)
  return group
}
export function bubbles(field,signal,status,end){
  const canvas=document.createElement('canvas')
  canvas.width=W*2;canvas.height=H*2;canvas.tabIndex=0
  canvas.setAttribute('aria-label','Aim and shoot bubbles. Use left and right arrows and Space, or tap.')
  const bank=document.createElement('button')
  bank.className='primary bank'
  field.className='playfield bubbles'
  field.append(canvas,bank)
  const hint=field.nextElementSibling
  const c=canvas.getContext('2d');c.scale(2,2)
  const sky=c.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#262555');sky.addColorStop(.7,'#5d4281');sky.addColorStop(1,'#ba7494')
  let cells=[],odd=0,score=0,misses=0,angle=0,shot=null,sparks=[],frame
  function row(){
    for(const p of cells)p.y+=step
    odd=1-odd
    for(let x=20+odd*20;x<W;x+=40)cells.push({x,y:20,color:Math.floor(Math.random()*4)})
  }
  for(let i=0;i<5;i++)row()
  let color=pick(cells).color,next=pick(cells).color
  function update(){
    const coins=bubbleCoins(score)
    const tier=[1000,2500,5000,10000].find(n=>n>score)??(Math.floor(score/5000)+1)*5000
    status(score,(5-misses)+' misses to new row')
    bank.disabled=!!shot
    bank.textContent='Bank '+coins+' coins & finish'
    hint.textContent='Next · '+tier.toLocaleString('en-US')+' pts for '+bubbleCoins(tier)+' coins'
  }
  bank.onclick=()=>{if(!shot)end(score)}
  // Use the same reflected path for the aim guide and flight. Snap to a vacant
  // neighbor of the first contact, including the offset along the ceiling.
  function path(){
    let dx=3*Math.sin(angle),dy=-3*Math.cos(angle),x=W/2,y=launcher
    const points=[]
    while(y>20){
      x+=dx;y+=dy
      if(x<20||x>W-20){dx=-dx;x=Math.max(20,Math.min(W-20,x))}
      const p={x,y}
      points.push(p)
      const hit=cells.find(b=>distance(b,p)<39)
      if(hit||y<=20){
        const spots=[]
        for(let r=0;r<=11;r++){
          for(let sx=20+20*((r+odd)%2);sx<W;sx+=40){
            const s={x:sx,y:20+r*step,color}
            if((hit?adjacent(s,hit):r===0)&&!cells.some(b=>distance(s,b)<1))spots.push(s)
          }
        }
        const spot=spots.sort((a,b)=>distance(a,p)-distance(b,p))[0]
        return {points,spot,at:0}
      }
    }
  }
  function fire(){
    if(shot||signal.aborted)return
    shot=path();update()
  }
  function land(){
    const b=shot.spot
    shot=null
    if(!b)return end(score)
    cells.push(b)
    const matches=flood(cells.filter(p=>p.color===color),[b])
    if(matches.size>=3){
      const left=cells.filter(p=>!matches.has(p))
      const anchored=flood(left,left.filter(p=>p.y<21))
      score+=matches.size*100+(left.length-anchored.size)*200
      sparks.push(...cells.filter(p=>!anchored.has(p)).map(p=>({...p,age:0})))
      cells=[...anchored]
      if(!cells.length){score+=1000;misses=0;for(let i=0;i<4;i++)row()}
    }else if(++misses===5){row();misses=0}
    if(cells.some(p=>p.y+19>=366))return end(score)
    color=cells.some(p=>p.color===next)?next:pick(cells).color
    next=pick(cells).color
    update()
  }
  function aim(e){
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height
    angle=Math.max(-1.24,Math.min(1.24,Math.atan2(x-W/2,Math.max(12,launcher-y))))
  }
  canvas.onpointermove=e=>{if(!shot)aim(e)}
  canvas.onpointerdown=e=>{if(!shot){aim(e);fire()}}
  window.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Space'].includes(e.code)||e.target===bank)return
    e.preventDefault()
    if(e.code==='Space'){if(!e.repeat)fire()}
    else angle=Math.max(-1.24,Math.min(1.24,angle+(e.code==='ArrowLeft'?-.045:.045)))
  },{signal})
  function dot(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function ball({x,y,color},r=19){
    const [pale,deep,icon]=palette[color]
    const shine=c.createRadialGradient(x-r*.38,y-r*.45,1,x,y,r)
    shine.addColorStop(0,'#fffbe8');shine.addColorStop(.32,pale);shine.addColorStop(.95,deep);shine.addColorStop(1,pale)
    dot(x,y+2,r,'#16153c94');dot(x,y,r,shine)
    c.fillStyle='#fffbea';c.font='bold '+r+'px Georgia';c.textAlign='center';c.fillText(icon,x,y+r*.37)
    dot(x-r*.43,y-r*.56,r*.16,'#fffef5df')
  }
  let previous=performance.now()
  function draw(now){
    const dt=Math.max(0,Math.min(.06,(now-previous)/1000));previous=now
    if(shot){
      shot.at+=dt*260
      if(shot.at>=shot.points.length)land()
    }
    if(signal.aborted)return
    c.fillStyle=sky;c.fillRect(0,0,W,H)
    for(let j=0;j<64;j++)dot((j*37)%W,j*83%H,.95+.5*Math.sin(now*.002+j),'#fff2bcaa')
    for(let j=0;j<16;j++){
      const y=356+(j*133)%60
      c.fillStyle='#42346380';c.fillRect(j*24,y,22,H-y)
      c.fillStyle='#ffca9b80';c.fillRect(j*24+6,y+8,4,6)
    }
    for(let x=3;x<W;x+=10)dot(x,366,1.45,'#ffb4ae')
    for(const p of cells)ball(p)
    if(!shot){
      const guide=path()
      for(let j=4;j<guide.points.length;j+=5){const p=guide.points[j];dot(p.x,p.y,2.3,'#fff3d4bd')}
      if(guide.spot){c.globalAlpha=.45;ball(guide.spot);c.globalAlpha=1}
    }
    sparks=sparks.filter(p=>(p.age+=dt)<.4)
    for(const p of sparks)for(let j=0;j<6;j++)
      dot(p.x+Math.cos(j*1.05)*p.age*80,p.y+Math.sin(j*1.05)*p.age*80,4-p.age*10,palette[p.color][0])
    dot(W/2,launcher,29,'#39284e');dot(W/2,launcher,25,'#f3b674')
    ball(shot?{...shot.points[Math.floor(shot.at)],color}:{x:W/2,y:launcher,color})
    c.fillStyle='#fff1ca';c.font='bold 14px Nunito';c.fillText('Next',281,425)
    ball({x:324,y:launcher,color:next},14)
    frame=requestAnimationFrame(draw)
  }
  update();frame=requestAnimationFrame(draw)
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame))
}
