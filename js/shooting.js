// Shooting
function reload(){
  if(reloading || racking || holstered || me.hp<=0 || !me.spares.length || me.mag>=12) return;
  dur=reloading=2.1; prevP=0;
}
function finishReload(){
  me.spares.sort((a,b)=>a-b);
  const fresh=me.spares.pop();
  if(me.mag>0) me.spares.push(me.mag); // partial magazines are kept
  me.mag=fresh; // the chamber stays as it was
}
function rack(){
  if(racking || reloading || holstered || hol>.2 || me.hp<=0 || me.chamber) return;
  racking=.55; prevP=0;
}
function finishRack(){
  me.lock=false;
  if(me.mag>0){me.mag--; me.chamber=true} // the round moves from magazine to chamber
}
function shoot(){
  if(cooldown>0 || racking || reloading || sprinting || holstered || hol>.2 || me.hp<=0) return;
  if(!me.chamber){bang(.08,.02); return note(me.mag?'Scroll down to pull the slide':me.spares.length?'Press R to reload':'Out of ammo')}
  if(me.mag>0) me.mag--; else {me.chamber=false; me.lock=true}
  me.shot++; cooldown=.3; kick=1; punch+=aiming?.022:.038; bang(.35,.22);
  flash.visible=true; setTimeout(()=>flash.visible=false,60);
  scene.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const spread = .035*(1-ads);
  ray.setFromCamera({x:(Math.random()-.5)*spread, y:(Math.random()-.5)*spread}, camera);
  const targets = Object.values(others).filter(o=>o.mesh.visible).map(o=>o.mesh);
  const hit = ray.intersectObjects([...walls,...targets], true)[0];
  if(hit && !hit.object.userData.id){
    const mark=box(.07,.07,.07,0x050505); mark.position.copy(hit.point); setTimeout(()=>scene.remove(mark),5000);
  }
  if(hit && hit.object.userData.id && room){
    room.child('hits/'+hit.object.userData.id).push({from:uid, dmg:hit.object.userData.dmg});
    $('cross').classList.add('hit'); setTimeout(()=>$('cross').classList.remove('hit'),140); bang(.2,.025);
  }
}
