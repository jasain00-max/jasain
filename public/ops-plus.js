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
