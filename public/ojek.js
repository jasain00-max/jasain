// Aturan bersama untuk layanan ojek
window.isOjek=x=>/ojek/i.test(String(x&&x.service||''));
window.komisi=x=>{const p=Number(window.JASA_KOMISI)||0;return isOjek(x)?Math.min(p,8):p};
window.bolehAmbil=(x,u)=>!isOjek(x)||!!(u&&u.driver===true&&x.tarifOk===true);
window.WILAYAH_CABANG=['Rawamerta','Cikampek','Klari','Tanjungpura','Wadas'];
window.cabangOf=a=>WILAYAH_CABANG.includes(a)?'krw1':'pusat';
if(typeof JASA!=='undefined')WILAYAH_CABANG.forEach(area=>JASA.transport.push({area,fee:22000}));
window.bolehAmbil=(x,u)=>((u&&u.cabang)||'pusat')===(x.cabang||'pusat')&&(!isOjek(x)||!!(u&&u.driver===true&&x.tarifOk===true));
