// Networking
const state = () => ({name:me.name, x:+me.x.toFixed(2), y:+me.y.toFixed(2), z:+me.z.toFixed(2), ry:+me.ry.toFixed(2), hp:me.hp, shot:me.shot, cr:me.cr, ln:+lean.toFixed(1), h:holstered?1:0});
function publish(){
  if(!room) return;
  const s = state(), j = JSON.stringify(s);
  if(j!==lastSent){lastSent=j; room.child('players/'+uid).update(s)}
}
async function connect(code){
  if(!firebase.apps.length){firebase.initializeApp(FIREBASE_CONFIG); db=firebase.database()}
  // No persistence: each tab is its own player, so you can test with two tabs.
  await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
  uid = (await firebase.auth().signInAnonymously()).user.uid;
  const r = db.ref('rooms/'+code), mine = r.child('players/'+uid), hits = r.child('hits/'+uid);
  await mine.onDisconnect().remove(); await hits.onDisconnect().remove();
  await hits.remove();
  await mine.set({...state(), kills:0});
  room = r;
  r.child('players').on('value', s=>syncPlayers(s.val()||{}), e=>note(e.message));
  hits.on('child_added', s=>{const h=s.val(); s.ref.remove(); hurt(h)});
}
function hurt(h){
  if(me.hp<=0) return;
  me.hp = Math.max(0, me.hp-h.dmg);
  $('hurt').style.opacity=1; setTimeout(()=>$('hurt').style.opacity=0,150);
  if(!me.hp){
    note('You died. Respawning…');
    if(h.from && room) room.child(`players/${h.from}/kills`).transaction(k=>(k||0)+1);
    setTimeout(()=>{spawn();publish()},3000); // also works in solo practice
  }
  publish();
}
