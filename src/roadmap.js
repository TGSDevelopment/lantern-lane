// The roadmap shown on the Morris column. It is read from ROADMAP.md at build
// time, so checking off an item there updates the poster and the panel.
import text from '../ROADMAP.md?raw'
import {paint} from './art.js'
import './roadmap.css'

export function parseRoadmap(md){
  const recent=[],phases=[]
  let section=null
  for(const raw of md.split(/\r?\n/)){
    const line=raw.trim()
    const heading=line.match(/^##\s+(.+)$/)
    if(heading){
      const phase=heading[1].match(/^Phase\s+(\d+)\s*[·:—-]\s*(.+)$/i)
      section=/^recently added$/i.test(heading[1])?'recent':phase?{number:+phase[1],name:phase[2].trim(),blurb:'',items:[]}:null
      if(section&&section!=='recent')phases.push(section)
      continue
    }
    if(!section||!line)continue
    if(section==='recent'){
      const entry=line.match(/^[-*]\s+(\d{4}-\d{2}-\d{2})\s*[·:—-]\s*(.+)$/)
      if(entry)recent.push({date:entry[1],text:entry[2]})
      continue
    }
    const item=line.match(/^[-*]\s+\[([ xX])\]\s+(.+)$/)
    if(item)section.items.push({done:item[1]!==' ',text:item[2]})
    else if(!section.items.length&&!/^[-*<#]/.test(line))section.blurb+=(section.blurb?' ':'')+line
  }
  // Newest first. The sort is stable, so entries on the same day keep file order.
  recent.sort((a,b)=>b.date.localeCompare(a.date))
  return {recent,phases}
}

export const roadmap=parseRoadmap(text)
const finished=p=>p.items.filter(i=>i.done).length
// The first phase with work left is the one coming next.
export const upNext=()=>roadmap.phases.find(p=>finished(p)<p.items.length)

const escape=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const inline=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'$1')
const plain=s=>s.replace(/\*\*(.+?)\*\*/g,'$1').replace(/`(.+?)`/g,'$1')
const day=iso=>{const [y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d)}
const short=iso=>day(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const long=iso=>day(iso).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})

export function roadmapPage(){
  const next=upNext(),latest=roadmap.recent[0]?.date
  return `<p class="eyebrow">Le tableau du quai</p>
    <h2>What’s new on the lane</h2>
    <p>Notes pinned to the column by the builders. Come back as Paris grows.</p>
    <h3>Just arrived</h3>
    <ul class="arrivals">${roadmap.recent.slice(0,5).map(r=>
      `<li><time datetime="${r.date}">${short(r.date)}</time><span>${inline(r.text)}</span></li>`).join('')}</ul>
    <h3>Coming up</h3>
    ${roadmap.phases.map(p=>{
      const done=finished(p),complete=done===p.items.length
      return `<details class="phase${p===next?' next':''}${complete?' complete':''}"${p===next?' open':''}>
        <summary><span class="phaseNo">Phase ${p.number}</span><span class="phaseName">${inline(p.name)}</span>
          ${p===next?'<b class="badge">Up next</b>':complete?'<b class="badge done">Complete</b>':''}
          <span class="meter"><progress max="${p.items.length}" value="${done}"></progress><small>${done} of ${p.items.length}</small></span></summary>
        ${p.blurb?`<p>${inline(p.blurb)}</p>`:''}
        <ul class="todo">${p.items.map(i=>`<li class="${i.done?'done':''}"><i aria-hidden="true">${i.done?'✓':''}</i><span><span class="sr">${i.done?'Done: ':'Planned: '}</span>${inline(i.text)}</span></li>`).join('')}</ul>
      </details>`
    }).join('')}
    ${latest?`<p class="fine">Updated ${long(latest)}</p>`:''}`
}

// The column wraps one texture all the way round. The roadmap poster faces the
// street (u = 0.25), with posters for places around town on the other sides.
export function posterTexture(){
  return paint(2048,940,(c,W,H)=>{
    c.fillStyle='#3a5a50';c.fillRect(0,0,W,H)
    const card=(u,bg,edge,draw)=>{
      for(const shift of u===0?[0,W]:[0]){
        c.save();c.translate(u*W+shift,0)
        c.fillStyle=bg;c.strokeStyle=edge;c.lineWidth=10
        c.beginPath();c.roundRect(-205,40,410,H-80,26);c.fill();c.stroke()
        c.textAlign='center';c.textBaseline='middle'
        draw(c);c.restore()
      }
    }
    const next=upNext(),done=next?finished(next):0
    card(.25,'#ffeeda','#da6986',c=>{
      c.strokeStyle='#e9a6b4';c.lineWidth=3;c.beginPath();c.roundRect(-182,62,364,H-124,16);c.stroke()
      c.fillStyle='#da6986';c.font='bold 40px Georgia';c.fillText('B I E N T Ô T',0,128)
      c.fillStyle='#50354b';c.font='italic bold 58px Georgia';c.fillText('Lantern Lane',0,206)
      c.fillStyle='#975065';c.font='34px Georgia';c.fillText('Coming next',0,300)
      c.fillStyle='#50354b';c.font='bold 46px Georgia'
      const words=plain(next?next.name:'All caught up!').split(' '),lines=['']
      for(const w of words){const l=lines.at(-1);if(c.measureText(l+' '+w).width>330&&l)lines.push(w);else lines[lines.length-1]=(l?l+' ':'')+w}
      lines.slice(0,3).forEach((l,i)=>c.fillText(l,0,370+i*58))
      if(next){
        c.fillStyle='#f6d3c4';c.beginPath();c.roundRect(-150,560,300,26,13);c.fill()
        c.fillStyle='#da6986';c.beginPath();c.roundRect(-150,560,Math.max(26,300*done/next.items.length),26,13);c.fill()
        c.fillStyle='#975065';c.font='30px Georgia';c.fillText(done+' of '+next.items.length+' ready',0,628)
      }
      c.fillStyle='#da6986';c.font='bold 64px Georgia';c.fillText('✦',0,720)
      c.fillStyle='#50354b';c.font='bold 34px Georgia';c.fillText('Read the roadmap',0,800)
    })
    card(.5,'#ef8eae','#fff0d8',c=>{
      c.fillStyle='#fff3d9';c.font='bold 74px Georgia';c.fillText('Rose FM',0,220)
      c.font='italic 40px Georgia';c.fillText('lo-fi piano',0,300)
      c.font='bold 120px Georgia';c.fillText('♫',0,480)
      c.font='bold 38px Georgia';c.fillText('Live tonight',0,680)
      c.font='30px Georgia';c.fillText('on your headphones',0,740)
    })
    card(.75,'#6a4a91','#ffd27a',c=>{
      c.fillStyle='#ffd27a';c.font='bold 128px Georgia';c.fillText('★',0,250)
      c.font='bold 64px Georgia';c.fillText('Arcade',0,410);c.fillText('Étoile',0,486)
      c.fillStyle='#fff3d9';c.font='34px Georgia';c.fillText('Four cabinets',0,640);c.fillText('Play free',0,694)
    })
    card(0,'#ffcf9e','#a8546a',c=>{
      c.fillStyle='#a8546a';c.font='bold 64px Georgia';c.fillText('Marché',0,200);c.fillText('Rose',0,276)
      c.fillStyle='#ff8f6b';c.beginPath();c.arc(-60,450,74,0,7);c.fill()
      c.fillStyle='#ffb07a';c.beginPath();c.arc(60,470,64,0,7);c.fill()
      c.fillStyle='#5f9a5b';c.beginPath();c.ellipse(-40,370,34,16,-.5,0,7);c.fill()
      c.fillStyle='#a8546a';c.font='34px Georgia';c.fillText('Peaches & flowers',0,660)
    })
  })
}
