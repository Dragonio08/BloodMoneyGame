// State
const me = {name:'', x:0, y:0, z:15, ry:0, hp:100, shot:0, cr:0, chamber:true, mag:11, spares:[]};
const others = {}, keys = {};
let noSprint=false, crouched=false, inspecting=false, rDown=0, racking=0, vx=0, vz=0, playing=false, vy=0, ground=true, cooldown=0, reloading=0, db, uid, room, lastSent='', sendTimer=0, noteTimer;

function note(t){$('note').textContent=t;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('note').textContent='',2000)}
function spawn(){
  crouched=false; holstered=false; aiming=false; racking=0; me.lock=false; inspecting=false; rDown=0; punch=0; vx=vz=0;
  const p = [[0,15],[0,-15],[15,15],[-15,-15],[15,-15],[-15,15]][Math.random()*6|0];
  Object.assign(me,{x:p[0],z:p[1],y:0,hp:100,chamber:false,mag:7,spares:[7,7,7],cr:0,ry:Math.atan2(p[0],p[1])});
  camera.rotation.x=0; vy=0; reloading=0;
}
