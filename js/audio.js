// Audio
let audio;
function bang(vol=.25,len=.15){
  if(!audio) return;
  const b = audio.createBuffer(1, audio.sampleRate*len, audio.sampleRate), d = b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const s = audio.createBufferSource(), g = audio.createGain();
  s.buffer=b; g.gain.value=vol; s.connect(g).connect(audio.destination); s.start();
}
