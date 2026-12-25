const gun = new THREE.Group(), slide = new THREE.Group(), left = new THREE.Group();
const SKIN=0xc98f6b, SLEEVE=0x161214, METAL=0x55565c;
box(.085,.065,.42,METAL,0,.02,0,slide); box(.02,.025,.03,0x111111,0,.065,-.18,slide); box(.06,.025,.03,0x111111,0,.065,.18,slide);
box(.075,.05,.34,0x1d1b1d,0,-.035,0,gun);
box(.078,.17,.095,0x5a1014,0,-.13,.12,gun).rotation.x=-.2;
const mag = box(.055,.17,.07,0x8a8b90,0,-.145,.125,gun);
const flash = box(.08,.08,.08,0xffd060,0,.02,-.27,gun); flash.visible=false;
function limb(parent,x,y,z,rx,ry){const m=box(.11,.11,.5,SLEEVE,x,y,z,parent); m.rotation.set(rx,ry,0)}
box(.11,.11,.12,SKIN,.025,-.13,.15,gun); box(.03,.035,.13,SKIN,.045,-.05,.05,gun);
limb(gun,.09,-.23,.45,.3,.25);
box(.1,.09,.12,SKIN,0,0,0,left); box(.03,.035,.12,SKIN,.04,.05,-.04,left);
limb(left,-.14,-.1,.3,.3,-.5);
const REST=[-.06,-.17,.11];
left.position.set(...REST); gun.add(slide,left);
gun.position.set(.2,-.2,-.5); camera.add(gun);

// Keyframes: [[time, ...values]]
function kf(p,k){
  let i=1; while(i<k.length-1 && p>k[i][0]) i++;
  const a=k[i-1], b=k[i], t=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0])));
  return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t*t*(3-2*t));
}
let kick=0, bob=0, sprinting=false, eye=1.55, dur=0, empty=false, prevP=0;
function animateGun(dt,moving){
  const p = reloading ? 1-reloading/dur : 0;
  kick=Math.max(0,kick-dt*7);
  if(moving&&ground) bob+=dt*(sprinting?13:8);
  const amp = moving ? (sprinting?.025:.009) : 0;
  let tilt=0, roll=0, hand=REST, back=me.chamber?kick*.08:.07;
  mag.position.set(0,-.145,.125); mag.visible=true;
  if(reloading){
    [tilt,roll]=kf(p,[[0,0,0],[.12,.25,.55],[.8,.25,.55],[1,0,0]]);
    hand=kf(p,[[0,...REST],[.3,-.3,-.75,.2],[.4,-.3,-.75,.2],[.56,-.03,-.34,.14],[.66,-.02,-.24,.125],
      ...(empty?[[.76,-.07,.06,.14],[.86,-.07,.06,.24],[1,...REST]]:[[1,...REST]])]);
    if(p>.12 && p<.4){const t=(p-.12)/.28; mag.position.y-=t*t*1.4; mag.visible=p<.38}
    else if(p>=.4 && p<.66) mag.position.set(hand[0]+.02,hand[1]+.095,hand[2]);
    if(empty) back = p<.76 ? .07 : p<.86 ? .07+(p-.76)*.3 : 0;
    const crossed = t=>prevP<t && p>=t;
    if(crossed(.13)) bang(.08,.03);
    if(crossed(.66)) bang(.16,.04);
    if(empty&&crossed(.86)) bang(.2,.06);
  }
  prevP=p;
  left.position.set(...hand); slide.position.z=back;
  const run = sprinting&&!reloading, k=Math.min(1,dt*10);
  const to=(o,key,v)=>o[key]+=(v-o[key])*k;
  to(gun.position,'x',(reloading?.1:run?.24:.2)+Math.cos(bob/2)*amp);
  to(gun.position,'y',(reloading?-.14:run?-.3:-.2)+Math.sin(bob)*amp);
  to(gun.rotation,'x',tilt+(run?-.55:0)+kick*.35);
  to(gun.rotation,'y',run?.6:reloading?.2:0);
  to(gun.rotation,'z',roll);
  gun.position.z=-.5+kick*.06;
}
