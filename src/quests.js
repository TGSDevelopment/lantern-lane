import {shops} from './scenery.js'
import {games} from './progress.js'
import {friendship,heartLimit} from './friends.js'
import {rankings} from './arcade.js'
import {chapters} from './story.js'

export function meter(f){
  return `<span class="bond"><span class="hearts" aria-hidden="true"><i style="width:${f.points*100/heartLimit}%">♥♥♥♥♥</i>♥♥♥♥♥</span>
    ${friendship(f.points)} · ${f.points}/${heartLimit}</span>`
}
export function favor(life,name,mode){
  const q=life.quest(name)
  if(mode==='thanks')return `<div class="favorThanks">${q.thanks} <b>+${q.coins} coins</b></div>`
  if(q.ready)return `<button data-favor="complete">✓ Finish ${q.title} · +${q.coins} coins</button>`
  if(q.active)return `<button data-action="objectives">☐ ${q.title} · ${q.done}/${q.target}</button>`
  if(!q.available)return `<small>Next favor at ${q.required}/10 friendship</small>`
  if(mode==='offer')return `<p>${q.request} ${q.hint}</p><button data-favor="accept">I’ll help · +${q.coins} coins</button>
    <button data-favor="later">Maybe later</button>`
  return `<button data-favor="offer">✦ ${q.title} · Ask about a favor</button>`
}
const link=(action,label,value='')=>`<button class="pieceBtn" data-action="${action}" data-value="${value}">${label}</button>`
export function objectives(life,which){
  const d=life.data
  const names=Object.keys(d.friends)
  const active=names.map(life.quest).filter(q=>q.active).sort((a,b)=>Number(b.ready)-Number(a.ready))
  const tabs={objectives:'Quests',friends:'Friends',memories:'Story',scores:'Scores'}
  const header=`<h2>Objectives</h2><nav class="questTabs">${Object.entries(tabs).map(([page,label])=>
    `<button data-action="${page}" aria-pressed="${page===which}">${label}</button>`).join('')}</nav>`
  let body=''
  if(which==='objectives'){
    body=`<h3>Active quests · ${active.length}</h3>`+(active.length?active.map(q=>
      `<section class="questCard"><small>${q.name} · +${q.coins} coins</small>
        <strong>${q.title}</strong>
        <p>${q.ready?'✓ Ready! Talk to '+q.name+' to finish.':q.hint.replace(' to me.',' to '+q.name+'.').replace('besides me','besides '+q.name)}</p>
        <div><b>${q.done} / ${q.target}</b>${link('findFriend','Find '+q.name,q.name)}</div></section>`).join(''):
      '<p class="goalCard">Talk to a neighbor and ask about a favor. Choose “I’ll help” to add it here. Take all the time you want.</p>')+
      `<h3>Home story</h3><div class="errand"><span>${d.paid?'✓ Inès has been repaid':'Thank Inès · '+Math.min(40,d.coins)+' / 40 coins'}</span>${link('journal','Journal')}</div>
      <p class="fine">Open the journal for daily life, housing and rotating tasks.</p>`
  }else if(which==='friends'){
    body='<p class="fine">Say hello, ask a question, give a flower or finish a favor. A fresh hello counts once a minute. New favors open at 5, 8 and 10 friendship.</p>'
    for(const name of new Set([...names,'Inès'])){
      const f=d.friends[name],q=f?life.quest(name):null
      const status=!q?'Introduce yourself':q.ready?'Ready to finish':q.active?'Quest in progress':q.available?'New favor':'Next favor at '+q.required+'/10'
      body+=`<section class="questCard"><div><strong>${name}</strong>${link('findFriend','Find',name)}</div>
        ${meter(f||{points:0})}<small>${f?.shop!=null?shops[f.shop][0]:'Out in Paris'} · ${status}</small></section>`
    }
  }else if(which==='scores'){
    body='<p class="fine">Your five highest scores on each machine</p>'+games.map((game,i)=>
      `<section class="questCard"><strong>${game}</strong>${rankings(d.scores[i])}</section>`).join('')+link('visitStore','Visit the arcade',6)
  }else{
    body='<p class="fine">A few evenings with Inès. Watch in any order, or come back later.</p>'
    for(const [id,chapter] of Object.entries(chapters)){
      const unlocked=chapter.unlocked(d)
      body+=`<div class="errand"><span>${chapter.title}<small>${unlocked?'On the Seine':chapter.hint}</small></span>
        ${unlocked?link('scene','Watch',id):link('findFriend','Find Inès','Inès')}</div>`
    }
  }
  return header+body
}
