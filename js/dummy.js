// Training dummy: falls after 100 damage, stands back up after 3 seconds. Local to each player.
const dummy = new THREE.Group(); dummy.position.set(0,0,-10); scene.add(dummy);
let dummyHp = 100;
box(.12,.7,.12,0x5b3d22,0,.35,0,dummy).userData = {dummy:0};            // post
box(.7,.75,.35,0xc9a86a,0,1.05,0,dummy).userData = {dummy:50};          // body
box(.9,.14,.14,0x5b3d22,0,1.25,0,dummy).userData = {dummy:35};          // arms
box(.38,.38,.38,0xd8bd82,0,1.62,0,dummy).userData = {dummy:100};        // head
box(.3,.3,.01,0xc1121f,0,1.08,.182,dummy).userData = {dummy:50};        // target
box(.1,.1,.01,0xffffff,0,1.08,.19,dummy).userData = {dummy:50};
solids.push({x:0,z:-10,w:.7,d:.4,h:1.8});

function hitDummy(damage){
  if(dummyHp<=0 || !damage) return;
  dummyHp -= damage;
  note(dummyHp>0 ? `Dummy: ${dummyHp} health left` : 'Dummy down');
  dummy.rotation.x = dummyHp>0 ? -.12 : -1.45;
  setTimeout(()=>{ if(dummyHp>0) dummy.rotation.x=0 }, 120);
  if(dummyHp<=0) setTimeout(()=>{dummyHp=100; dummy.rotation.x=0}, 3000);
}
