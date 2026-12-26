// Shooting
function reload(){
  if(reloading || racking || holstered || me.hp<=0 || inspecting) return;
  if(!me.spares.length) return note('No spare magazines');
  dur=reloading=2.1; prevP=0;
}
function finishReload(){
  me.mag=me.spares.pop(); // the old magazine is thrown away; a chambered round stays
}
function rack(){
  if(racking || inspecting || reloading || holstered || hol>.2 || me.hp<=0 || me.chamber) return;
  racking=.55; prevP=0;
}
function finishRack(){
  me.lock=false;
  if(me.mag>0){me.mag--; me.chamber=true} // the round moves from magazine to chamber
}
function shoot(){
  if(cooldown>0 || meleeT>0 || inspecting || racking || reloading || sprinting || holstered || hol>.2 || me.hp<=0) return;
  if(!me.chamber) return bang(.08,.02); // same click whether empty or not racked
  if(me.mag>0) me.mag--; else {me.chamber=false; me.lock=true}
  me.shot++; cooldown=.6; kick=1; punch+=aiming?.065:.095; bang(.6,.35);
  flash.visible=true; setTimeout(()=>flash.visible=false,60);
  scene.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const spread = .028*(1-ads);
  const dir = new THREE.Vector3((Math.random()-.5)*spread, (Math.random()-.5)*spread, -1)
    .applyEuler(pivot.rotation).applyQuaternion(camera.quaternion).normalize();
  ray.set(camera.position, dir);
  const targets = Object.values(others).filter(o=>o.mesh.visible).map(o=>o.mesh);
  const hit = ray.intersectObjects([...walls,...targets,dummy], true)[0];
  const onDummy = hit && hit.object.userData.dummy!==undefined;
  if(onDummy && dummyHp>0){
    hitDummy(hit.object.userData.dummy);
    $('cross').classList.add('hit'); setTimeout(()=>$('cross').classList.remove('hit'),140); bang(.2,.025);
  }
  if(hit && !onDummy && !hit.object.userData.id){
    const mark=box(.07,.07,.07,0x050505); mark.position.copy(hit.point); setTimeout(()=>{scene.remove(mark); mark.geometry.dispose(); mark.material.dispose()},5000); // free memory
  }
  if(hit && hit.object.userData.id && room){
    room.child('hits/'+hit.object.userData.id).push({from:uid, dmg:hit.object.userData.dmg});
    $('cross').classList.add('hit'); setTimeout(()=>$('cross').classList.remove('hit'),140); bang(.2,.025);
  }
}
