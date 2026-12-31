// Aturan bersama untuk layanan ojek
window.isOjek=x=>/ojek/i.test(String(x&&x.service||''));
window.komisi=x=>{const p=Number(window.JASA_KOMISI)||0;return isOjek(x)?Math.min(p,8):p};
window.bolehAmbil=(x,u)=>!isOjek(x)||!!(u&&u.driver===true&&x.tarifOk===true);
