// The living soundscape: footsteps, the bike, wind, the river, birdsong and the
// neighbors' mumbled voices. Everything is synthesized, like the radio.
const river=[-23,-6.4]
const pitches={bear:50,raccoon:59,fox:63,tabby:67,bunny:70,rat:73}

// A voice for each neighbor: species sets the range, and the name shifts both
// pitch and vowel color so two bunnies rarely sound alike. Humans sit mid-range.
export function voiceFor(name,kind){
  const hash=Array.from(name).reduce((sum,c)=>sum+c.charCodeAt(0),0)
  const human=typeof kind==='number'
  const pitch=(human?54+hash%8:pitches[kind]??64)+hash%5-2
  return {pitch,rate:.068+(74-pitch)*.0011,formant:(human?1:1.18)*(.92+hash%7*.025)}
}

export function soundscape(audio){
  let ctx,out,noise,fx,amb,wind,water,roll,talk=[]
  let calm=4+Math.random()*8,gust=0,gustLength=0,breeze=0,birdIn=3,clicks=0,foot=0
  function ready(){
    const c=audio.context()
    if(!c||c.ctx.state!=='running')return false
    if(!ctx){
      ;({ctx,master:out,noise}=c)
      fx=gain(out,1);amb=gain(out,1)
      wind=loop(amb,'lowpass',400,.7,.5)
      water=loop(amb,'bandpass',650,1.1,1)
      roll=loop(fx,'lowpass',400,.8,1)
    }
    return true
  }
  function gain(to,value){
    const g=ctx.createGain();g.gain.value=value;g.connect(to);return g
  }
  // A filtered noise bed that runs continuously at zero volume until needed.
  function loop(to,type,frequency,q,rate){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=gain(to,0)
    src.buffer=noise;src.loop=true;src.playbackRate.value=rate
    filter.type=type;filter.frequency.value=frequency;filter.Q.value=q
    src.connect(filter).connect(level);src.start(0,Math.random())
    return {level,filter}
  }
  function ease(param,value,time=.25){param.setTargetAtTime(value,ctx.currentTime,time)}
  function envelope(g,time,amp,attack,dur){
    g.gain.setValueAtTime(.0001,time)
    g.gain.exponentialRampToValueAtTime(amp,time+attack)
    g.gain.exponentialRampToValueAtTime(.0001,time+dur)
  }
  // One-shot noise, shaped by a filter: scuffs, clicks and knocks.
  function burst(time,frequency,q,dur,amp,type='bandpass',to=fx){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
    src.buffer=noise;filter.type=type;filter.frequency.value=frequency;filter.Q.value=q
    envelope(g,time,amp,.002,dur)
    src.connect(filter).connect(g).connect(to)
    src.start(time,Math.random()*.9,dur+.02)
  }
  // A tone that slides from one pitch to another, for thumps, chirps and clanks.
  function sweep(time,from,to,dur,amp,type='sine',dest=fx,attack=.004){
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.type=type
    o.frequency.setValueAtTime(from,time)
    o.frequency.exponentialRampToValueAtTime(to,time+dur)
    envelope(g,time,amp,attack,dur)
    o.connect(g).connect(dest)
    o.start(time);o.stop(time+dur+.03)
    return o
  }
  // Cobbles give a bright scuff, the wooden floors indoors a hollow knock.
  function footstep(outside,left){
    const time=ctx.currentTime+.005,lift=left?1:1.07
    if(outside){
      burst(time,2300*lift,1.2,.05,.06)
      sweep(time,140,85,.06,.05)
    }else{
      burst(time,850*lift,1.8,.06,.07)
      sweep(time,190*lift,110,.09,.09,'triangle')
    }
  }
  // Kickstand and chain as you hop on or off the bike.
  function clank(on){
    const time=ctx.currentTime+.01
    burst(time,3200,3,.02,.05)
    for(const [i,f] of (on?[1180,1720]:[1720,1180]).entries()){
      sweep(time+i*.07,f,f*.98,.16,.05,'triangle')
      sweep(time+i*.07,f*2.76,f*2.7,.07,.012)
    }
  }
  // A small bird somewhere nearby: a tweet, a trill or a rising whistle.
  function bird(){
    const pan=ctx.createStereoPanner(),song=gain(pan,1)
    pan.pan.value=Math.random()*1.6-.8;pan.connect(amb)
    const kind=Math.floor(Math.random()*3),base=2300+Math.random()*1500,amp=.018+Math.random()*.022
    let time=ctx.currentTime+.05
    if(kind===0)for(let i=0,n=2+Math.floor(Math.random()*3);i<n;i++){
      sweep(time,base,base*1.45,.07,amp,'sine',song,.006);time+=.13
    }else if(kind===1)for(let i=0,n=5+Math.floor(Math.random()*5);i<n;i++){
      sweep(time,base*1.12,base,.035,amp*.8,'sine',song,.003);time+=.05
    }else{
      sweep(time,base*.78,base*1.25,.22,amp,'sine',song,.03)
      sweep(time+.25,base*1.25,base*.92,.18,amp*.8,'sine',song,.02);time+=.45
    }
    setTimeout(()=>pan.disconnect(),(time-ctx.currentTime+.2)*1000)
  }
  // Mumbled speech: one vowel-shaped blip per syllable, pitched within a
  // pentatonic set and settling down at the end, with short pauses between words.
  function babble(text,voice){
    hush()
    if(!text||!ready())return
    const syllables=text.match(/[aeiouyàâäéèêëîïôöûùü]+/gi)?.length||2
    const count=Math.min(26,Math.max(3,syllables))
    let time=ctx.currentTime+.03
    for(let i=0;i<count;i++){
      const code=text.charCodeAt((i*7)%text.length)
      const note=voice.pitch+[0,2,4,7,9][code%5]-(i===count-1?3:0)
      const f=440*2**((note-69)/12),dur=voice.rate*(.8+(code>>3)%3*.18)
      const o=ctx.createOscillator(),shape=ctx.createBiquadFilter(),g=ctx.createGain()
      o.type='sawtooth'
      o.frequency.setValueAtTime(f*1.03,time)
      o.frequency.exponentialRampToValueAtTime(f*.96,time+dur)
      shape.type='bandpass';shape.Q.value=2.6
      shape.frequency.value=[720,1150,1500,520,950][(code>>1)%5]*voice.formant
      envelope(g,time,.2,.012,dur)
      o.connect(shape).connect(g).connect(fx)
      o.start(time);o.stop(time+dur+.03)
      talk.push(o)
      time+=dur+.022+(code%6===0?.11:0)
    }
  }
  function hush(){
    for(const o of talk)try{o.stop()}catch{}
    talk=[]
  }
  function update(dt,s){
    if(!ready())return
    const outside=!s.room,away=document.hidden
    ease(amb.gain,s.ambience&&!away?1:0,.4)
    ease(fx.gain,s.effects&&!away?1:0,.08)
    // An inconsistent breeze: long, irregular calms broken now and then by a soft
    // gust that swells and fades. Riding only brightens a gust a little.
    if(gust>0){
      gust-=dt
      if(gust<=0)calm=7+Math.random()*16
    }else if((calm-=dt)<=0){
      gustLength=gust=2.5+Math.random()*4.5;breeze=.25+Math.random()*.75
    }
    const swell=gust>0?breeze*Math.sin(Math.PI*(1-gust/gustLength))**2:0
    const rush=s.active&&s.riding?s.speed/6.35:0
    ease(wind.level.gain,outside?.003+swell*(.026+rush*.008):.0015,.5)
    ease(wind.filter.frequency,outside?230+swell*(380+rush*120):160,.5)
    // Water laps against the banks, loudest beside and on the bridges.
    const bank=Math.max(0,river[0]-s.x,s.x-river[1])
    const near=outside?Math.max(0,1-bank/9):0
    if(Math.random()<dt*7){
      ease(water.level.gain,near*(.02+Math.random()*.06),.07)
      ease(water.filter.frequency,480+Math.random()*560,.1)
    }
    // Tires hum over the cobbles, and the freewheel ticks while you coast.
    const rolling=s.active&&s.riding&&s.speed>.2
    ease(roll.level.gain,rolling?Math.min(.045,s.speed*.007):0,.12)
    ease(roll.filter.frequency,240+s.speed*150,.2)
    if(rolling&&!s.input){
      clicks+=dt*s.speed*4
      while(clicks>=1){clicks--;burst(ctx.currentTime+Math.random()*dt,3800,4,.012,.03)}
    }else clicks=0
    // A foot lands each time the walk cycle passes through its lowest point.
    const landed=Math.floor(s.stride/Math.PI)
    if(landed!==foot){
      if(s.active&&!s.riding&&!s.sitting&&s.speed>.25)footstep(outside,landed%2)
      foot=landed
    }
    if(outside&&s.ambience&&!away){
      birdIn-=dt
      if(birdIn<=0){birdIn=2.5+Math.random()*8;bird()}
    }
  }
  return {update,babble,hush,clank(on){if(ready())clank(on)}}
}
