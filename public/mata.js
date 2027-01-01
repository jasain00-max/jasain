// Tombol lihat/sembunyikan sandi
(()=>{const ikon=a=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'+(a?'<path d="M3 3l18 18"/>':'')+'</svg>';
const pasang=()=>document.querySelectorAll('input[type=password]:not([data-mata])').forEach(i=>{i.dataset.mata=1;
 const w=document.createElement('div'),b=document.createElement('button');w.style.position='relative';i.before(w);w.append(i,b);i.style.paddingRight='48px';
 b.type='button';b.innerHTML=ikon(false);b.setAttribute('aria-label','Lihat sandi');
 b.style.cssText='position:absolute;right:4px;top:'+(i.offsetTop+i.offsetHeight/2)+'px;transform:translateY(-50%);width:40px;height:40px;margin:0;padding:0;border:0;background:none;color:#64748b;display:flex;align-items:center;justify-content:center';
 b.onclick=()=>{const lihat=i.type==='password';i.type=lihat?'text':'password';b.innerHTML=ikon(lihat);b.setAttribute('aria-label',lihat?'Sembunyikan sandi':'Lihat sandi')}});
new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true});pasang()})();
