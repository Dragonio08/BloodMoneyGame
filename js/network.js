// Networking
const state = () => ({name:me.name, x:+me.x.toFixed(2), y:+me.y.toFixed(2), z:+me.z.toFixed(2), ry:+me.ry.toFixed(2), hp:me.hp, shot:me.shot, cr:me.cr, ln:+lean.toFixed(1), h:holstered?1:0});
function publish(){
  if(!room) return;
  const s = state(), j = JSON.stringify(s);
  if(j!==lastSent){lastSent=j; room.child('players/'+uid).update(s)}
}
async function connect(code){
  uid = firebase.auth().currentUser.uid;
  const r = db.ref('rooms/'+code), mine = r.child('players/'+uid), hits = r.child('hits/'+uid);
  if((await mine.child('name').once('value')).exists()) throw new Error('This account is already in that room.');
  await mine.onDisconnect().remove(); await hits.onDisconnect().remove();
  await hits.remove();
  await mine.set({...state(), kills:0});
  room = r;
  let counted = 0; // copy new room kills into the account's lifetime total
  mine.child('kills').on('value', s=>{
    const n = s.val()||0;
    if(n>counted){const d=n-counted; counted=n; db.ref(`users/${uid}/kills`).transaction(k=>(k||0)+d)}
  });
  r.child('players').on('value', s=>syncPlayers(s.val()||{}), e=>note(e.message));
  hits.on('child_added', s=>{const h=s.val(); s.ref.remove(); hurt(h)});
}
function hurt(h){
  if(me.hp<=0) return;
  me.hp = Math.max(0, me.hp-h.dmg);
  $('hurt').style.opacity=1; setTimeout(()=>$('hurt').style.opacity=0,150);
  if(!me.hp){
    note('You died. Respawning…');
    if(room) db.ref(`users/${uid}/deaths`).transaction(k=>(k||0)+1);
    if(h.from && room) room.child(`players/${h.from}/kills`).transaction(k=>(k||0)+1);
    setTimeout(()=>{spawn();publish()},3000); // also works in solo practice
  }
  publish();
}
