// Logika server: notifikasi Midtrans, pembayaran, AI caption, dan posting.
import crypto from 'node:crypto';
const FEE={'Karawang Barat':0,'Karawang Timur':0,'Telukjambe Timur':10000,'Telukjambe Barat':10000,'Kecamatan Lainnya':15000};
const ALAMAT='Jl. Manunggal VII, Desa Sukamerta, Kecamatan Rawamerta, Kabupaten Karawang, Jawa Barat 41482';
const out=(data,status=200)=>({status,data});

export async function handle({method,authorization,body:b},{db,auth,env,siteUrl}){try{
 if(method!=='POST')return out({error:'POST saja'},405);
 if(!b||typeof b!=='object')return out({error:'Data tidak valid'},400);
 // nilai "-" atau kosong berarti fitur belum diatur
 const E=Object.fromEntries(Object.entries(env).map(([k,v])=>[k,String(v??'').trim()==='-'?'':String(v??'').trim()]));
 const get=async p=>(await db.ref(p).get()).val();
 const post=async(url,data,headers={})=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',...headers},body:JSON.stringify(data)});const j=await r.json();if(!r.ok)throw Error(JSON.stringify(j).slice(0,200));return j};
 const live=E.MIDTRANS_LIVE==='true';

 if(b.signature_key){ // notifikasi Midtrans
  if(!E.MIDTRANS_SERVER_KEY)return out({error:'belum diatur'},503);
  if(!/^SPK-\w+~\d+$/.test(b.order_id))return out({ok:true});
  const sig=crypto.createHash('sha512').update(''+b.order_id+b.status_code+b.gross_amount+E.MIDTRANS_SERVER_KEY).digest('hex');
  if(sig!==b.signature_key)return out({error:'signature'},403);
  const id=b.order_id.split('~')[0],o=await get('orders/'+id),t=b.transaction_status;
  // dicocokkan dengan harga order, agar pelunasan tidak hilang walau tautan lama sudah dihapus
  if(!o||Number(b.gross_amount)!==o.price)return out({ok:true});
  const paid=t==='settlement'||(t==='capture'&&b.fraud_status==='accept');
  const now=o.payStatus;
  if(paid){if(now!=='REFUND')await db.ref(`orders/${id}/payStatus`).set('LUNAS')}
  else if(t==='refund')await db.ref(`orders/${id}/payStatus`).set('REFUND');
  else if(['expire','cancel','deny'].includes(t)&&now!=='LUNAS'){const p=await get('pay/'+id);if(p&&p.orderId===b.order_id)await db.ref('pay/'+id).remove()}
  return out({ok:true});
 }

 let uid;try{uid=(await auth.verifyIdToken(String(authorization||'').slice(7))).uid}catch{return out({error:'Sesi berakhir, silakan masuk lagi'},401)}

 if(b.action==='pay'){
  if(!/^SPK-\w+$/.test(b.id))return out({error:'ID salah'},400);
  const o=await get('orders/'+b.id);
  if(!o||o.uid!==uid||o.status==='dibatalkan')return out({error:'Order tidak bisa dibayar'},403);
  if(o.payStatus)return out({error:'Pembayaran sudah '+o.payStatus},409);
  if(!E.MIDTRANS_SERVER_KEY)return out({error:'Pembayaran belum diaktifkan'},503);
  if(!(o.area in FEE)||!Number.isInteger(o.price)||o.price<=0)return out({error:'Layanan tidak valid'},400);
  const old=await get('pay/'+b.id);if(old&&old.amount===o.price&&old.live===live&&Date.now()-old.at<23*36e5)return out({url:old.url});
  const orderId=b.id+'~'+Date.now();
  let r;try{r=await post(`https://app${live?'':'.sandbox'}.midtrans.com/snap/v1/transactions`,{transaction_details:{order_id:orderId,gross_amount:o.price},expiry:{unit:'hours',duration:24},callbacks:{finish:siteUrl}},{Authorization:'Basic '+Buffer.from(E.MIDTRANS_SERVER_KEY+':').toString('base64')})}
  catch(e){console.error('midtrans',e.message);return out({error:'Gerbang pembayaran menolak permintaan. Coba lagi atau hubungi admin.'},502)}
  await db.ref('pay/'+b.id).set({orderId,amount:o.price,url:r.redirect_url,live,at:Date.now()});
  return out({url:r.redirect_url});
 }

 if(await get('admin_uid')!==uid)return out({error:'Khusus admin'},403);
 if(b.action==='resetpw'){
  const p=String(b.password||'');
  if(p.length<8||!b.uid||b.uid===uid)return out({error:'Sandi minimal 8 karakter'},400);
  await auth.updateUser(String(b.uid),{password:p});await auth.revokeRefreshTokens(String(b.uid));
  return out({ok:true});
 }
 if(b.action==='ai'){
  if(!E.ANTHROPIC_API_KEY)return out({error:'AI belum diaktifkan'},503);
  const r=await post('https://api.anthropic.com/v1/messages',{model:E.AI_MODEL||'claude-haiku-5-5',max_tokens:2000,
   system:`Anda tim marketing jasa.in (jasa harian di Karawang). Tulis dalam Bahasa Indonesia: strategi singkat, satu caption siap terbit, ide visual. Jangan mengarang diskon, testimoni, atau angka. CP 081513191333, email jasain00@gmail.com, alamat ${ALAMAT}.`,
   messages:[{role:'user',content:String(b.topic).slice(0,500)+'\nBalas dengan format:\nSTRATEGI: ...\nVISUAL: ...\nCAPTION:\n...'}]},{'x-api-key':E.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'});
  const text=r.content.filter(x=>x.type==='text').map(x=>x.text).join('');
  return out({text:(text.split('CAPTION:')[1]||text).trim(),plan:text.split('CAPTION:')[0].trim()});
 }
 if(b.action==='publish'){
  const text=String(b.text||'').trim().slice(0,2000),res={};
  if(!text)return out({error:'Caption kosong'},400);
  const run=async(n,ready,fn)=>{if(!ready)return res[n]='belum diatur';try{await fn();res[n]='terbit'}catch(e){res[n]='gagal';console.error(n,e.message)}};
  await run('Website',true,()=>db.ref('news').set({text,at:Date.now()}));
  await run('Facebook',E.FB_PAGE_ID&&E.FB_PAGE_TOKEN,()=>post(`https://graph.facebook.com/${E.FB_PAGE_ID}/feed`,{message:text,access_token:E.FB_PAGE_TOKEN}));
  await run('Instagram',E.IG_USER_ID&&E.FB_PAGE_TOKEN,async()=>{const u=`https://graph.facebook.com/${E.IG_USER_ID}/`,t=E.FB_PAGE_TOKEN;
   const m=await post(u+'media',{image_url:siteUrl+'/promo.jpg',caption:text,access_token:t});await new Promise(r=>setTimeout(r,4000));await post(u+'media_publish',{creation_id:m.id,access_token:t})});
  await run('Threads',E.THREADS_USER_ID&&E.THREADS_TOKEN,async()=>{const u=`https://graph.threads.net/v1.0/${E.THREADS_USER_ID}/`,t=E.THREADS_TOKEN;
   const m=await post(u+'threads',{media_type:'TEXT',text:text.slice(0,500),access_token:t});await post(u+'threads_publish',{creation_id:m.id,access_token:t})});
  return out({res});
 }
 return out({error:'Aksi tidak dikenal'},400);
}catch(e){console.error(e.message);return out({error:'Gagal diproses server'},500)}}
