export const atelier=10
export const categories={hat:'Hats',scarf:'Scarves',coat:'Coats',glasses:'Glasses',bag:'Bags',phones:'Headphones'}
export const clothing=[
  ['berry','Berry beret','hat','#ce4366',22,1],
  ['pom','Snowdrop beanie','hat','#6588cb',30,2],
  ['mint','Mint scarf','scarf','#369f96',14,1],
  ['sunset','Sunset scarf','scarf','#ef7457',18,1],
  ['sailor','Sailor coat','coat','#38547e',46,3],
  ['plum','Plum coat','coat','#91508c',48,3],
  ['round','Honey frames','glasses','#c57425',18,0],
  ['ink','Ink frames','glasses','#493854',22,0],
  ['post','Post bag','bag','#b76738',28,2],
  ['petal','Petal bag','bag','#e56689',32,2],
  ['kitty','Cat ears','phones','#754890',36,1],
  ['walnut','Retro wood','phones','#985333',42,1],
  ['stars','Starry night','phones','#35418b',55,2]
].map(([id,name,slot,color,coins,cloth])=>({id,name,slot,color,coins,cloth}))

// The milestones are permanent, so returning players also find earned gifts at home.
export const gifts=[
  {id:'artist',name:'Inès’s beret',slot:'hat',color:'#248883',hint:'Finish One last light for Inès',earned:d=>d.friends.Inès?.completed>=1},
  {id:'varsity',name:'Arcade jacket',slot:'coat',color:'#683ab5',hint:'Score points on all four cabinets',earned:d=>d.best.every(n=>n>0)},
  {id:'picnic',name:'Fifi’s picnic bag',slot:'bag',color:'#cf4145',hint:'Become close friends with Fifi',earned:d=>d.friends.Fifi?.points>=8},
  {id:'waltz',name:'Lou’s waltz scarf',slot:'scarf',color:'#7351aa',hint:'Become close friends with Lou',earned:d=>d.friends.Lou?.points>=8}
]
export const pieces=[...clothing,...gifts]
export const piece=id=>pieces.find(item=>item.id===id)

export function wardrobe(data,spend,save){
  function owns(item){
    return item.earned?item.earned(data):data.clothes.includes(item.id)
  }
  function dress(slot,id,shop){
    if(!Object.hasOwn(categories,slot))return false
    const item=piece(id)
    if(id!==null){
      if(!item||item.slot!==slot)return false
      if(!owns(item)){
        if(item.earned||shop!==atelier||!spend(item))return false
        data.clothes.push(id)
      }
    }
    const look=data.outfits[data.kind]??={}
    if(id===null)delete look[slot]
    else look[slot]=id
    save()
    return true
  }
  function compliment(name,phones){
    const friend=data.friends[name]
    const look=Object.entries(data.outfits[data.kind]||{}).filter(([slot])=>slot!=='phones'||phones)
    if(!look.length)return ''
    const key=data.kind+':'+look.map(([,id])=>id).join(',')
    if(friend.lastLook===key)return ''
    friend.lastLook=key
    save()
    const [slot]=look[name.charCodeAt(0)%look.length]
    return {
      hat:'What a lovely hat! It sits just right between your ears.',
      scarf:'That scarf looks so soft. Perfect for a ride by the river!',
      coat:'I love your coat! You could be on a Paris postcard.',
      glasses:'Those frames really suit you. They make your eyes sparkle!',
      bag:'What a sweet little bag! Room for a croissant?',
      phones:'I love those headphones! I bet even the quiet songs sound good.'
    }[slot]
  }
  return {owns,dress,compliment}
}
