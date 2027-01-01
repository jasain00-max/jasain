// Aturan bersama untuk layanan ojek
window.isOjek=x=>/ojek/i.test(String(x&&x.service||''));
window.komisi=x=>{const p=Number(window.JASA_KOMISI)||0;return isOjek(x)?Math.min(p,8):p};
window.bolehAmbil=(x,u)=>!isOjek(x)||!!(u&&u.driver===true&&x.tarifOk===true);
window.WILAYAH_CABANG=['Rawamerta','Cikampek','Klari','Tanjungpura','Wadas'];
window.cabangOf=a=>WILAYAH_CABANG.includes(a)?'krw1':'pusat';
if(typeof JASA!=='undefined')WILAYAH_CABANG.forEach(area=>JASA.transport.push({area,fee:22000}));
window.bolehAmbil=(x,u)=>((u&&u.cabang)||'pusat')===(x.cabang||'pusat')&&(!isOjek(x)||!!(u&&u.driver===true&&x.tarifOk===true));
window.BAGI_CABANG=60; // persen dari komisi untuk cabang, sisanya pusat
// Tunai: cabang menagih komisi lalu setor bagian pusat. Online (LUNAS): pusat menerima lalu bayar bagian cabang.
window.bagiHasil=list=>{let cabang=0,pusat=0,setor=0,bayar=0;for(const x of list){if(x.status!=='selesai'||x.payStatus==='REFUND')continue;const k=Math.round(x.price*komisi(x)/100),c=Math.round(k*BAGI_CABANG/100);cabang+=c;pusat+=k-c;x.payStatus==='LUNAS'?bayar+=c:setor+=k-c}return{cabang,pusat,setor,bayar}};
window.teksBagi=list=>{const b=bagiHasil(list),f=n=>'Rp '+n.toLocaleString('id-ID');return `Bagi komisi: cabang ${f(b.cabang)} (${BAGI_CABANG}%), pusat ${f(b.pusat)}<br>Cabang setor ke pusat: ${f(b.setor)}<br>Pusat bayar ke cabang: ${f(b.bayar)}`};
