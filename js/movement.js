// Movement
const R=.35;
const overlaps = (s,x,z) => Math.abs(x-s.x)<s.w/2+R && Math.abs(z-s.z)<s.d/2+R;
const blocked = (x,z) => solids.some(s=>overlaps(s,x,z) && me.y<s.h-.01);
function move(dt){
  const f = (keys.KeyW?1:0)-(keys.KeyS?1:0), r = (keys.KeyD?1:0)-(keys.KeyA?1:0);
  me.cr = keys.KeyC ? 1 : 0;
  sprinting = !me.cr && f>0 && !!(keys.ShiftLeft||keys.ShiftRight);
  const k = (me.cr?1.6:sprinting?5.4:3.2)*dt/(Math.hypot(f,r)||1), sin=Math.sin(me.ry), cos=Math.cos(me.ry);
  const nx = me.x+(r*cos-f*sin)*k, nz = me.z+(-r*sin-f*cos)*k;
  if(!blocked(nx,me.z)) me.x=nx;
  if(!blocked(me.x,nz)) me.z=nz;
  if(keys.Space&&ground&&!me.cr){vy=5; ground=false}
  const prev=me.y; vy-=15*dt; me.y+=vy*dt;
  const floor = Math.max(0,...solids.filter(s=>overlaps(s,me.x,me.z)&&s.h<=prev+.01).map(s=>s.h));
  ground = me.y<=floor;
  if(ground){me.y=floor; vy=0}
  return !!(f||r);
}
