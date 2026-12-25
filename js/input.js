// Input
const locked = () => document.pointerLockElement===renderer.domElement;
addEventListener('keydown',e=>{keys[e.code]=true; if(e.code==='KeyR'&&locked()) reload()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>{if(locked()&&e.button===0) shoot()});
addEventListener('mousemove',e=>{
  if(!locked()) return;
  me.ry -= e.movementX*.0022;
  camera.rotation.x = Math.max(-1.5,Math.min(1.5,camera.rotation.x-e.movementY*.0022));
});
document.addEventListener('pointerlockchange',()=>{$('menu').hidden=locked(); for(const k in keys) keys[k]=false});
$('join').onclick = async () => {
  audio = audio || new AudioContext();
  me.name = $('name').value.trim() || 'Player';
  const code = $('room').value.toLowerCase().replace(/[^a-z0-9-]/g,'') || 'lobby';
  spawn(); $('join').disabled=true; $('status').textContent='Joining…';
  try{
    if(online) await connect(code);
    playing=true; $('hud').hidden=false;
    for(const id of ['name','room','join']) $(id).hidden=true;
    $('resume').hidden=$('leave').hidden=false;
    $('status').textContent = online ? 'You are in room "'+code+'". Friends join with the same code.' : 'Solo practice.';
  }catch(e){$('status').textContent='Could not join: '+e.message+' Check config.js and the database rules.'; $('join').disabled=false}
};
$('resume').onclick = () => renderer.domElement.requestPointerLock();
$('leave').onclick = () => location.reload(); // closing the connection removes you
