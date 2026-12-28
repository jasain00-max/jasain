self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('Anda sedang offline',{headers:{'Content-Type':'text/plain'}})))});
