// Studio Marketing: perintah ketik/suara -> caption, poster, video -> terbit ke /promo.html
(()=>{const team=document.getElementById('team');if(!team)return;
const WA=(JASA.cp&&JASA.cp.wa)||'081513191333';
const box=document.createElement('div');
box.innerHTML=`<h3>Studio Marketing</h3>
<textarea id="sCmd" rows="3" placeholder="Contoh: buatkan promo cuci AC untuk warga Karawang"></textarea>
<div class="sb"><button id="sMic">🎤 Suara</button><button id="sGo" class="p">Kerjakan</button></div>
<small id="sInfo"></small>
<div id="sOut" hidden><label>Judul poster</label><input id="sTitle" maxlength="60">
<label>Caption</label><textarea id="sCap" rows="5"></textarea>
<canvas id="sPoster" width="1080" height="1350"></canvas>
<div class="sb"><button id="sImg">⬇ Gambar</button><button id="sVid">🎬 Video</button></div>
<a id="sDl" hidden></a><button id="sPub" class="p">Terbitkan</button>
<a href="promo.html" target="_blank">Buka halaman promo</a></div>`;
team.prepend(box);
const css=document.createElement('style');css.textContent='#team textarea,#team input{width:100%;padding:8px;border:1px solid #c9ad80;border-radius:8px;font:inherit;margin:4px 0}#team button{padding:9px 12px;border:0;border-radius:8px;background:#e8d3b0;font-weight:700}#team button.p{background:#f58a1f;color:#fff}.sb{display:flex;gap:8px;margin:6px 0}.sb button{flex:1}#sPoster{width:100%;border-radius:10px;margin:6px 0}#sOut a{display:block;margin:8px 0}';document.head.appendChild(css);
const $=id=>document.getElementById(id),info=t=>$('sInfo').textContent=t;
const logo=new Image();if(JASA.LOGO){logo.onload=()=>$('sOut').hidden||poster();logo.src=JASA.LOGO}

/* suara -> teks */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('sMic').onclick=()=>{if(!SR)return info('Browser ini belum mendukung. Pakai ikon mik di keyboard HP.');
 const s=new SR();s.lang='id-ID';s.onresult=e=>{$('sCmd').value=e.results[0][0].transcript;info('Periksa teksnya, lalu tekan Kerjakan.')};
 s.onerror=()=>info('Suara tidak terbaca. Izinkan mikrofon atau ketik saja.');info('Silakan bicara…');s.start()};

const api=async body=>{const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await firebase.auth().currentUser.getIdToken()},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw Error(j.error);return j};
const online=()=>LIVE&&window.firebase&&firebase.apps.length&&firebase.auth().currentUser;
let draft=null;
const saveDraft=async status=>{if(!online()||!draft)return;const e=Object.assign({social:{},mk:[],hook:''},await Store.get('ext'));
 e.mk=Object.values(e.mk||{});const i=e.mk.findIndex(m=>m.id===draft.id);Object.assign(draft,{text:$('sCap').value,status});
 if(i<0)e.mk.unshift(draft);else e.mk[i]=draft;await Store.set('ext',e)};

/* gambar */
function wrap(g,text,x,y,w,lh){let line='';for(const k of text.split(/\s+/)){if(line&&g.measureText(line+' '+k).width>w){g.fillText(line,x,y,w);y+=lh;line=k}else line=line?line+' '+k:k}g.fillText(line,x,y,w);return y}
function paint(c,p){const g=c.getContext('2d'),W=c.width,H=c.height,u=W/1080,ease=a=>1-Math.pow(1-Math.min(1,Math.max(0,a)),3);
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0e3a8c');bg.addColorStop(1,'#1f6fb6');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='#f58a1f';g.beginPath();g.arc(W,0,(330+30*Math.sin(p*9))*u,0,7);g.fill();g.beginPath();g.arc(0,H,240*u,0,7);g.fill();
 g.textAlign='center';
 if(logo.complete&&logo.width)g.drawImage(logo,W/2-90*u,H*.1,180*u,180*u);
 g.fillStyle='#fff';g.font=`bold ${54*u}px sans-serif`;g.fillText('jasa.in',W/2,H*.1+250*u);
 g.globalAlpha=ease(p*4);g.font=`bold ${92*u}px sans-serif`;wrap(g,$('sTitle').value.toUpperCase(),W/2,H*.43+(1-ease(p*4))*80*u,W*.86,108*u);
 g.globalAlpha=ease(p*4-1);g.font=`${44*u}px sans-serif`;wrap(g,'Jasa harian terpercaya di Karawang. Tarif transparan.',W/2,H*.68,W*.8,58*u);
 g.globalAlpha=ease(p*4-2);g.fillStyle='#fff';g.fillRect(W*.1,H*.8,W*.8,130*u);g.fillStyle='#0e3a8c';g.font=`bold ${52*u}px sans-serif`;g.fillText('WA '+WA,W/2,H*.8+84*u);g.globalAlpha=1}
const poster=()=>paint($('sPoster'),1);$('sTitle').oninput=poster;

$('sGo').onclick=async()=>{const topic=$('sCmd').value.trim();if(!topic)return info('Isi perintah dulu.');
 const t=topic.replace(/^(tolong\s+)?(buatkan|buatin|buat)\s+(konten\s+)?(promo\s+)?/i,'').replace(/\s+untuk warga.*$/i,'')||topic;
 let text=`Promo jasa.in: ${t} ✨\nButuh bantuan di rumah? Pesan lewat jasa.in, tarif transparan, area Karawang.\n📞 ${WA}\n#jasain #Karawang`,plan='',note='Caption dari templat.';
 $('sGo').disabled=true;info('Tim marketing bekerja…');
 if(online())try{const r=await api({action:'ai',topic});text=r.text;plan=r.plan||'';note='Caption dari AI.'}catch(e){note=e.message+'. Dipakai templat.'}
 draft={id:Date.now(),topic,text,plan,status:'draf'};$('sTitle').value=t.slice(0,60);$('sCap').value=text;$('sOut').hidden=false;poster();$('sGo').disabled=false;
 try{await saveDraft('draf');info(note+' Periksa sebelum diterbitkan.')}catch(e){info('Draf gagal disimpan.')}};

const download=(href,name)=>{const a=$('sDl');a.href=href;a.download=name;a.textContent='⬇ Unduh '+name;a.hidden=false;a.click()};
$('sImg').onclick=()=>download($('sPoster').toDataURL('image/png'),'promo-jasain.png');
$('sVid').onclick=()=>{const c=document.createElement('canvas');c.width=720;c.height=1280;
 if(!window.MediaRecorder||!c.captureStream)return info('HP ini belum bisa membuat video. Coba Chrome.');
 const type=['video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));paint(c,0);
 const rec=new MediaRecorder(c.captureStream(30),{mimeType:type}),parts=[];rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=()=>{download(URL.createObjectURL(new Blob(parts,{type})),'promo-jasain.'+(type.includes('mp4')?'mp4':'webm'));info('Video siap diunduh.');$('sVid').disabled=false};
 $('sVid').disabled=true;info('Merekam 8 detik, jangan tutup layar…');rec.start();const t0=performance.now();
 const step=now=>{const s=(now-t0)/8000;paint(c,Math.min(1,s));s<1?requestAnimationFrame(step):rec.stop()};requestAnimationFrame(step)};

$('sPub').onclick=async()=>{if(!online())return info('Terbit hanya bisa setelah login OPS.');
 if(!confirm('Terbitkan ke halaman promo, Website, dan medsos yang sudah diatur?'))return;$('sPub').disabled=true;
 try{poster();await firebase.database().ref('promos').push({title:$('sTitle').value,caption:$('sCap').value.slice(0,2000),image:$('sPoster').toDataURL('image/jpeg',.7),at:Date.now()});
  let hasil='Halaman promo: terbit';try{const r=await api({action:'publish',text:$('sCap').value});hasil+=', '+Object.entries(r.res).map(x=>x.join(': ')).join(', ')}catch(e){hasil+=', medsos gagal: '+e.message}
  await saveDraft('terbit: '+hasil);info(hasil)}catch(e){info('Gagal terbit. Pastikan aturan database terbaru sudah dipublish.')}$('sPub').disabled=false};
})();
