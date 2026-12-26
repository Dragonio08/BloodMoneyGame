// Melee on V: pistol whip with the gun out, punch with it holstered
const swing = new THREE.Group(); pivot.add(swing); swing.add(gun);
const fist = new THREE.Group(); camera.add(fist); fist.visible = false;
box(.13,.12,.14,SKIN,0,0,0,fist); box(.12,.12,.5,SLEEVE,.04,-.05,.3,fist).rotation.set(.15,.15,0);
const MELEE_TIME = .55, MELEE_RANGE = 1.8;
let meleeT = 0, punching = false, pending = false;

function melee(){
  if(meleeT>0 || reloading || racking || inspecting || me.hp<=0) return;
  if(hol>.2 && hol<.8) return; // still drawing or holstering
  punching = holstered; meleeT = MELEE_TIME; pending = true; aiming = false; bang(.08,.12);
}
function strike(){
  scene.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  ray.setFromCamera({x:0,y:0}, camera); ray.far = MELEE_RANGE;
  const targets = Object.values(others).filter(o=>o.mesh.visible).map(o=>o.mesh);
  const hit = ray.intersectObjects([...walls,...targets,dummy], true)[0];
  if(!hit) return;
  const data = hit.object.userData, onDummy = data.dummy!==undefined;
  if(!onDummy && !data.id) return bang(.2,.05); // hit a wall
  // behind = you are looking the same way the target is facing (the dummy faces +z)
  const ry = onDummy ? Math.PI : others[data.id].data.ry;
  const x = (onDummy ? dummy.position.x : others[data.id].mesh.position.x) - me.x;
  const z = (onDummy ? dummy.position.z : others[data.id].mesh.position.z) - me.z;
  const behind = (-Math.sin(ry)*x - Math.cos(ry)*z) / (Math.hypot(x,z)||1) > .5;
  const damage = punching ? 25 : behind ? 100 : 50;
  if(onDummy) hitDummy(damage);
  else if(room) room.child('hits/'+data.id).push({from:uid, dmg:damage});
  bang(.45,.09);
  $('cross').classList.add('hit'); setTimeout(()=>$('cross').classList.remove('hit'),140);
}
// [progress, x, y, z, tilt, turn, roll]: raise the pistol high, then bring the butt down
const WHIP = [[0,0,0,0,0,0,0],[.38,-.13,.3,.06,1.2,.15,.2],[.58,-.17,-.05,-.25,1.9,.15,.2],[.72,-.17,-.07,-.24,1.9,.15,.2],[1,0,0,0,0,0,0]];
function animateMelee(dt){
  meleeT = Math.max(0, meleeT-dt);
  const p = meleeT ? 1-meleeT/MELEE_TIME : 0;
  if(pending && (p>=.52 || !meleeT)){ pending=false; if(me.hp>0) strike() }
  const [x,y,z,tilt,turn,roll] = kf(punching?0:p, WHIP);
  swing.rotation.set(tilt,turn,roll);
  const c = gun.position, moved = c.clone().applyEuler(swing.rotation); // rotate around the gun itself
  swing.position.set(c.x-moved.x+x, c.y-moved.y+y, c.z-moved.z+z);
  const s = Math.sin(Math.PI*p);
  fist.visible = punching && meleeT>0;
  fist.position.set(.3-.22*s, -.35+.2*s, -.4-.4*s);
}
