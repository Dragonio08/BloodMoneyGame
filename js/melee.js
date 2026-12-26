// Melee on V: pistol whip with the gun out, punch with it holstered
const swing = new THREE.Group(); pivot.add(swing); swing.add(gun);
const fist = new THREE.Group(); camera.add(fist); fist.visible = false;
box(.13,.12,.14,SKIN,0,0,0,fist); box(.12,.12,.5,SLEEVE,.04,-.05,.3,fist).rotation.set(.15,.15,0);
const MELEE_TIME = .4, MELEE_RANGE = 1.8;
let meleeT = 0, punching = false;

function melee(){
  if(meleeT>0 || reloading || racking || inspecting || me.hp<=0) return;
  if(hol>.2 && hol<.8) return; // still drawing or holstering
  punching = holstered; meleeT = MELEE_TIME; aiming = false; bang(.08,.12);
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
function animateMelee(dt){
  meleeT = Math.max(0, meleeT-dt);
  const s = meleeT ? Math.sin(Math.PI*(1-meleeT/MELEE_TIME)) : 0;
  const whip = punching ? 0 : s;
  swing.position.set(-.2*whip, .06*whip, -.22*whip);
  swing.rotation.set(.15*whip, .45*whip, .3*whip);
  fist.visible = punching && meleeT>0;
  fist.position.set(.3-.22*s, -.35+.2*s, -.4-.4*s);
}
