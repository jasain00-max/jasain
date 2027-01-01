(()=>{const C=window.JASA_FIREBASE;if(!C||C.apiKey.startsWith('ISI')){if(!['','localhost','127.0.0.1'].includes(location.hostname)){addEventListener('DOMContentLoaded',()=>document.body.textContent='Aplikasi belum dikonfigurasi (isi firebase-config.js).');}return}
if(!window.firebase){document.body.textContent='Gagal memuat layanan. Periksa internet lalu muat ulang.';throw 0}
JASA.firebaseConfig=C;Object.assign(JASA.n8n,window.JASA_N8N||{});firebase.initializeApp(C);
const A=firebase.auth(),D=firebase.database(),R=p=>D.ref(p),val=async q=>(await q.once('value')).val();
let cur=null,isAdmin=false;const subs={};
// Data order/user ditulis pengguna: netralkan karakter HTML sebelum ditampilkan
const MAP={'<':'‹','>':'›','"':'”',"'":'’','`':'’','&':'＆','\\':'/'};
const safe=v=>typeof v==='string'?v.replace(/[<>"'`&\\]/g,c=>MAP[c]):Array.isArray(v)?v.map(safe):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[safe(k),safe(x)])):v;
const mail=v=>{v=String(v).trim().toLowerCase();return v.includes('@')?v:JASA.normHp(v)+'@hp.jasa.in'};
async function load(u){cur=null;isAdmin=false;if(!u)return;
 try{isAdmin=await val(R('admin_uid'))===u.uid}catch(e){}
 if(!isAdmin){const p=await val(R('users/'+u.uid));if(p)cur={...safe(p),id:u.uid}}}
const ready=A.setPersistence('session').then(()=>new Promise(ok=>{const off=A.onAuthStateChanged(async u=>{off();try{const c=await val(R('catalog'));if(c)JASA.tarif=Object.values(c);const wa=await val(R('settings/adminWa')).catch(()=>null);if(/^[\d+ -]{9,18}$/.test(wa||'')){JASA.cp.wa=wa;JASA.cp.waIntl=JASA.normHp(wa)}await load(u)}catch(e){console.error(e)}ok()})}));
Auth.current=()=>cur;
Auth.signup=async x=>{const idn=String(x.identifier).trim();if(!/^\S+@\S+\.\S+$/.test(idn)&&!/^(\+?62|0)8[\d -]{7,15}$/.test(idn))throw'Email / nomor HP tidak valid';
 const hp=String(x.hp||'').replace(/\D/g,'');if(!/^(0|62)8\d{7,12}$/.test(hp))throw'Nomor WhatsApp aktif wajib diisi';
 let u;try{u=(await A.createUserWithEmailAndPassword(mail(x.identifier),x.password)).user}catch(e){throw e.code==='auth/email-already-in-use'?'Nomor/email sudah terdaftar':e.code==='auth/weak-password'?'Sandi terlalu lemah':'Pendaftaran gagal: '+e.code}
 try{if(x.role==='mitra')await R('kyc/'+u.uid).set({ktp:x.ktp,selfie:x.selfie});await R('users/'+u.uid).set({role:x.role,name:x.name.replace(/[<>"'`\\]/g,''),identifier:x.identifier.trim(),hp,status:x.role==='mitra'?'pending':'active',skill:x.skill||'',area:x.area||'',createdAt:Date.now()})}catch(e){await u.delete();throw'Profil gagal disimpan'}
 await A.signOut()};
Auth.login=async(i,p,role)=>{await ready;try{await load((await A.signInWithEmailAndPassword(mail(i),p)).user)}catch(e){throw'Email/HP atau sandi salah'}
 let err=!cur||cur.role!==role?'Akun ini bukan akun '+role:role==='mitra'&&cur.status!=='active'?'Akun mitra belum disetujui OPS':'';
 if(err){await A.signOut();cur=null;throw err}return cur};
Auth.logout=async()=>{await A.signOut();sessionStorage.clear();location.reload()};
const queries=()=>{const o=R('orders');if(isAdmin)return[o];if(!cur)return[];
 if(cur.role==='client')return[o.orderByChild('uid').equalTo(cur.id)];
 return[o.orderByChild('mitraId').equalTo(cur.id),o.orderByChild('status').equalTo('menunggu')]};
const cache={};
const withPrivate=async o=>{if(isAdmin){const a=await val(R('private'))||{};for(const k in o)Object.assign(o[k],safe(a[k]||{}));return o}
 await Promise.all(Object.entries(o).map(async([k,x])=>{if(!cur||(x.uid!==cur.id&&x.mitraId!==cur.id))return;try{cache[k]=cache[k]||await val(R('private/'+k));Object.assign(x,safe(cache[k]||{}))}catch(e){}}));return o};
Store.get=async p=>{await ready;if(p==='orders')return withPrivate(safe(Object.assign({},...await Promise.all(queries().map(val)))));
 let v=await val(R(p));if(p==='users')v=safe(v);if(p==='users'&&v)for(const k in v)v[k].id=k;return p==='audit'?Object.values(v||{}).reverse():v};
Store.set=(p,v)=>R(p).set(p==='catalog'?Object.fromEntries(v.map(t=>[t.id,t])):v);
Store.patch=(p,v)=>R(p).update(v).catch(e=>{JASA.toast('Ditolak server');throw e});
Store.push=async(p,o)=>{const id='SPK-'+R(p).push().key.slice(-8).replace(/[^\w]/g,'x');const t=JASA.tarif.find(t=>t.name===o.service);
 const {client='',hp='',addr='',note='',...pub}=o,no=e=>{JASA.toast('Order ditolak server');throw e};
 await R(p+'/'+id).set({...pub,id,svcId:t?t.id:'',cabang:cabangOf(pub.area)}).catch(no);
 await R('private/'+id).set({client,hp,addr,note}).catch(async e=>{await R(p+'/'+id).update({status:'dibatalkan'});no(e)});return id};
Store.subscribe=async(p,cb)=>{await ready;(subs[p]||[]).forEach(f=>f());const qs=p==='orders'?queries():[R(p)],part=[];
 let n=0;subs[p]=qs.map((q,i)=>{const h=q.on('value',async s=>{part[i]=s.val();const v=Object.assign({},...part),m=++n;if(p!=='orders')return cb(v);const w=await withPrivate(safe(v));if(m===n)cb(w)});return()=>q.off('value',h)})};
JASA.log=async(ev,actor)=>{if(isAdmin)await R('audit').push({ev,actor,at:Date.now()})};
addEventListener('DOMContentLoaded',async()=>{const ops=typeof gate==='function',office=!!document.getElementById('hud');
 if(ops){sessionStorage.removeItem('jasain_admin');
  window.gate=()=>{app.innerHTML=JASA.header('jasa.in OPS','Khusus 1 Admin Pusat')+`<div class="wrap" style="max-width:420px"><div class="card">${JASA.logo(80)}<label>Username</label><input id="ae"><label>Sandi</label><input id="ap" type="password"><button class="btn p" onclick="login()">Masuk</button></div></div>`+JASA.footer()};
  window.login=async()=>{if(document.getElementById('ae').value.trim().toLowerCase()!=='admin1')return JASA.toast('Akses ditolak');try{await load((await A.signInWithEmailAndPassword(JASA.admin.email,document.getElementById('ap').value)).user)}catch(e){return JASA.toast('Akses ditolak')}
   if(!isAdmin){await A.signOut();return JASA.toast('Akses ditolak')}
   if(!await val(R('catalog')))await Store.set('catalog',JASA.tarif);
   sessionStorage.setItem('jasain_admin','1');admin={name:'Admin Pusat'};await JASA.log('LOGIN-OPS','Admin');panel()};
  window.logoutOps=async()=>{await A.signOut();sessionStorage.clear();location.reload()};
  window.saveSet=async()=>{const g=i=>document.getElementById(i).value.trim();try{if(g('pin'))await A.currentUser.updatePassword(g('pin'));await R('settings').update({adminWa:g('wa')});JASA.toast('Tersimpan')}catch(e){JASA.toast('Gagal: masuk ulang lalu coba lagi')}};
  gate()}
 await ready;
 if(ops&&isAdmin){sessionStorage.setItem('jasain_admin','1');admin={name:'Admin Pusat'};panel()}
 else if(office&&!isAdmin&&sessionStorage.getItem('jasain_admin')==='1'){sessionStorage.removeItem('jasain_admin');location.reload()}
 else if(!ops&&!office)boot();
 const m=document.getElementById('modechip');if(m)m.textContent='Online'});
})();
