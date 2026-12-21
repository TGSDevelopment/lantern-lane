// A first favor with a personal reason, then two more requests from closer friends.
const favors={
  Sylvie:['A ribbon for tomorrow','collect','Will you look for a few bundles while I hem this coat? I’d love to see what colors you find.','Oh, that shade will be lovely with brass buttons. Keep the bundles for your next outfit!','gift','record'],
  Bobine:['A pocket poem','poem','I want a verse to tuck in my new pocket. Could you read one at Les Bouquins?','A poem fits perfectly. There’s even room for a biscuit.','pastry','bench'],
  Inès:['One last light','lantern','I left a space in my sketch of the bridge. Would you light a lantern for me to draw?','There! You gave the river its very own star.','talk','wish'],
  Fifi:['Breakfast for two','pastry','I ate both rolls again. Taste the next batch for me before I buy another pair?','You’ve saved breakfast. This time I’ll take the short way home.','fruit','cocoa'],
  Lou:['Three little notes','bell','I wrote a tune for your bicycle. Could you try the first three notes?','Ding, ding, ding! Now I know how to finish the chorus.','record','talk'],
  Roux:['A bridge of my own','wish','Will you put in a good word for my new bridge at a wishing spot?','I’ve drawn the plans on a napkin. There’s a bicycle lane just for you.','collect','lantern'],
  Mimi:['A wish with whiskers','talk','I’m wishing for a bigger circle of friends. Can you break the ice?','I’ll save us all a seat under the tower.','gift','wish'],
  Pip:['Picnic inspector','fruit','I need a second opinion on what to put in the picnic basket.','All that fruit should leave room for just one wheel of cheese.','pastry','collect'],
  Blanche:['Birdwatch','bench','The blackbird only sings when you sit very still. Will you listen?','That little trill means the last sparrow went to bed.','poem','bell'],
  Marcel:['Penny for luck','wish','I left a lucky coin for someone. Could you use it to make a wish?','Grandpa would have liked seeing you there.','talk','gift'],
  Coco:['Jam tomorrow','fruit','I can’t choose a fruit for my jam. Would you taste a couple?','Two flavors in one jar. Brilliant.','pastry','cocoa'],
  Sol:['A waltz on wheels','bell','I need three clear chimes to start the next radio show.','That sounded just like a tiny orchestra.','record','lantern'],
  Émile:['Under the needle','record','Will you try the turntable for me? The needle skipped all morning.','Smooth as silk. I’ll put the rain record back on.','bell','poem'],
  Jules:['The night shift','play','Would you check on the arcade crew? Play a game while the rolls cool.','I’ll save you the warmest one.','pastry','fruit'],
  Aya:['For the conductor','gift','Can you bring me a pink camellia for the tram conductor?','I’ll tie it to her ticket punch with a little ribbon.','collect','wish'],
  Noé:['A light for home','lantern','My sister’s watching from the window. Send up a light so she knows we’re close?','Look, she lit the whole kitchen!','bell','gift'],
  Camille:['Intermission','bench','I get shy dancing for nobody. Can you sit for a little performance?','My first audience! I almost forgot the last step.','record','wish'],
  Rose:['A pinch of cinnamon','cocoa','Try the new drink and tell me if I got the spices right.','Just enough cinnamon. I’ll write that down before I forget.','fruit','gift'],
  Basile:['The early batch','pastry','I tried folding the dough one more time. Will you check the crunch?','I heard that from here! Perfect.','cocoa','talk'],
  Léonie:['Between the pages','poem','Someone left a tiny poem in the return box. Will you read it?','I think I know that handwriting.','bench','gift'],
  René:['Flowers on tour','gift','Would you bring me a camellia to press for the shop album?','It looks lovely next to the old violets.','collect','talk'],
  Adèle:['Sunset tasting','sweet','Does the new batch taste like sunset? Please try one.','I knew it needed lavender.','fruit','gift'],
  Théo:['Sound check','record','Will you test the listening station before tonight’s guests arrive?','I can hear the bass through the floorboards.','bell','talk'],
  Zoé:['Opening night','bubble','Our newest machine is full of bubbles. Could you pop a few and bank a score?','I’m putting your name on the board in gold ink.','play','lantern'],
  Plume:['Marshmallow count','cocoa','Can you count the marshmallows without getting your ears wet?','I’ll take your word for it. My ears are still drying.','sweet','wish'],
  Miel:['Crumbs on the quay','pastry','Try a pastry and see if the crust crackles for you, too.','That sound makes me so hungry.','fruit','bench'],
  Alba:['The moon thief','poem','I think the library poem has a clue about the missing moon. Take a peek?','The river! It was hiding in the reflection.','wish','lantern'],
  Lili:['A taller tomato','collect','I need ideas for a trellis. Can you scout out some supplies?','A scrap of cloth will make a perfect tie. Keep the bundles!','gift','fruit'],
  Prune:['Tea for tiny guests','sweet','Taste a macaron for me. I wonder how many mice one will feed.','Four if I cut it carefully. Three if I taste a corner.','cocoa','talk'],
  Jazz:['Biscuit tin solo','bell','Give me a rhythm for my first drum solo on your bike bell.','I think even the neighbors will like this one.','record','play'],
  Pixel:['Lucky number eight','hop','I can’t reach the stars today. Could you catch one for me in Moon Hop?','A star! I’m making it my new lucky charm.','bubble','play']
}
const jobs={
  lantern:['Paper stars','Release a lantern by the railing in the middle of any bridge.'],
  wish:['A little luck','Make a wish at Tour Lumière or a fountain.'],
  gift:['Pink petals','Pick a camellia at a flower box or Fleuriste and give it to me.'],
  talk:['New faces','Talk to two different neighbors besides me.',2],
  fruit:['Market research','Sample fruit at two different Marché Rose stalls.',2],
  bell:['Bicycle concert','Ring your bell three times outside with Space or the bell button.',3],
  collect:['Odds and ends','Find three bundles of wood or cloth. You keep the supplies.',3],
  bench:['A quiet minute','Take a seat on a street bench.'],
  record:['A song to share','Use “Listen to records” inside Vinyles.'],
  sweet:['A sugar cloud','Taste a macaron at Pâtisserie.'],
  pastry:['Fresh from the oven','Try a pastry at Boulangerie.'],
  cocoa:['A warm cup','Order a drink at Café Rosalie.'],
  poem:['A verse for two','Read a poem at Les Bouquins.'],
  bubble:['Blowing bubbles','Bank at least 1,000 points in Bubble Pop.'],
  hop:['Stardust','Finish Moon Hop with at least one star.'],
  play:['Arcade tour','Earn coins on two different arcade machines.',2]
}
export const heartLimit=10
export function friendship(points){
  return points>=10?'Best friends':points>=8?'Close friends':points>=5?'Friends':'Neighbors'
}
export function social(data,save){
  const friends=data.friends
  function bond(name,amount){
    const f=friends[name]
    f.points=Math.min(heartLimit,f.points+amount)
    save()
  }
  function meet(name,shop,now=Date.now()){
    const f=friends[name]??={points:0,shop,completed:0,progress:null}
    if(!f.last||now-f.last>=60000){f.last=now;bond(name,1)}
  }
  function listen(name){
    if(!friends[name].listened){friends[name].listened=true;bond(name,1)}
  }
  function quest(name){
    const f=friends[name],i=f.completed
    const [title,first,request,thanks,second,third]=favors[name]
    const type=i===0?first:i===1?second:i===2?third:['talk','collect','play','gift','fruit','lantern'][(i+name.charCodeAt(0))%6]
    const [label,hint,target=1]=jobs[type]
    const required=[1,5,8][i]??10,done=f.progress?.length??0
    return {name,type,hint,target,done,required,coins:[12,18,24][i]??15,
      title:i?label:title,request:i?['','Can you help me with one more thing?','I was hoping we could do this together.'][i]||'Do you have time for a small favor?':request,
      thanks:i?'You always make time for me. I’m glad we’re friends.':thanks,
      active:!!f.progress,ready:done>=target,available:f.points>=required}
  }
  function accept(name){
    const q=quest(name)
    if(q.available&&!q.active){friends[name].progress=[];save();return true}
    return false
  }
  function complete(name){
    const q=quest(name)
    if(!q.ready)return false
    const f=friends[name]
    f.progress=null;f.completed++;data.coins+=q.coins
    bond(name,3)
    return true
  }
  function track(type,key){
    let changed=false
    for(const [name,f] of Object.entries(friends)){
      if(!f.progress)continue
      const q=quest(name)
      if(q.ready||type!==q.type)continue
      if(type==='gift'&&key!==name||type==='talk'&&key===name)continue
      const token=type==='bell'?q.done:key
      if(f.progress.includes(token))continue
      f.progress.push(token);changed=true
    }
    if(changed)save()
  }
  return {meet,listen,bond,quest,accept,complete,track}
}
