// Tunjuk Mitra: pilih dari daftar mitra yang cocok dengan order
window.assign=async id=>{
 const orders=await Store.get('orders')||{},x=orders[id];
 if(!x||x.status!=='menunggu')return JASA.toast('Order sudah tidak menunggu');
 if(isOjek(x)&&!x.tarifOk)return JASA.toast('Set tarif ojek dulu');
 const cab=x.cabang||'pusat',kerja=m=>Object.values(orders).filter(o=>o.mitraId===m.id&&o.status==='diproses').length;
 const list=Object.values(await Store.get('users')||{}).filter(m=>m.role==='mitra'&&m.status==='active'&&(m.cabang||'pusat')===cab&&(!isOjek(x)||m.driver===true))
  .map(m=>({m,cocok:isOjek(x)||m.skill===x.service,n:kerja(m)})).sort((a,b)=>b.cocok-a.cocok||a.n-b.n);
 const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
 const bg=el('div'),box=el('div','card');bg.style.cssText='position:fixed;inset:0;z-index:999;background:#000b;overflow:auto;padding:16px';
 box.style.cssText='max-width:480px;margin:auto';box.append(el('h3','',`Pilih mitra · ${x.service} · ${x.area}`));
 if(!list.length)box.append(el('p','','Belum ada mitra aktif yang sesuai wilayah'+(isOjek(x)?' dan berstatus driver.':'.')));
 for(const {m,cocok,n} of list){const b=el('button','btn '+(cocok?'p':'g'),`${m.name} · ${cocok?'sesuai keahlian':'keahlian: '+(m.skill||'-')} · ${n?n+' order berjalan':'sedang kosong'}`);
  b.style.cssText='display:block;width:100%;margin:8px 0;text-align:left';
  b.onclick=async()=>{bg.remove();const now=(await Store.get('orders'))[id];if(!now||now.status!=='menunggu')return JASA.toast('Order sudah diambil atau dibatalkan');
   await Store.patch('orders/'+id,{mitraId:m.id,mitra:m.name,mitraHp:m.hp,status:'diproses'});await JASA.log('TUNJUK '+id+' '+m.name,'Admin');JASA.toast(m.name+' ditunjuk');render()};
  box.append(b)}
 const t=el('button','btn d','Tutup');t.onclick=()=>bg.remove();box.append(t);bg.append(box);document.body.append(bg)};
