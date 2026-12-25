const gun = new THREE.Group(), slide = new THREE.Group(), left = new THREE.Group();
const SKIN=0xc98f6b, SLEEVE=0x161214, METAL=0xb4b6bc;
const barrel = new THREE.Group();
box(.092,.072,.25,METAL,0,.018,-.125,barrel); box(.055,.022,.25,METAL,0,.056,-.125,barrel);
box(.045,.045,.012,0x08080a,0,.018,-.252,barrel); box(.02,.025,.03,0x111111,0,.065,-.22,barrel);
box(.1,.078,.21,METAL,0,.018,.107,slide); box(.06,.014,.21,0x9a9ca2,0,.058,.107,slide);
for(const z of [.14,.16,.18]) box(.104,.06,.008,0x55565c,0,.02,z,slide);
box(.016,.025,.03,0x111111,-.022,.065,.18,slide); box(.016,.025,.03,0x111111,.022,.065,.18,slide);
box(.03,.05,.035,0x55565c,0,.035,.23,barrel); // hammer
const frame = box(.086,.055,.42,0x8d8f96,0,-.042,-.01,gun);
box(.025,.012,.11,0x8d8f96,0,-.125,.02,barrel); box(.025,.07,.012,0x8d8f96,0,-.092,-.035,barrel);
box(.018,.045,.012,0x222226,0,-.085,.04,barrel); // trigger
gun.add(barrel);
const gripPart = box(.082,.17,.105,0x141214,0,-.135,.12,gun); gripPart.rotation.x=-.2;
const mag = box(.055,.17,.07,0x8a8b90,0,-.145,.125,gun);
const flash = box(.08,.08,.08,0xffd060,0,.02,-.27,gun); flash.visible=false;
function limb(parent,x,y,z,rx,ry){const m=box(.11,.11,.5,SLEEVE,x,y,z,parent); m.rotation.set(rx,ry,0)}
box(.11,.11,.12,SKIN,.025,-.13,.15,gun); box(.03,.035,.13,SKIN,.045,-.05,.05,gun);
limb(gun,.09,-.23,.45,.3,.25);
box(.1,.09,.12,SKIN,0,0,0,left); box(.03,.035,.12,SKIN,.04,.05,-.04,left);
limb(left,-.14,-.1,.3,.3,-.5);
const REST=[-.06,-.17,.11];
left.position.set(...REST); gun.add(slide,left);
gun.position.set(.2,-.2,-.5); const pivot = new THREE.Group(); camera.add(pivot); pivot.add(gun);
// Aim sway in radians: the pivot turns the sights, and bullets follow them
const SWAY = {hipStill:.0075, hipMove:.042, adsStill:.0065, adsMove:.025};
let bobW=0, breath=0, calm=0, swayAmp=0, swayTime=0;

