let last=performance.now();
let preview, previewId; // your character, shown on the main menu
const handSkin = []; // first-person hands take your skin colour
for(const hand of [gun,fist]) hand.traverse(part=>{if(part.material && part.material.color.getHex()===SKIN) handSkin.push(part)});
function updateCharacter(){
  const id = myId();
  if(id===previewId) return;
  if(preview) scene.remove(preview);
  previewId=id; preview=makeAvatar(id||'guest'); preview.rotation.y=Math.PI-.4;
  if(id) handSkin.forEach(part=>part.material.color.setHex(character(id).skin));
}
let moving=false, zoneTimer=0;
function updateZones(dt){
  const zone = me.hp>0 && zones.find(o=>Math.abs(me.x-o.x)<1.5 && Math.abs(me.z-o.z)<1.5);
  if(!zone){zoneTimer=0; return}
  if((zoneTimer+=dt)<.5) return;
  zoneTimer=0;
  if(zone.change<0) hurt({dmg:-zone.change});
  else {me.hp=Math.min(100,me.hp+zone.change); publish()}
}
renderer.setAnimationLoop(now=>{
  const dt=Math.min((now-last)/1000,.05); last=now;
  if(playing){
    moving = me.hp>0 ? move(dt) : (sprinting=false);
    const d=punch*Math.min(1,dt*18); punch-=d; camera.rotation.x=Math.min(1.5,camera.rotation.x+d);
    land*=Math.exp(-dt*9);
    const fov=75-22*ads+(sprinting?7:0);
    camera.fov+=(fov-camera.fov)*Math.min(1,dt*10); camera.updateProjectionMatrix();
    const aim = new THREE.Vector3(0,0,-1).applyEuler(pivot.rotation), t=Math.tan(camera.fov*Math.PI/360);
    $('cross').style.left = 50+50*aim.x/-aim.z/(t*camera.aspect)+'%';
    $('cross').style.top = 50-50*aim.y/-aim.z/t+'%';
    $('cross').style.opacity=ads>.5||holstered?0:1;
    cooldown-=dt;
    if(rDown && performance.now()-rDown>250 && !inspecting && !reloading && !racking && !holstered && me.hp>0){inspecting=true; bang(.08,.03)}
    if(reloading && (reloading-=dt)<=0){reloading=0; finishReload()}
    if(racking && (racking-=dt)<=0){racking=0; finishRack()}
    animateGun(dt,moving); animateMelee(dt);
    for(const o of Object.values(others)){
      const t=o.data, k=Math.min(1,dt*12);
      o.mesh.position.lerp(new THREE.Vector3(t.x,t.y,t.z),k);
      o.mesh.rotation.y=t.ry; o.mesh.rotation.z+=(-(t.ln||0)*.25-o.mesh.rotation.z)*k;
    }
    if((sendTimer+=dt)>.1){sendTimer=0; publish()}
    updateZones(dt);
    $('blood').style.opacity = 1-me.hp/100;
    if($('mags').childElementCount!==me.spares.length) $('mags').innerHTML='<i></i>'.repeat(me.spares.length);
  }
  eye += ((me.hp<=0?.4:me.cr?1.05:1.55)-eye)*Math.min(1,dt*10);
  const side=Math.sin(bob), w=bobW*(1-ads*.5)*(1-calm*.9);
  const head=(Math.abs(side)-.64)*(sprinting?.15:me.cr?.05:.09)*w;
  const shift=lean*.45+side*(sprinting?.06:.035)*w;
  camera.position.set(me.x+Math.cos(me.ry)*shift, me.y+eye+head-land, me.z-Math.sin(me.ry)*shift);
  camera.rotation.z=-lean*.12-side*(sprinting?.011:.006)*w;
  camera.rotation.y=me.ry;
  updateCharacter();
  preview.visible = !playing && tab==='safehouse' && !!previewId; pivot.visible = playing;
  if(!playing){
    camera.position.set(0,1.25,18); camera.rotation.set(0,0,0);
    preview.position.set(-Math.tan(camera.fov*Math.PI/360)*2.8*camera.aspect*.42, 0, 15.2);
  }
  renderer.render(scene,camera);
});
