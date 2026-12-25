let last=performance.now();
let moving=false;
renderer.setAnimationLoop(now=>{
  const dt=Math.min((now-last)/1000,.05); last=now;
  if(playing){
    moving = me.hp>0 ? move(dt) : (sprinting=false);
    const d=punch*Math.min(1,dt*18); punch-=d; camera.rotation.x=Math.min(1.5,camera.rotation.x+d);
    land*=Math.exp(-dt*9);
    const fov=75-22*ads+(sprinting?7:0);
    camera.fov+=(fov-camera.fov)*Math.min(1,dt*10); camera.updateProjectionMatrix();
    $('cross').style.opacity=ads>.5||holstered?0:1;
    cooldown-=dt;
    if(rDown && performance.now()-rDown>250 && !inspecting && !reloading && !racking && !holstered && me.hp>0){inspecting=true; bang(.08,.03)}
    if(reloading && (reloading-=dt)<=0){reloading=0; finishReload()}
    if(racking && (racking-=dt)<=0){racking=0; finishRack()}
    animateGun(dt,moving);
    for(const o of Object.values(others)){
      const t=o.data, k=Math.min(1,dt*12);
      o.mesh.position.lerp(new THREE.Vector3(t.x,t.y,t.z),k);
      o.mesh.rotation.y=t.ry; o.mesh.rotation.z+=(-(t.ln||0)*.25-o.mesh.rotation.z)*k;
    }
    if((sendTimer+=dt)>.1){sendTimer=0; publish()}
    $('stats').textContent = `Health ${me.hp}`;
  }
  eye += ((me.hp<=0?.4:me.cr?1.05:1.55)-eye)*Math.min(1,dt*10);
  const head = moving&&ground ? Math.sin(bob)*(sprinting?.055:.025)*(1-ads*.8) : 0;
  camera.position.set(me.x+Math.cos(me.ry)*lean*.45, me.y+eye+head-land, me.z-Math.sin(me.ry)*lean*.45);
  camera.rotation.z=-lean*.12;
  camera.rotation.y=me.ry;
  renderer.render(scene,camera);
});
