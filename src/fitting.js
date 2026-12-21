import * as T from 'three'
import {animal} from './actors.js'
import {atelier,categories,pieces,piece} from './outfits.js'
import './fitting.css'

// Keep a separate, on-demand portrait so a fitting never changes the live explorer.
let mirror
function makeMirror(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(500,500,false)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.23,1.23,1.23,-1.23,.1,12)
  camera.position.set(0,1.66,5);camera.lookAt(0,1.02,0)
  const light=new T.DirectionalLight('#fff0db',2.12)
  light.position.set(-3,5,4)
  scene.add(light,new T.HemisphereLight('#fff6ff','#f7bad1',1.83))
  const models={}
  return (parent,kind,look,angle,phones)=>{
    const hero=models[kind]??=animal(scene,kind,'portrait')
    for(const model of Object.values(models))model.root.visible=model===hero
    hero.dress(look);hero.animate(0,0,0,false,phones)
    hero.root.rotation.y=angle
    parent.append(renderer.domElement)
    renderer.render(scene,camera)
  }
}

const price=o=>o.coins+' coins'+(o.cloth?' · '+o.cloth+' cloth':'')
export function fittingRoom(host,life,state,act,explorer){
  const d=life.data,shop=state.shop===atelier
  const look=()=>d.outfits[state.kind]||{}
  // Locked gifts have a hint at home. Only the Atelier previews unbought stock.
  const options=slot=>pieces.filter(o=>o.slot===slot&&(life.owns(o)||(shop?!o.earned:!!o.earned)))
  let slot,selected,angle
  host.innerHTML=`<h2>${shop?'Atelier':'My wardrobe'}</h2>
    <div class="thread"></div>
    <nav class="racks" aria-label="Clothing">${Object.entries(categories).map(([key,label])=>
      `<button data-slot="${key}">${label}</button>`).join('')}</nav>
    <div class="fittingBody">
      <div class="mirror"><div class="model"></div>
        <button aria-label="Turn left" data-turn="-1">‹</button><strong>${explorer}</strong><button aria-label="Turn right" data-turn="1">›</button>
      </div>
      <div class="rail"></div>
    </div>
    <div class="checkout" role="status"></div>
    <button class="pieceBtn" data-action="${shop?'apartment':'visitStore'}" data-value="${atelier}">${shop?'Go home':'Visit Atelier'}</button>
    <button class="pieceBtn" data-action="bye">Done</button>`
  const find=s=>host.querySelector(s)
  function preview(){
    mirror??=makeMirror()
    mirror(find('.model'),state.kind,{...look(),[slot]:selected},angle,slot==='phones'||state.phones)
  }
  function show(){
    find('.thread').textContent=shop?d.coins+' coins  ·  '+d.cloth+' cloth':'Shared pieces · A look for each explorer'
    for(const b of host.querySelectorAll('[data-slot]'))b.setAttribute('aria-pressed',b.dataset.slot===slot)
    const worn=slot==='phones'&&!state.phones?undefined:look()[slot]??null
    const basic={id:null,name:slot==='phones'?'Pink hearts':slot==='coat'?'Original coat':'None',color:slot==='phones'?'#fb6295':'#f2ceb4'}
    find('.rail').innerHTML=[basic,...options(slot)].map(o=>{
      const note=o.id===worn?'Wearing':!o.id||life.owns(o)?'Free':o.hint||price(o)
      return `<button data-try="${o.id||''}" aria-pressed="${selected===o.id}"><i style="background:${o.color}"></i><span>${o.name}<small>${note}</small></span></button>`
    }).join('')
    const item=piece(selected),owned=!item||life.owns(item)
    const same=worn===selected,locked=!owned&&item.earned
    const label=same?'Wearing':owned?'Wear for free':locked?'A gift to earn':life.afford(item)?'Buy & wear · '+price(item):'Keep saving · '+price(item)
    find('.checkout').innerHTML=`<button class="primary" data-wear ${same||locked||!owned&&!life.afford(item)?'disabled':''}>${label}</button>
      ${life.saved?'':'<p>Saving is unavailable. Changes will last for this visit only.</p>'}`
    preview()
  }
  function select(key){
    slot=key
    selected=look()[slot]??(shop?options(slot)[0].id:null)
    angle=slot==='bag'?2.79:slot==='phones'?.94:.32
    show()
  }
  for(const b of host.querySelectorAll('[data-slot]'))b.onclick=()=>select(b.dataset.slot)
  for(const b of host.querySelectorAll('[data-turn]'))b.onclick=()=>{angle+=Number(b.dataset.turn)*Math.PI/4;preview()}
  find('.rail').onclick=e=>{
    const b=e.target.closest('[data-try]')
    if(!b)return
    selected=b.dataset.try||null
    show()
    find('[data-try="'+(selected||'')+'"]').focus({preventScroll:true})
  }
  find('.checkout').onclick=e=>{
    if(!e.target.closest('[data-wear]:enabled'))return
    act('dress',{slot,id:selected})
    show()
  }
  select('hat')
}
