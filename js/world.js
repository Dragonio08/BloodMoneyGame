const $ = id => document.getElementById(id);
const online = !!(window.FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL);
$('status').textContent = online ? '' : 'Firebase is not set up yet, so joining starts solo practice.';

// World
const renderer = new THREE.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a0507);
scene.fog = new THREE.Fog(0x1a0507, 25, 70);
const camera = new THREE.PerspectiveCamera(75, 1, .05, 100);
camera.rotation.order = 'YXZ';
scene.add(camera, new THREE.HemisphereLight(0xffffff, 0x555048, .9));
const sun = new THREE.DirectionalLight(0xffffff, .5); sun.position.set(5,10,3); scene.add(sun);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize); resize();

function box(w,h,d,color,x=0,y=0,z=0,parent=scene){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshLambertMaterial({color}));
  m.position.set(x,y,z); parent.add(m); return m;
}
box(40,1,40,0x2b2728,0,-.5,0);
const solids = [], walls = [];
// [x, z, width, depth, height]
[[0,-20,40,1,4],[0,20,40,1,4],[-20,0,1,40,4],[20,0,1,40,4],
 [0,0,6,1,2.5],[-9,-7,1,8,2.5],[9,7,1,8,2.5],[8,-9,6,1,2.5],[-8,9,6,1,2.5],
 [4,5,1.5,1.5,.7],[-4,-5,1.5,1.5,.7],[13,-2,2,2,1.4],[-13,2,2,2,1.4]
].forEach(([x,z,w,d,h]) => {
  walls.push(box(w,h,d,h<2?0x8c0f18:0x4a4446,x,h/2,z));
  solids.push({x,z,w,d,h});
});

// Test zones: red hurts, green heals
const zones = [{x:-8,z:0,color:0xff1020,change:-10},{x:8,z:0,color:0x20e060,change:10}];
zones.forEach(o=>{
  box(3,.04,3,o.color,o.x,.02,o.z);
  const glow=box(3,2,3,o.color,o.x,1,o.z);
  Object.assign(glow.material,{transparent:true,opacity:.14,depthWrite:false});
});
