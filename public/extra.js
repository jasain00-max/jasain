(()=>{const online=()=>window.firebase&&firebase.apps.length&&firebase.auth().currentUser;
const api=async body=>{if(!online())throw Error('Perlu mode online');const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await firebase.auth().currentUser.getIdToken()},body:JSON.stringify(body)});const j=await r.json().catch(()=>({error:'Server tidak merespons ('+r.status+')'}));if(!r.ok)throw Error(j.error);return j};
let paying=false;window.pay=async id=>{if(paying)return;paying=true;JASA.toast('Membuka pembayaran…');try{location.href=(await api({action:'pay',id})).url}catch(e){paying=false;JASA.toast(e.message)}};
addEventListener('pageshow',()=>paying=false);
if(typeof brief==='function'&&window.firebase?.apps.length){
 window.brief=async()=>{const topic=document.getElementById('cmd').value.trim();if(!topic)return JASA.toast('Isi perintah dulu');JASA.toast('Tim AI bekerja…');
  try{const r=await api({action:'ai',topic}),e=await ext();e.mk.unshift({topic,status:'draf',text:r.text,plan:r.plan});await Store.set('ext',e);render()}catch(x){JASA.toast(x.message)}};
 window.sendM=async i=>{if(!confirm('Terbitkan ke Website, Facebook, Instagram, Threads?'))return;try{const r=await api({action:'publish',text:document.getElementById('m'+i).value});await setM(i,Object.entries(r.res).map(x=>x.join(': ')).join(', '))}catch(x){JASA.toast(x.message)}};
}
if(window.firebase?.apps.length&&typeof order==='function')firebase.database().ref('news').on('value',s=>{const n=s.val();if(!n)return;let d=document.getElementById('news');if(!d){d=document.createElement('div');d.id='news';d.style.cssText='max-width:1048px;margin:12px auto;padding:14px;background:#fff;border-left:4px solid #f58a1f;white-space:pre-wrap';document.body.prepend(d)}d.textContent=n.text});
})();
