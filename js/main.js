let last=performance.now();
renderer.setAnimationLoop(now=>{
  const dt=Math.min((now-last)/1000,.05); last=now;
  if(playing){
    const moving = me.hp>0 && locked() ? move(dt) : (sprinting=false);
    cooldown-=dt;
    if(reloading && (reloading-=dt)<=0){reloading=0; finishReload()}
    animateGun(dt,moving); gun.visible=me.hp>0;
    for(const o of Object.values(others)){
      const t=o.data, k=Math.min(1,dt*12);
      o.mesh.position.lerp(new THREE.Vector3(t.x,t.y,t.z),k);
      o.mesh.rotation.y=t.ry;
    }
    if((sendTimer+=dt)>.1){sendTimer=0; publish()}
    $('stats').textContent = `Health ${me.hp}   Rounds ${me.mag}${me.chamber?' + 1':''}   Spare mags ${me.spares.length}`;
  }
  eye += ((me.hp<=0?.4:me.cr?1.05:1.55)-eye)*Math.min(1,dt*10);
  camera.position.set(me.x, me.y+eye, me.z);
  camera.rotation.y=me.ry;
  renderer.render(scene,camera);
});
