// Other players
function makeAvatar(id){
  const g = new THREE.Group(), c = character(id);
  const body = box(.7,1.3,.45,0xc1121f,0,.65,0,g), head = box(.4,.4,.4,c.skin,0,1.55,0,g);
  g.userData.gun = box(.1,.13,.42,0xb4b6bc,.08,1.15,-.6,g); g.rotation.order='YXZ';
  box(.13,.13,.55,0x161214,.3,1.15,-.25,g).rotation.y=.4; box(.13,.13,.65,0x161214,-.18,1.15,-.3,g).rotation.y=-.55;
  for(const x of [-.085,.085]){
    box(.075,.045,.01,0xf2eee8,x,.03,-.204,head); box(.035,.038,.01,c.eyes,x,.03,-.21,head);
    box(.1,.022,.01,c.hairColor,x,.085,-.205,head);
  }
  box(.14,.022,.01,0x5a2a22,0,-.09,-.205,head); box(.05,.08,.03,c.skin,0,-.025,-.21,head);
  const hair = (w,h,d,y,z,x=0)=>box(w,h,d,c.hairColor,x,y,z,head);
  if(c.hair==='short') hair(.43,.09,.43,.21,.01);
  if(c.hair==='buzz') hair(.41,.035,.41,.205,0);
  if(c.hair==='mohawk') hair(.08,.15,.42,.25,0);
  if(c.hair==='long'){ hair(.44,.09,.44,.21,.01); hair(.44,.42,.08,-.02,.21); for(const x of [-.215,.215]) hair(.04,.36,.3,0,.07,x) }
  body.userData={id,dmg:50};
  head.traverse(part=>part.userData={id,dmg:100});
  g.children.forEach(part=>{if(!part.userData.id) part.userData={id,dmg:35}}); // arms and pistol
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
