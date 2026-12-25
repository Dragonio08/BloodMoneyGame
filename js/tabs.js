// Main menu tabs: Safehouse, Equipment, ID
let tab = 'safehouse', snapper;

// render a model once and copy the picture into a 2D canvas
function snapshot(model, canvas, from, at){
  snapper = snapper || new THREE.WebGLRenderer({antialias:true, alpha:true});
  snapper.setSize(canvas.width, canvas.height, false);
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, canvas.width/canvas.height, .05, 10);
  const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(2,3,2);
  s.add(model, sun, new THREE.HemisphereLight(0xffffff, 0x444040, .8));
  c.position.set(...from); c.lookAt(...at);
  snapper.render(s, c);
  const g = canvas.getContext('2d');
  g.clearRect(0,0,canvas.width,canvas.height); g.drawImage(snapper.domElement,0,0);
}
function drawWeapon(){
  const model = new THREE.Group();
  for(const part of [slide, frame, gripPart, mag, barrel]) model.add(part.clone());
  model.children[0].position.set(0,0,0); model.children[3].position.set(0,-.145,.125);
  snapshot(model, $('gunshot'), [1.1,0,0], [0,-.05,0]);
}
function drawMugshot(){
  const id = myId();
  if(!id){ $('face').getContext('2d').clearRect(0,0,360,440); $('placard').textContent='Log in to see your character'; return }
  const person = makeAvatar(id);
  person.children.forEach((part,i)=>part.visible = i<2); // body and head only, no gun or arms
  person.rotation.y = Math.PI;
  snapshot(person, $('face'), [0,1.47,2], [0,1.47,0]);
  $('placard').textContent = character(id).name;
}
let switching = false;
function showTab(name){
  if(name===tab || switching) return;
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return applyTab(name);
  switching = true;
  const timing = {duration:750, easing:'ease-in-out'};
  $('wipe').animate([{transform:'translateX(100%)'},{transform:'translateX(0)',offset:.45},
    {transform:'translateX(0)',offset:.55},{transform:'translateX(-100%)'}], timing);
  $('dim').animate([{opacity:0},{opacity:.75,offset:.45},{opacity:.75,offset:.55},{opacity:0}], timing);
  setTimeout(()=>applyTab(name), 375); // swap while the screen is covered
  setTimeout(()=>switching=false, 750);
}
function applyTab(name){
  tab = name;
  for(const t of ['safehouse','equipment','id']) $('tab-'+t).setAttribute('aria-selected', t===name);
  $('lobby').hidden = name!=='safehouse';
  $('equipment').hidden = name!=='equipment';
  $('idcard').hidden = name!=='id';
  if(name==='equipment') drawWeapon();
  if(name==='id') drawMugshot();
}
for(const t of ['safehouse','equipment','id']) $('tab-'+t).onclick = () => showTab(t);
