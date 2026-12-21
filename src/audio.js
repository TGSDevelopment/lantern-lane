// Three original generative arrangements. A short lookahead keeps the beat
// independent of animation frame rate, including on slower graphics hardware.
export const stations=[
  {name:'Rose FM',style:'Lo-fi piano',tempo:78,color:'#ef8eae',
    chords:[[53,57,60,64,67],[52,55,59,62,67],[50,53,57,60,64],[48,52,55,59,62]],
    notes:[76,74,72,69,67,64,69,72,71,67,64,62,60,64,67,71]},
  {name:'Café Minuit',style:'Swing & plucked strings',tempo:112,color:'#dfa066',
    chords:[[50,54,57,61],[47,54,57,62],[52,55,59,62],[45,52,55,61]],
    notes:[69,74,78,76,74,71,69,66,67,71,74,79,76,73,71,69]},
  {name:'Cloud Nine',style:'Dream pop',tempo:94,color:'#9788cf',
    chords:[[48,55,60,64],[55,59,62,67],[45,52,60,64],[53,57,60,65]],
    notes:[72,79,76,79,74,71,67,74,72,76,81,79,77,76,72,69]}
]
// Half a second of silent 8 kHz WAV, made in code so the game stays one file.
function silence(){
  const rate=8000,n=rate/2,b=new DataView(new ArrayBuffer(44+n*2))
  const text=(at,s)=>[...s].forEach((c,i)=>b.setUint8(at+i,c.charCodeAt(0)))
  text(0,'RIFF');b.setUint32(4,36+n*2,true);text(8,'WAVEfmt ')
  b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true)
  b.setUint32(24,rate,true);b.setUint32(28,rate*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true)
  text(36,'data');b.setUint32(40,n*2,true)
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))
}
export function radio(){
  let ctx,master,bus,noise,next=0,tick=0,timer,index=0,volume=.54,playing=false,keepAlive
  function init(){
    if(!ctx){
      // iOS plays Web Audio through the ringer, so the silent switch mutes the game.
      // Ask for media playback instead, so sound follows the media volume.
      if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}
      ctx=new AudioContext()
      master=ctx.createDynamicsCompressor()
      master.connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    // Phones start sound suspended, and iOS marks it interrupted after the page
    // is hidden or a call comes in. Either way it needs a resume from a tap.
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }
  // Call from every tap and key press. Older iOS without audioSession only
  // switches to media playback while an <audio> element plays, so keep a
  // silent one looping while the page is visible.
  function unlock(){
    init()
    if(navigator.audioSession||document.hidden)return
    if(!keepAlive){
      keepAlive=new Audio(silence())
      keepAlive.loop=true
      keepAlive.setAttribute('playsinline','')
      document.addEventListener('visibilitychange',()=>{if(document.hidden)keepAlive.pause()})
    }
    if(keepAlive.paused)keepAlive.play().catch(()=>{})
  }
  function tone(n,time,dur,amp,type='sine',out=bus,attack=.012){
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.type=type;o.frequency.value=440*2**((n-69)/12)
    g.gain.setValueAtTime(.0001,time)
    g.gain.exponentialRampToValueAtTime(amp,time+attack)
    g.gain.exponentialRampToValueAtTime(.0001,time+dur)
    o.connect(g).connect(out)
    o.start(time);o.stop(time+dur+.03)
    return o
  }
  function brush(time,snare){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
    src.buffer=noise
    filter.type=snare?'bandpass':'highpass'
    filter.frequency.value=snare?1800:6200
    g.gain.setValueAtTime(snare?.107:.042,time)
    g.gain.exponentialRampToValueAtTime(.0001,time+(snare?.22:.095))
    src.connect(filter).connect(g).connect(bus)
    src.start(time,Math.random()*.4,.26)
  }
  function schedule(){
    const s=stations[index],eighth=30/s.tempo
    if(next<ctx.currentTime)next=ctx.currentTime+.02
    while(next<ctx.currentTime+.36){
      const k=tick%8,bar=Math.floor(tick/8),chord=s.chords[bar%4]
      const time=next+(k%2?[.12,.28,.04][index]*eighth:0)
      if(k===0||k===(index===1?5:6)){
        chord.forEach((n,i)=>tone(n,time+.018*i,k?1.65:3.6,.084,index===2?'triangle':'sine',bus,index===2?.137:.018))
      }
      if(k===0||k===4||k===7&&index===1){
        tone(chord[0]-12+(k===4?7:0),time,1.28,.229)
      }
      if(k===0||k===5||k===4&&index===2){
        tone(43,time,.35,.318).frequency.exponentialRampToValueAtTime(42,time+.115)
      }
      if(k%2||k===2||k===6)brush(time,k===2||k===6)
      if([[0,3,4,7],[0,1,3,4,6],[0,2,4,5,7]][index].includes(k)&&!(bar%8===7&&k>3)){
        const step=(bar%4)*4+Math.floor(k/2)
        const note=s.notes[(step+(bar%16>=8?2:0))%16]+(bar%8>=4?-12:0)
        tone(note,time,.93,.12,index===1?'triangle':'sine')
        tone(note+12,time,.36,.026)
        tone(note,time+eighth*1.5,.86,.029)
      }
      tick++;next+=eighth
    }
  }
  function stop(){
    clearInterval(timer)
    if(bus){
      const b=bus
      b.gain.setTargetAtTime(0,ctx.currentTime,.036)
      setTimeout(()=>b.disconnect(),360)
      bus=null
    }
    playing=false
  }
  function play(i=index){
    init();stop();index=i;playing=true
    bus=ctx.createGain();bus.gain.value=volume;bus.connect(master)
    tick=0;next=ctx.currentTime+.044
    schedule();timer=setInterval(schedule,75)
  }
  function chime(bell=false){
    init()
    const start=ctx.currentTime
    for(const [i,n] of (bell?[88,88]:[76,79,83]).entries()){
      tone(n,start+i*.105,.841,.069,'sine',master)
      tone(n+12,start+i*.105,.422,.025,'sine',master)
    }
  }
  // Filtered noise for knocks and fabric, with its own swell and filter sweep.
  function rustle(time,dur,amp,from,to,q,attack=.006){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
    src.buffer=noise
    filter.type='bandpass';filter.Q.value=q
    filter.frequency.setValueAtTime(from,time)
    filter.frequency.exponentialRampToValueAtTime(to,time+dur)
    g.gain.setValueAtTime(.0001,time)
    g.gain.exponentialRampToValueAtTime(amp,time+attack)
    g.gain.exponentialRampToValueAtTime(.0001,time+dur)
    src.connect(filter).connect(g).connect(master)
    src.start(time,Math.random()*.5,dur+.05)
  }
  // Each pickup has its own voice: a bright coin ding, a hollow wood knock and
  // a soft fabric fwump. A few cents of random detune keeps runs of pickups lively
  // without drifting out of key with the radio.
  function pickup(type){
    init()
    const time=ctx.currentTime+.005,shift=(Math.random()-.5)*.3
    if(type==='coins'){
      tone(83+shift,time,.16,.085,'triangle',master,.004)
      tone(88+shift,time+.075,.5,.1,'sine',master,.004)
      tone(100+shift,time+.075,.28,.022,'sine',master,.004)
    }else if(type==='wood'){
      for(const [i,n] of [60,67].entries()){
        tone(n+shift,time+i*.085,.17,.16,'triangle',master,.002)
        tone(n+shift+19,time+i*.085,.06,.04,'sine',master,.001)
        rustle(time+i*.085,.05,.09,1400,900,3,.001)
      }
    }else{
      rustle(time,.34,.22,500,2600,.9,.09)
      tone(72+shift,time+.05,.55,.063,'sine',master,.06)
      tone(79+shift,time+.12,.5,.04,'sine',master,.06)
    }
  }
  // Shared with the soundscape once a tap has started audio.
  function context(){return ctx?{ctx,master,noise}:null}
  return {play,stop,chime,pickup,unlock,context, get state(){return ctx?.state??'none'}, get playing(){return playing},get index(){return index},
    get volume(){return volume},set volume(v){volume=v;if(bus)bus.gain.setTargetAtTime(v,ctx.currentTime,.03)}}
}
