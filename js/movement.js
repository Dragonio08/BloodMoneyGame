// Movement
const R=.35;
const overlaps = (s,x,z) => Math.abs(x-s.x)<s.w/2+R && Math.abs(z-s.z)<s.d/2+R;
const blocked = (x,z) => solids.some(s=>overlaps(s,x,z) && me.y<s.h-.01);
let noJump=false;
function move(dt){
  const on=locked();
  const f = on?(keys.KeyW?1:0)-(keys.KeyS?1:0):0, r = on?(keys.KeyD?1:0)-(keys.KeyA?1:0):0;
  me.cr = crouched ? 1 : 0;
  if(!keys.ShiftLeft&&!keys.ShiftRight) noSprint=false; // after firing, press Shift again to run
  sprinting = !noSprint && !me.cr && !aiming && !inspecting && f>0 && !!(keys.ShiftLeft||keys.ShiftRight);
  const speed = (me.cr?1.6:sprinting?5.4:aiming&&!holstered?2:3.3)/(Math.hypot(f,r)||1);
  const sin=Math.sin(me.ry), cos=Math.cos(me.ry), a=Math.min(1,dt*(ground?11:2));
  vx += ((r*cos-f*sin)*speed-vx)*a;
  vz += ((-r*sin-f*cos)*speed-vz)*a;
  if(!blocked(me.x+vx*dt,me.z)) me.x+=vx*dt; else vx=0;
  if(!blocked(me.x,me.z+vz*dt)) me.z+=vz*dt; else vz=0;
  if(!keys.Space) noJump=false; else if(aiming) noJump=true; // Space is breath-hold while aiming
  if(on&&keys.Space&&ground&&!me.cr&&!noJump){vy=5; ground=false}
  const prev=me.y, air=!ground; vy-=15*dt; me.y+=vy*dt;
  const floor = Math.max(0,...solids.filter(s=>overlaps(s,me.x,me.z)&&s.h<=prev+.01).map(s=>s.h));
  ground = me.y<=floor;
  if(ground){
    if(air&&vy<-2){land=Math.min(.18,-vy*.03); bang(.1,.08)}
    me.y=floor; vy=0;
  }
  // lean: Q left, E right, never through a wall
  let l = on&&!sprinting ? (keys.KeyE?1:0)-(keys.KeyQ?1:0) : 0;
  if(blocked(me.x+cos*l*.6, me.z-sin*l*.6)) l=0;
  lean += (l-lean)*Math.min(1,dt*9);
  return Math.hypot(vx,vz)>.6;
}