// Keyframes: [[time, ...values]]
function kf(p,k){
  let i=1; while(i<k.length-1 && p>k[i][0]) i++;
  const a=k[i-1], b=k[i], t=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0])));
  return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t*t*(3-2*t));
}
let check=0, aiming=false, holstered=false, ads=0, hol=0, swayX=0, swayY=0, lean=0, punch=0, land=0, kick=0, bob=0, sprinting=false, eye=1.55, dur=0, prevP=0;
function animateGun(dt,moving){
  const p = reloading ? 1-reloading/dur : racking ? 1-racking/.55 : 0;
  kick=Math.max(0,kick-dt*4.5);
  // bob is the stride phase: one footfall every half turn
  const step=Math.floor(bob/Math.PI), walking=moving&&ground;
  if(walking) bob+=dt*(sprinting?8.6:me.cr?4.5:6.2);
  if(walking&&step!==Math.floor(bob/Math.PI)) bang(me.cr?.012:sprinting?.07:.035,.05);
  bobW+=((walking?1:0)-bobW)*Math.min(1,dt*8); // fades in and out with your steps
  breath+=dt*1.7;
  const aim = aiming&&!reloading&&!inspecting&&!sprinting&&!holstered;
  // holding Space while aiming slowly steadies you; letting go loses it quickly
  calm = Math.max(0,Math.min(1, calm+(aim&&keys.Space ? dt/2 : -dt*2)));
  ads+=((aim?1:0)-ads)*Math.min(1,dt*12);
  hol+=((holstered?1:0)-hol)*Math.min(1,dt*9);
  swayX*=Math.exp(-dt*10); swayY*=Math.exp(-dt*10);
  let tilt=0, roll=0, hand=REST, back=me.lock?.07:kick*.085;
  mag.position.set(0,-.145,.125); mag.visible=true;
  if(reloading){
    [tilt,roll]=kf(p,[[0,0,0],[.12,.25,.55],[.8,.25,.55],[1,0,0]]);
    hand=kf(p,[[0,...REST],[.3,-.3,-.75,.2],[.4,-.3,-.75,.2],[.56,-.03,-.34,.14],[.66,-.02,-.24,.125],
      [1,...REST]]);
    if(p>.12 && p<.4){const t=(p-.12)/.28; mag.position.y-=t*t*1.4; mag.visible=p<.38}
    else if(p>=.4 && p<.66) mag.position.set(hand[0]+.02,hand[1]+.095,hand[2]);
    const crossed = t=>prevP<t && p>=t;
    if(crossed(.13)) bang(.08,.03);
    if(crossed(.66)) bang(.16,.04);
  }
  if(racking){
    hand=kf(p,[[0,...REST],[.35,-.07,.06,.14],[.65,-.07,.06,.24],[1,...REST]]);
    roll=.25;
    const from=me.lock?.07:0;
    back = p<.35 ? from : p<.65 ? from+(p-.35)/.3*(.095-from) : p<.72 ? .095 : 0;
    if(prevP<.4&&p>=.4) bang(.12,.04);
    if(prevP<.72&&p>=.72) bang(.22,.06);
  }
  check+=((inspecting?1:0)-check)*Math.min(1,dt*10);
  if(check>.01){
    const out=[-.18,-.02,.12];
    hand=REST.map((v,i)=>v+(out[i]-v)*check);
    const base=[0,-.145,.125], held=[out[0]+.02,out[1]+.095,out[2]];
    mag.position.set(...base.map((v,i)=>v+(held[i]-v)*check));
    roll=.3*check;
  }
  $('count').textContent = inspecting&&check>.8 ? me.mag : '';
  const speed=Math.min(1.5, Math.hypot(vx,vz)/3.3);
  const still = SWAY.hipStill+(SWAY.adsStill-SWAY.hipStill)*ads;
  const walk = SWAY.hipMove+(SWAY.adsMove-SWAY.hipMove)*ads;
  const target = (still+(walk-still)*speed+(ground?0:.025))*(me.cr?.6:1)*(1-calm*.9);
  swayAmp += (target-swayAmp)*Math.min(1,dt*(target>swayAmp?8:3)); // slower to settle than to shake
  swayTime += dt*(1+speed*2);
  pivot.rotation.y = (Math.sin(swayTime*1.3)+Math.sin(swayTime*2.9)*.35)*swayAmp;
  pivot.rotation.x = Math.sin(swayTime*1.9+1)*swayAmp*.8;
  // footfall bob: a sharp dip on each step, weight shifting from foot to foot
  const side=Math.sin(bob), dip=Math.abs(side)-.64;
  const amp=bobW*(sprinting?.046:me.cr?.015:.026), steady=1-calm*.9;
  pivot.position.set(side*amp*(1-ads), (dip*amp*1.3+Math.sin(breath)*.005)*(1-ads), 0);
  pivot.rotation.z = side*amp*.9*(1-ads);
  // while aiming the bob turns the sights instead, so bullets still follow them
  pivot.rotation.y += side*bobW*.011*ads*steady;
  pivot.rotation.x += dip*bobW*.014*ads*steady;
  prevP=p;
  left.position.set(...hand); slide.position.z=back;
  const run = sprinting&&!reloading, k=Math.min(1,dt*10);
  const to=(o,key,v)=>o[key]+=(v-o[key])*k;
  gun.position.y+=camera.userData.drop||0;
  const mix=(a,b)=>a+(b-a)*ads, free=1-ads;
  to(gun.position,'x',mix(reloading?.1:run?.24:.2, 0)+swayX*free);
  to(gun.position,'y',mix(reloading?-.14:run?-.3:-.2, -.077)+swayY*free);
  to(gun.rotation,'x',tilt+(run?-.55:0));
  to(gun.rotation,'y',run?.6:reloading?.2:0);
  to(gun.rotation,'z',roll);
  // applied after smoothing, so recoil and holstering stay crisp
  gun.position.z=mix(-.5,-.45)+kick*.11;
  gun.rotation.x+=kick*kick*.22; // heavy muzzle climb
  camera.userData.drop=hol*hol*.6;
  gun.position.y-=camera.userData.drop;
  gun.visible = me.hp>0 && hol<.95;
}
