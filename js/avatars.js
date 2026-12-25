// Other players
function makeAvatar(id){
  const g = new THREE.Group();
  const body = box(.7,1.3,.45,0xc1121f,0,.65,0,g), head = box(.4,.4,.4,0xf0c9a0,0,1.55,0,g);
  g.userData.gun=box(.1,.12,.4,0x22272b,.08,1.15,-.6,g); g.rotation.order='YXZ';
  box(.13,.13,.55,0x161214,.3,1.15,-.25,g).rotation.y=.4; box(.13,.13,.65,0x161214,-.18,1.15,-.3,g).rotation.y=-.55;
  body.userData={id,dmg:25}; head.userData={id,dmg:50};
  for(const x of [-.085,.085]){
    box(.06,.035,.01,0x15100e,x,.03,-.205,head); box(.1,.02,.01,0x2a1a12,x,.085,-.205,head);
  }
  box(.14,.022,.01,0x5a2a22,0,-.09,-.205,head); box(.05,.08,.03,0xd9a982,0,-.025,-.21,head);
  box(.43,.09,.43,0x1c120e,0,.21,.01,head); // hair
  head.traverse(part=>part.userData=head.userData);
  g.children.forEach(part=>{if(!part.userData.id) part.userData={id,dmg:25}});
  scene.add(g); return g;
}
function syncPlayers(all){
  for(const id in others) if(!all[id]){scene.remove(others[id].mesh);delete others[id]}
  for(const id in all){
    const p = all[id];
    if(id===uid || p.x===undefined) continue;
    if(!others[id]){others[id]={mesh:makeAvatar(id),shot:p.shot};others[id].mesh.position.set(p.x,p.y,p.z)}
    const o = others[id];
    if(p.shot!==o.shot) bang(Math.min(.2, 2/(1+o.mesh.position.distanceTo(camera.position))));
    o.shot=p.shot; o.data=p; o.mesh.visible=p.hp>0; o.mesh.scale.y=p.cr?.65:1; o.mesh.userData.gun.visible=!p.h;
  }
  $('board').textContent = Object.values(all).filter(p=>p.name)
    .sort((a,b)=>(b.kills||0)-(a.kills||0)).map(p=>`${p.name}  ${p.kills||0}`).join('\n');
}
