firebase.initializeApp(window.JASA_FIREBASE);
const A=firebase.auth(),db=p=>firebase.database().ref(p),$=i=>document.getElementById(i),rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let C,O={},U={},L={},P={},n=null,ac;
const login=(t='')=>{$('m').innerHTML=`<div class="c"><img src="icon-192.png" alt="jasa.in" width="96" height="96" style="display:block;margin:4px auto 12px;border-radius:20px"><label>Email</label><input id="e"><label>Sandi</label><input id="p" type="password"><button onclick="masuk()">Masuk</button><p>${t}</p></div>`};
window.masuk=()=>{ac=ac||new AudioContext();A.signInWithEmailAndPassword($('e').value.trim(),$('p').value).catch(()=>login('Email atau sandi salah'))};
window.keluar=()=>A.signOut().then(()=>location.reload());
const bunyi=()=>{if(!ac)return;const o=ac.createOscillator();o.frequency.value=900;o.connect(ac.destination);o.start();o.stop(ac.currentTime+.6)};
const draw=()=>{const o=Object.entries(O).sort((a,b)=>b[1].createdAt-a[1].createdAt),s=o.filter(([,x])=>x.status==='selesai'),ketik=$('t')?.value||'';
$('m').innerHTML=`<div class="c">${o.length} order · ${s.length} selesai<br>Omzet ${rp(s.reduce((t,[,x])=>t+x.price,0))}<br>Komisi ${rp(s.reduce((t,[,x])=>t+Math.round(x.price*komisi(x)/100),0))}<br>${teksBagi(o.map(e=>e[1]))}<br><button onclick="keluar()">Keluar</button></div><h3>Order</h3>`+
o.map(([id,x])=>{const p=P[id]||{};return `<div class="c"><b>${esc(x.service)}</b> · ${esc(x.status)}<br>${esc(x.area)} · ${rp(x.price)} · ${esc(x.sched)}<br>${esc(p.client)} (${esc(p.hp)})<br>${esc(p.addr)}<br>${esc(p.note)}<br>Mitra: ${esc(x.mitra||'-')}<br>${x.status==='menunggu'?(isOjek(x)?`<button onclick="tarif('${esc(id)}')">${x.tarifOk?'Ubah':'Set'} tarif</button>`:'')+`<button onclick="tunjuk('${esc(id)}')">Tunjuk Mitra</button>`+`<button onclick="batal('${esc(id)}')">Batalkan</button>`:''}</div>`}).join('')+
`<h3>Mitra cabang</h3><div class="c">${Object.values(U).map(m=>`${esc(m.name)} · ${esc(m.hp)} · ${esc(m.status)}${m.driver?' · driver':''}`).join('<br>')||'Belum ada'}</div><h3>Pesan ke pusat</h3><div class="c">${Object.values(L).map(m=>`<p><b>${esc(m.dari)}:</b> ${esc(m.text)}</p>`).join('')}<input id="t"><button onclick="kirim()">Kirim</button></div>`;$('t').value=ketik};
const gagal=()=>alert('Ditolak server. Pastikan aturan database terbaru sudah dipublikasikan.');
window.tarif=id=>{const v=Number(prompt('Tarif total (angka saja)',O[id].price));if(Number.isInteger(v)&&v>0)db('orders/'+id).update({price:v,tarifOk:true}).catch(gagal)};
window.batal=id=>{if(confirm('Batalkan order ini?'))db('orders/'+id).update({status:'dibatalkan'}).catch(gagal)};
window.kirim=()=>{const text=$('t').value.trim();if(!text)return;$('t').value='';db('laporan/'+C).push().set({dari:'Cabang',text,at:Date.now()}).catch(gagal)};
A.setPersistence('session').then(()=>A.onAuthStateChanged(async u=>{if(!u)return login();
 C=(await db('cabang_admin/'+u.uid).once('value')).val();if(!C){await A.signOut();return login('Akun ini bukan kepala cabang')}
 db('orders').orderByChild('cabang').equalTo(C).on('value',async s=>{O=s.val()||{};await Promise.all(Object.keys(O).map(async id=>{if(!P[id])try{P[id]=(await db('private/'+id).once('value')).val()}catch(e){}}));const k=Object.keys(O);if(n&&k.some(i=>!n.has(i)))bunyi();n=new Set(k);draw()},gagal);
 db('users').orderByChild('cabang').equalTo(C).on('value',s=>{U=s.val()||{};draw()},gagal);
 db('laporan/'+C).on('value',s=>{L=s.val()||{};draw()},gagal)}));
window.tunjuk=id=>{const x=O[id];if(isOjek(x)&&!x.tarifOk)return alert('Set tarif ojek dulu');
 const kerja=u=>Object.values(O).filter(o=>o.mitraId===u&&o.status==='diproses').length;
 const l=Object.entries(U).filter(([u,m])=>m.status==='active'&&(!isOjek(x)||m.driver===true)).map(([u,m])=>({u,m,c:isOjek(x)||m.skill===x.service,n:kerja(u)})).sort((a,b)=>b.c-a.c||a.n-b.n);
 const bg=document.createElement('div'),box=document.createElement('div');bg.style.cssText='position:fixed;inset:0;background:#000b;overflow:auto;padding:16px';box.className='c';box.textContent=l.length?'Pilih mitra':'Belum ada mitra cabang yang sesuai';
 const tombol=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;text-align:left;margin:8px 0';b.onclick=f;box.append(b)};
 for(const {u,m,c,n} of l)tombol(`${m.name} · ${c?'sesuai keahlian':'keahlian: '+(m.skill||'-')} · ${n?n+' order berjalan':'sedang kosong'}`,()=>{bg.remove();if(O[id]?.status!=='menunggu')return alert('Order sudah diambil atau dibatalkan');db('orders/'+id).update({mitraId:u,mitra:m.name,mitraHp:m.hp,status:'diproses'}).catch(gagal)});
 tombol('Tutup',()=>bg.remove());bg.append(box);document.body.append(bg)};
