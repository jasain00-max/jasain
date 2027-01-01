// Keuangan, cek KTP, reset sandi
const base=render;
render=async()=>{if(tab!=='keuangan')return base();
 const o=Object.values(await Store.get('orders')||{}).filter(x=>x.status==='selesai'),beres=(await Store.get('ext')||{}).payout||{},pct=Number(window.JASA_KOMISI)||0;
 let hutang=0,tagih=0,untung=0;
 const rows=o.map(x=>{const k=Math.round(x.price*komisi(x)/100),on=x.payStatus==='LUNAS',n=on?x.price-k:k,ref=x.payStatus==='REFUND';
  if(!ref){untung+=k;if(!beres[x.id])on?hutang+=n:tagih+=n}
  return `<tr><td>${x.id}</td><td>${x.mitra||'-'}</td><td>${JASA.rp(x.price)}</td><td>${ref?'Refund':(on?'Transfer ke mitra ':'Tagih komisi (tunai) ')+JASA.rp(n)}</td><td>${ref?'-':beres[x.id]?'Beres':`<button class="btn p" onclick="lunas('${x.id}')">Tandai beres</button>`}</td></tr>`}).join('');
 document.getElementById('body').innerHTML=`<div class="card"><p>Komisi (ojek maks. 8%, lainnya ${pct}%): <b>${JASA.rp(untung)}</b><br>Belum ditransfer ke mitra: <b>${JASA.rp(hutang)}</b><br>Komisi belum ditagih: <b>${JASA.rp(tagih)}</b></p><table><tr><th>Order</th><th>Mitra</th><th>Nilai</th><th>Tindakan</th><th>Status</th></tr>${rows}</table></div>`};
window.lunas=async id=>{if(!confirm('Uang untuk '+id+' sudah diterima/dikirim?'))return;await Store.patch('ext/payout',{[id]:Date.now()});await JASA.log('PAYOUT '+id,'Admin');render()};
window.lihatKtp=async id=>{const k=(await firebase.database().ref('kyc/'+id).once('value')).val();if(!k)return JASA.toast('Mitra ini belum mengunggah KTP');
 const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:999;background:#000d;overflow:auto;padding:16px;text-align:center';d.onclick=()=>d.remove();
 for(const s of [k.ktp,k.selfie]){if(!/^data:image\/jpeg;base64,/.test(s))continue;const i=new Image();i.src=s;i.style.cssText='max-width:100%;margin:8px auto;display:block';d.append(i)}document.body.append(d)};
const setuju=appr;
window.appr=async(id,ok)=>{if(ok&&!(await firebase.database().ref('kyc/'+id).once('value')).exists())return JASA.toast('Tidak bisa disetujui: KTP belum ada');await setuju(id,ok);if(!ok)await firebase.database().ref('kyc/'+id).remove()};
window.resetPw=async id=>{const p=prompt('Pastikan permintaan datang dari WA terdaftar. Sandi baru (min 8 karakter):');if(!p)return;
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await firebase.auth().currentUser.getIdToken()},body:JSON.stringify({action:'resetpw',uid:id,password:p})});
 JASA.toast(r.ok?'Sandi diganti, kirim ke pemilik akun':(await r.json().catch(()=>({}))).error||'Gagal')};
window.setDriver=async(id,on)=>{if(on&&!confirm('SIM C dan STNK mitra ini sudah Anda periksa?'))return;await Store.patch('users/'+id,{driver:!!on});await JASA.log('DRIVER '+(on?'aktif ':'nonaktif ')+id,'Admin');render()};
window.setTarif=async id=>{const x=(await Store.get('orders'))[id];const v=prompt('Jemput: '+x.addr+'\n'+x.note+'\nTarif total (Rp, angka saja):',x.price);if(v===null)return;const n=Number(v);if(!Number.isInteger(n)||n<=0)return JASA.toast('Tarif tidak valid');await Store.patch('orders/'+id,{price:n,tarifOk:true});await JASA.log('TARIF '+id+' '+n,'Admin');render()};

const base2=render,db=p=>firebase.database().ref(p);
render=async()=>{if(tab!=='cabang')return base2();
 const o=Object.values(await Store.get('orders')||{}),u=Object.values(await Store.get('users')||{}).filter(m=>m.role==='mitra'),l=Object.values((await db('laporan/krw1').once('value')).val()||{});
 const rekap=c=>{const a=o.filter(x=>(x.cabang||'pusat')===c),s=a.filter(x=>x.status==='selesai');return `${a.length} order, ${s.length} selesai, omzet ${JASA.rp(s.reduce((t,x)=>t+x.price,0))}, komisi ${JASA.rp(s.reduce((t,x)=>t+Math.round(x.price*komisi(x)/100),0))}`};
 document.getElementById('body').innerHTML=`<div class="card"><p><b>Pusat:</b> ${rekap('pusat')}</p><p><b>Cabang Karawang:</b> ${rekap('krw1')}</p><p>${teksBagi(o.filter(x=>x.cabang==='krw1'))}</p></div>
 <div class="card"><b>Penempatan mitra</b>${u.map(m=>`<p>${JASA.esc(m.name)} <button class="btn g" onclick="pindah('${m.id}','${m.cabang==='krw1'?'pusat':'krw1'}')">${m.cabang==='krw1'?'Cabang (pindah ke pusat)':'Pusat (pindah ke cabang)'}</button></p>`).join('')}</div>
 <div class="card"><b>Buat akun kepala cabang</b><label>Email</label><input id="ke"><label>Sandi awal (min 8)</label><input id="kp" type="password"><button class="btn p" onclick="buatKepala()">Buat akun</button></div>
 <div class="card"><b>Pesan dengan cabang</b>${l.map(m=>`<p><b>${JASA.esc(m.dari)}:</b> ${JASA.esc(m.text)}</p>`).join('')}<input id="pz"><button class="btn p" onclick="kirimCabang()">Kirim</button></div>`};
window.pindah=async(id,c)=>{await Store.patch('users/'+id,{cabang:c});render()};
window.kirimCabang=async()=>{const text=document.getElementById('pz').value.trim();if(!text)return;await db('laporan/krw1').push().set({dari:'Pusat',text,at:Date.now()});render()};
window.buatKepala=async()=>{const e=document.getElementById('ke').value.trim(),p=document.getElementById('kp').value;if(p.length<8)return JASA.toast('Sandi minimal 8 karakter');
 const app2=firebase.apps.find(a=>a.name==='k')||firebase.initializeApp(window.JASA_FIREBASE,'k');
 try{await app2.auth().setPersistence('none');const c=await app2.auth().createUserWithEmailAndPassword(e,p);await db('cabang_admin/'+c.user.uid).set('krw1');await app2.auth().signOut();JASA.toast('Akun kepala cabang dibuat')}catch(x){JASA.toast('Gagal: '+(x.code||x.message))}};
