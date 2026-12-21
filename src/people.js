import {group,oval,cyl,box,curve,shadow,bake} from './art.js'
import {voiceFor} from './sounds.js'

const looks=[
  ['#f2b18d','#5b3442','#387c78','#de4f65'],
  ['#93533f','#332437','#e4764f','#f6b649'],
  ['#ffcfaa','#b45539','#7c64aa','#67bda7'],
  ['#bb7856','#383044','#587aa7','#fac571'],
  ['#e6a776','#865247','#cf526c','#596393']
]

export function human(parent,index){
  const [skin,hair,coat,hat]=looks[index%looks.length]
  const root=group(parent),body=group(root),head=group(body,0,1.42,0)
  const ink='#352739',cream='#ffedcc'
  shadow(root,0,0,1.6,1.28)
  oval(head,hair,0,.041,-.066,.479,.508,.435)
  oval(head,skin,0,0,.044,.445,.453,.412)
  for(const s of [-1,1]){
    oval(head,skin,.433*s,-.018,.034,.077,.105,.081)
    oval(head,ink,s*.177,.008,.424,.037,.062,.029)
    oval(head,'!#fffdf0',s*.177-.009,.028,.451,.012)
    oval(head,'#ed8083',s*.254,-.083,.369,.072,.031,.027).rotation.y=s*.6
    oval(head,hair,s*.389,.116,.178,.078,.213,.094).rotation.z=s*.24
    if(index%3===0)oval(head,hair,s*.411,-.229,-.126,.168,.263,.164)
  }
  for(let i=-2;i<=2;i++)oval(head,hair,i*.146,.31-i*i*.019,.306-i*i*.022,.148,.139,.117).rotation.z=.38
  if(index%3===1)for(let i=0;i<10;i++)oval(head,hair,.41*Math.cos(i*1.7),.277,.33*Math.sin(i*1.7),.139)
  curve(head,ink,[[-.071,-.103,.443],[0,-.144,.44],[.071,-.103,.443]],.012,8)
  const beret=group(head,.016,.433,0)
  beret.rotation.z=.16
  oval(beret,hat,0,.057,0,.532,.179,.482)
  cyl(beret,hat,0,.239,0,.039,.096)
  oval(body,coat,0,.765,0,.329,.413,.286)
  oval(body,cream,0,1.034,0,.338,.089,.302)
  box(body,cream,.142,.894,.256,.139,.34,.052).rotation.z=.14
  for(let i=0;i<3;i++)oval(body,'#ffbf52',0,.893-i*.134,.277,.03)
  bake(body)
  const limbs=[-1,1].map(s=>{
    const leg=group(root,.155*s,.548,0),arm=group(body,.303*s,.941,0)
    oval(leg,'#4b4059',0,-.211,0,.112,.253,.116)
    oval(leg,hair,0,-.443,.053,.127,.099,.177)
    oval(arm,coat,0,-.166,0,.112,.204,.124)
    oval(arm,skin,0,-.359,0,.092)
    return {leg,arm,s}
  })
  let phase=0
  function animate(t,dt,speed){
    phase+=dt*5*speed
    body.position.y=.019*Math.sin(t*2.5)+.023*Math.abs(Math.sin(phase))
    for(const {leg,arm,s} of limbs){
      leg.rotation.x=s*Math.sin(phase)*speed*.5
      arm.rotation.x=-leg.rotation.x-.05
      arm.rotation.z=s*.103
    }
  }
  return {root,animate,human:true,kind:index}
}

// Each neighbor has a follow-up question of their own.
const stories={
  Fifi:['What’s in your basket?','Two little rolls. One for breakfast, and one for the walk home. I’m nearly out of breakfast.'],
  Lou:['How do you know my bell?','It rings a high note and a low one. I whistle the third, and suddenly we’re a band.'],
  Roux:['What did you wish for?','Another bridge. That way we get to light one more lantern on the way home.'],
  Mimi:['Do wishes always work?','It helps if you say them out loud. A friend might hear you and lend a paw.'],
  Pip:['What was in the picnic?','A pear, a baguette, and a wheel of cheese. Technically the pear was for decoration.'],
  Blanche:['What birds can you hear?','Two sparrows arguing over a crumb. If we wait, the blackbird sings the evening song.'],
  Marcel:['Why leave the coin?','My grandpa used to bring me here to make wishes. I wanted to leave a little luck for the next kid.'],
  Coco:['How do you pick a peach?','Find the one that smells like jam. If the skin wrinkles by the stem, it’s extra sweet.'],
  Sol:['Can you play a request?','I’ll play a waltz for your wheels. One, two, three, then coast all the way down the quay.'],
  Émile:['What’s your favorite record?','A field recording of rain on the glass roof at the station. Side B is all thunder.'],
  Inès:['Can I see the sketch?','Here’s the bridge. And that little dot with the ears? That’s you, just before you stopped.'],
  Jules:['What are you baking tomorrow?','Orange blossom brioche. The trick is to tuck a little sugar inside each fold.'],
  Aya:['Who are the flowers for?','The tram conductor. She always waits for me when I run late.'],
  Noé:['Why the little bell?','Fog rolls in fast on the water. My sister knows the sound and puts a light in the window.'],
  Camille:['Do you dance here often?','Every evening. The paving stones are just the right size to practice my steps.']
}
const tips=[
  'The pink camellias in the flower boxes make lovely gifts. Pick one and say hello to a neighbor.',
  'Take the map to the Arcade stop. Look for a violet awning and the little gold lights by the door.',
  'Try a bench along the river. From there you can watch the boats with your headphones on.',
  'There’s a record shop two doors up from the bakery on the quay. You can listen before you leave.',
  'Walk to the railing in the middle of a bridge. You can send a little paper lantern into the sky.',
  'Café Rosalie is right by the bike lane. I always order something warm at the counter.'
]
export function conversation(n){
  const voice=voiceFor(n.name,n.kind)
  const [question,answer]=n.story||stories[n.name]
  const hint=tips[Array.from(n.name).reduce((sum,c)=>sum+c.charCodeAt(0),0)%tips.length]
  return {
    name:n.name,voice,
    greeting:(n.met?'Hello again! ':'')+n.line,
    question,answer,hint,
    thanks:n.human?'A camellia! I’ll put it by my window so I can see it first thing tomorrow.':'For me? A camellia! I’ll keep it in my favorite book.'
  }
}
