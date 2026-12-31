// Bunyi + getar untuk order masuk dan order selesai (aktif selama aplikasi terbuka)
(()=>{if(!window.firebase||!firebase.apps.length)return;
let ac,offs=[],timer,u0=null;
const buka=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()};
addEventListener('pointerdown',buka);addEventListener('keydown',buka);
const bunyi=jenis=>{const nada=jenis==='baru'?[880,1175,880,1175]:[523,659,784];
 if(navigator.vibrate)navigator.vibrate(jenis==='baru'?[300,150,300]:[150]);
 if(!ac)return;nada.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.22;o.frequency.value=f;g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})};
const kabar=(jenis,teks)=>{bunyi(jenis);JASA.toast(teks)};
const pantau=(q,cek)=>{let lama=null;const h=q.on('value',s=>{const v=s.val()||{};if(lama)for(const [id,x] of Object.entries(v))cek(x,lama[id]);lama=v},()=>{});offs.push(()=>q.off('value',h))};
const masuk=(x,l)=>{if(x.status==='menunggu'&&(u0?bolehAmbil(x,u0)&&(!l||!bolehAmbil(l,u0)):!l))kabar('baru','🔔 Order baru: '+String(x.service).replace(/[<>&"']/g,''))};
const selesai=(x,l)=>{if(l&&l.status!=='selesai'&&x.status==='selesai')kabar('selesai','✅ Order selesai')};
firebase.auth().onAuthStateChanged(async u=>{offs.forEach(f=>f());offs=[];u0=null;clearInterval(timer);if(!u)return;
 const db=firebase.database(),o=db.ref('orders');
 try{if((await db.ref('admin_uid').once('value')).val()===u.uid)return pantau(o,(x,l)=>{masuk(x,l);selesai(x,l)});
  const p=(await db.ref('users/'+u.uid).once('value')).val();if(!p||p.role!=='mitra'||p.status!=='active')return;u0=p;
  pantau(o.orderByChild('status').equalTo('menunggu'),masuk);pantau(o.orderByChild('mitraId').equalTo(u.uid),selesai)}catch(e){}});
const b=document.createElement('button');b.textContent='🔔 Tes bunyi';b.className='btn g';b.style.cssText='position:fixed;left:12px;bottom:12px;z-index:50';
b.onclick=()=>{buka();bunyi('baru')};document.body.append(b)})();
