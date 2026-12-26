// Input
let sensScale = 1;
try{ sensScale = Number(localStorage.getItem('sens')) || 1 }catch(e){}
$('sens').value = sensScale; $('sensval').textContent = sensScale+'x';
$('sens').oninput = () => {
  sensScale = Number($('sens').value); $('sensval').textContent = sensScale+'x';
  try{ localStorage.setItem('sens', sensScale) }catch(e){}
};
$('gear').onclick = () => {
  $('options').hidden = !$('options').hidden;
  $('gear').setAttribute('aria-expanded', !$('options').hidden);
};
const locked = () => document.pointerLockElement===renderer.domElement;
addEventListener('keydown',e=>{keys[e.code]=true;
  if(!e.repeat&&locked()){
    if(e.code==='KeyV') melee();
    if(e.code==='KeyC') crouched=!crouched;
    else if(e.code.startsWith('Shift') || (e.code==='Space'&&!aiming)) crouched=false; // stand up
    if(e.code.startsWith('Shift')) aiming=false; // running lowers the sights
  }
  if(e.code==='Digit1'&&!e.repeat&&locked()&&!meleeT){aiming=false; holstered=!holstered; reloading=0; racking=0; rDown=0; inspecting=false; bang(.07,.05)} if(e.code==='KeyR'&&!e.repeat&&locked()) rDown=performance.now();});
addEventListener('keyup',e=>{
  keys[e.code]=false;
  if(e.code!=='KeyR') return;
  if(rDown && !inspecting && locked()) reload(); // a tap reloads, a hold checks the magazine
  rDown=0; inspecting=false;
});
addEventListener('mousedown',e=>{if(!locked()) return; if(e.button===0){ if(sprinting){sprinting=false; noSprint=true} shoot() } if(e.button===2) aiming=!aiming});
addEventListener('wheel',e=>{if(locked()&&e.deltaY>0) rack()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{
  if(!locked() || Math.abs(e.movementX)>300 || Math.abs(e.movementY)>300) return; // glitch spike
  const sens = .0022*sensScale*(1-ads*.4), clamp=v=>Math.max(-.035,Math.min(.035,v));
  swayX=clamp(swayX-e.movementX*.00012); swayY=clamp(swayY+e.movementY*.00012);
  me.ry -= e.movementX*sens;
  camera.rotation.x = Math.max(-1.5,Math.min(1.5,camera.rotation.x-e.movementY*sens));
});
document.addEventListener('pointerlockchange',()=>{$('menu').hidden=locked(); for(const k in keys) keys[k]=false; aiming=false; rDown=0; inspecting=false});
$('join').onclick = async () => {
  audio = audio || new AudioContext();
  if(online && !profile) return;
  me.name = profile ? profile.name : 'Player';
  const code = $('room').value.toLowerCase().replace(/[^a-z0-9-]/g,'') || 'lobby';
  spawn(); $('join').disabled=true; $('status').textContent='Joining…';
  try{
    if(online) await connect(code);
    playing=true; $('hud').hidden=false;
    for(const id of ['who','room','join','logout']) $(id).hidden=true;
    $('resume').hidden=$('leave').hidden=false; $('menu').classList.add('inroom');
    $('status').textContent = online ? 'You are in room "'+code+'". Friends join with the same code.' : 'Solo practice.';
  }catch(e){$('status').textContent='Could not join: '+e.message+' Check config.js and the database rules.'; $('join').disabled=false}
};
$('begin').onclick = () => { audio = audio || new AudioContext(); $('start').hidden=true; $('menu').hidden=false };
// Raw input avoids the sudden jumps some browsers produce. The catch also covers clicking right after Esc.
$('resume').onclick = () => {
  const el = renderer.domElement;
  el.requestPointerLock({unadjustedMovement:true})?.catch(e=>{
    if(e.name==='NotSupportedError') el.requestPointerLock()?.catch(()=>{});
  });
};
try{ // coming back from Leave room: skip the start screen
  if(sessionStorage.getItem('toMenu')){ sessionStorage.removeItem('toMenu'); $('start').hidden=true; $('menu').hidden=false }
}catch(e){}
$('leave').onclick = () => { try{ sessionStorage.setItem('toMenu','1') }catch(e){} location.reload() }; // closing the connection removes you
