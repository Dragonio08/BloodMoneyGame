// Each account's character is derived from its ID: assigned by the game, never chosen, always the same.
// Changing the length of any list below would reshuffle existing characters.
const FIRST = ['Federico','Simone','Luca','Lucio','Alessandro','Alberto','Aldo','Gianni','Giulio','Iacopo','Niko','Johnny','Massimo','Walter','Valentino'];
const LAST = ['Rossi','Arrighi','Barca','Alfieri','Bottero','De Luca','Cascio','Esposito','Gabelli','Lorenzi','Pedemonte','Percuoco','Salvidio','Veri'];
const SKINS = [0xf1cfae,0xd9a982,0xc08a62,0x96613f,0x63402b];
const EYES = [0x3b2314,0x2f6fb0,0x3f7a46,0x6b7178];
const HAIR_COLORS = [0x17100c,0x4a2c17,0x8a5a2b,0xc9a25a,0x77777a];
const HAIR_STYLES = ['short','long','mohawk','buzz','bald'];

function pick(list, key){
  let h = 2166136261;
  for(const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h>>>16), 2246822507); h ^= h>>>13;
  return list[(h>>>0) % list.length];
}
const character = id => ({
  name: pick(FIRST,id+'first')+' '+pick(LAST,id+'last'),
  skin: pick(SKINS,id+'skin'), eyes: pick(EYES,id+'eyes'),
  hair: pick(HAIR_STYLES,id+'hair'), hairColor: pick(HAIR_COLORS,id+'color')
});
let soloId = 'solo-'+Math.random().toString(36).slice(2);
try{ soloId = localStorage.getItem('soloId') || soloId; localStorage.setItem('soloId', soloId) }catch(e){}
// whose character to show: the logged-in account, or a saved local one in solo practice
const myId = () => !online ? soloId : profile ? firebase.auth().currentUser?.uid || '' : '';
