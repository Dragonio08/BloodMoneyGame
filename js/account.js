// Accounts: Firebase email + password, a unique username, saved kills and deaths
let profile = null, busy = false;
const AUTH_ERRORS = {
  'auth/invalid-credential':'Wrong email or password.',
  'auth/email-already-in-use':'That email already has an account. Log in instead.',
  'auth/weak-password':'Use at least 6 characters for the password.',
  'auth/invalid-email':'That email address is not valid.',
  'auth/missing-password':'Enter your password.',
  'auth/operation-not-allowed':'Enable Email/Password sign-in in the Firebase console.'
};
const say = t => $('status').textContent = t;
const email = () => $('email').value.trim();
function show(ids){
  for(const id of ['email','password','name','login','register','forgot','who','room','join','logout'])
    $(id).hidden = !ids.includes(id);
}
function username(id='name'){
  const n = $(id).value.trim();
  if(!/^[A-Za-z0-9_]{3,14}$/.test(n)) throw new Error('Username: 3 to 14 letters, numbers or _.');
  return n;
}
async function claim(user, name){
  // the rules only allow writing a username nobody has taken
  try{ await db.ref('usernames/'+name.toLowerCase()).set(user.uid) }
  catch(e){ throw new Error('Could not save that username. It is probably taken.') }
  await db.ref('users/'+user.uid).update({name, kills:0, deaths:0});
}
function drawChip(){
  $('account').hidden = !profile;
  if(!profile) return $('panel').hidden = true;
  const pic = document.querySelector('.pic'), ok = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(profile.photo||'');
  pic.style.backgroundImage = ok ? `url(${profile.photo})` : '';
  pic.textContent = ok ? '' : profile.name[0].toUpperCase();
  $('chipname').textContent = profile.name;
}
async function rename(){
  const name = username('newname'), old = profile.name, user = firebase.auth().currentUser;
  if(name===old) return;
  const moved = name.toLowerCase()!==old.toLowerCase();
  if(moved){
    try{ await db.ref('usernames/'+name.toLowerCase()).set(user.uid) }
    catch(e){ throw new Error('Could not save that username. It is probably taken.') }
  }
  await db.ref(`users/${user.uid}/name`).set(name);
  if(moved) await db.ref('usernames/'+old.toLowerCase()).remove(); // frees the old name
  $('newname').value = '';
}
// crop to a square and shrink, so the picture fits in the database (no paid Storage needed)
async function savePhoto(file){
  let img;
  try{ img = await createImageBitmap(file) } catch(e){ throw new Error('That file is not a usable image.') }
  const c = document.createElement('canvas'), side = Math.min(img.width,img.height);
  c.width = c.height = 96;
  c.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,96,96);
  await db.ref(`users/${firebase.auth().currentUser.uid}/photo`).set(c.toDataURL('image/jpeg',.85));
}

async function refresh(){
  const user = firebase.auth().currentUser;
  profile = null; drawChip();
  if(!user && typeof applyTab==='function') applyTab('safehouse');
  if(!user) return show(['email','password','name','login','register','forgot']);
  profile = (await db.ref('users/'+user.uid).once('value')).val();
  if(!profile || !profile.name){
    profile = null; say('Choose a username to finish your account.');
    return show(['name','register','logout']);
  }
  $('who').textContent = `${profile.name}: ${profile.kills||0} kills, ${profile.deaths||0} deaths`;
  show(['who','room','join']);
  drawChip();
}
async function run(task){
  if(busy) return;
  busy = true; say('Working…');
  try{ say(''); await task(); await refresh() }
  catch(e){ say(AUTH_ERRORS[e.code] || e.message) }
  busy = false;
}

if(online){
  firebase.initializeApp(FIREBASE_CONFIG);
  db = firebase.database();
  // SESSION: stays logged in on reload, and each tab can use a different account
  const ready = firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
  show([]); say('Loading…');
  const stop = firebase.auth().onAuthStateChanged(()=>{stop(); ready.then(()=>{say(''); run(async()=>{})})});

  $('login').onclick = () => run(()=>firebase.auth().signInWithEmailAndPassword(email(), $('password').value));
  $('register').onclick = () => run(async()=>{
    const name = username();
    const user = firebase.auth().currentUser ||
      (await firebase.auth().createUserWithEmailAndPassword(email(), $('password').value)).user;
    try{ await claim(user, name) }
    catch(e){ await refresh(); throw e }
  });
  $('forgot').onclick = () => run(async()=>{
    await firebase.auth().sendPasswordResetEmail(email());
    say('If that email has an account, a reset link is on its way.');
  });
  $('logout').onclick = $('plogout').onclick = () => run(()=>firebase.auth().signOut());
  $('chip').onclick = () => {
    $('panel').hidden = !$('panel').hidden;
    $('chip').setAttribute('aria-expanded', !$('panel').hidden);
  };
  $('rename').onclick = () => run(rename);
  $('photo').onchange = e => {
    const file = e.target.files[0]; e.target.value = '';
    if(file) run(()=>savePhoto(file));
  };
} else show(['room','join']);
