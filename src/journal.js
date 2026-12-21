import {catalog,homes,thankYou} from './progress.js'
import {shops} from './scenery.js'
import {atelier} from './outfits.js'
const button=(action,label,value='',disabled=false,style='primary')=>
  `<button class="${style}" data-action="${action}" data-value="${value}" ${disabled?'disabled':''}>${label}</button>`
const cost=o=>[['coins','coins'],['wood','wood'],['cloth','cloth']].filter(([k])=>o[k]).map(([key,label])=>o[key]+' '+label).join(' · ')
const wallet=d=>`<div class="balance"><span><i class="coin">★</i> ${d.coins} coins</span><span>${d.wood} wood</span><span>${d.cloth} cloth</span></div>`
export function goal(d){
  if(!d.paid)return d.coins>=thankYou?'Thank Inès ♡':'Inès · '+d.coins+'/'+thankYou
  return homes[d.level+1]?.name||'My journal'
}
export function pages(section,life,state,note=''){
  const d=life.data,next=homes[d.level+1]
  if(section==='welcome')return `<h2>Bienvenue à Paris!</h2><p>I’ve left you the key to my little studio on the quay. Make yourself at home. Your bike’s downstairs, and there’s no rush to pay me back.</p>
    <strong>With love, Inès ♡</strong><div class="firstGoal">First goal · Earn ${thankYou} coins for Inès</div>
    <div>${button('scene','▶ Watch the opening','arrival')}</div>
    ${button('bye','Look around','','','secondary')}${button('bike','Head outside','','','secondary')}`
  const top=wallet(d)+(note?`<p class="receipt" role="status">${note}</p>`:'')
  const footer=life.saved?'':'<p class="receipt">Saving is unavailable. Changes will last for this visit only.</p>'
  if(section==='journal')return `<h2>My journal</h2>${top}
    ${note&&d.paid?button('scene','▶ Watch the thank-you','painting'):''}
    <div class="quick">${button('objectives','Objectives')}${button('memories','Story')}${button('scores','Scores')}</div>
    <section class="goalCard">
    ${!d.paid?`<strong>A thank-you for Inès</strong>
      <p>Save ${thankYou} coins for the friend who lent you her studio. Ride through coins and material bundles, help out or try the arcade.</p>
      <progress max="${thankYou}" value="${d.coins}"></progress>
      ${button('repay',d.coins<thankYou?(thankYou-d.coins)+' more coins to go':'Send Inès '+thankYou+' coins','',d.coins<thankYou)}`:
      `<strong>${next?'Next home · '+next.name:'Welcome to your terrace!'}</strong><p>${next?cost(next)+' to move in.':'All three homes unlocked. Find a new look for your rooms.'}</p>
       ${button('decor','View my home')}`}
    </section>
    <h3>Neighborhood tasks</h3>
    ${life.tasks().map(({label,done,target,reward})=>`<div class="errand"><span>${label}<small>${done.length} / ${target}</small></span><b>+${reward} ★</b></div>`).join('')}
    <p class="fine">Rewards arrive automatically. A new task takes its place.</p>
    <div class="quick">${button('apartment','Go home')}${button('travel','Arcade',6)}${button('stores','Shops')}</div>${footer}`
  if(section==='stores')return `<h2>Paris shops</h2>${top}<p>Try on clothes at the Atelier or find décor for your home.</p>
    ${button('visitStore','<span>Atelier<small>Clothes, bags & headphones</small></span> ›',atelier,false,'storeRow')}
    ${shops.slice(0,7).map(([name],i)=>button('visitStore','<span>'+name+'<small>'+catalog.filter(item=>item.shop===i).map(item=>item.name).join(' · ')+'</small></span> ›',i,false,'storeRow')).join('')}${footer}`
  if(section==='confirm')return `<h2>Move to ${next.name}?</h2>${top}<p>${next.description}</p><p>Your decorations will come with you. Your old place will go back to its owner.</p>
    ${button('move','Move for '+cost(next),'',!life.afford(next))}${button('decor','Stay here','','','secondary')}`
  const buying=section==='shop'
  const goods=catalog.filter(o=>buying?o.shop===state.shop:d.owned.includes(o.id))
  return `<h2>${buying?shops[state.shop][0]+' · Décor':homes[d.level].name}</h2>${top}
    ${state.atHome?button('wardrobe','Open wardrobe','','','pieceBtn'):''}
    <p>${buying?'Purchases go straight into your home. Choose one piece per spot.':'Choose which pieces to display. Changing your mind is free.'}</p>
    ${goods.map(o=>{
      const owned=d.owned.includes(o.id),placed=d.placed[o.slot]===o.id
      return `<div class="piece"><i style="background:${o.color}">${{toy:'♥',art:'▣',lamp:'✧',plant:'❀',seat:'♧',quilt:'☾',rug:'◇',shelf:'▥'}[o.slot]}</i><span>${o.name}<small>${owned?(placed?'On display':'In storage'):cost(o)}</small></span>
      ${button(owned?'toggle':'buy',owned?(placed?'Store':'Place'):'Buy',o.id,!owned&&!life.afford(o),'pieceBtn')}</div>`
    }).join('')||'<p class="receipt">No decorations yet. Visit a shop or send Inès your thank-you.</p>'}
    ${!buying&&next?`<section class="goalCard"><strong>${next.name}</strong><p>${next.description}</p><p>${cost(next)}</p>
      ${button('confirm',!d.paid?'Thank Inès first':life.afford(next)?'Plan a move':'Keep saving','',!d.paid||!life.afford(next))}</section>`:''}
    <div class="quick">${button('stores','Shops')}${button('journal','Journal')}${button(state.atHome?'bye':'apartment',state.atHome?'See room':'Go home')}</div>${footer}`
}
