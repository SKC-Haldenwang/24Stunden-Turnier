// 24-Stunden-Turnier: Push-Nachrichten. Diese Datei gehört neben die index.html. Fassung 4
const Q=new URL(self.location.href).searchParams,SB=Q.get('sb'),PK=Q.get('pk'),TG=['So','Mo','Di','Mi','Do','Fr','Sa'];
const zeit=t=>{t=new Date(t);return TG[t.getDay()]+' '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')+' Uhr'};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function text(){
  try{
    const c=await caches.open('turnier24'),W=await(await c.match('wer')).json(),alt=await c.match('gezeigt').then(r=>r?r.json():{});
    const r=await fetch(SB+'/rest/v1/turnier24_live?id=eq.1&select=data',{headers:{apikey:PK},cache:'no-store',signal:AbortSignal.timeout(8000)});
    const D=(await r.json())[0].data,n=Date.now(),L=[];
    for(const w of W){
      const p=D.tab.find(x=>x.id===w.id),x=p&&D.items.find(x=>x.s!==2&&x.p.some(y=>y.id===w.id));if(!x)continue;
      L.push({ich:w.ich,n:p.n,x,b:x.p.find(y=>y.id===w.id).b,k:w.id+x.t,bald:x.t-n<=(w.m+1.5)*6e4});
    }
    const B=L.filter(x=>x.bald),neu=B.filter(x=>!alt[x.k]),Z=neu.length?neu:B,wo=x=>zeit(x.x.t)+', Bahn '+x.b+', '+x.x.l.replace(/, (Duell|Block).*/,'');
    if(Z.length){
      for(const x of Z)alt[x.k]=n;for(const k in alt)if(n-alt[k]>864e5)delete alt[k];await c.put('gezeigt',new Response(JSON.stringify(alt)));
      const i=Z.find(x=>x.ich),A=Z.filter(x=>!x.ich).map(x=>x.n+': '+wo(x));
      return i?['Du bist bald dran!',[wo(i)+'. Zeit zum Warmmachen!',...A].join('\n')]:[Z.length===1?Z[0].n+' ist bald dran':'Deine Favoriten sind bald dran',(Z.length===1?[wo(Z[0])]:A).join('\n')+'\nAuf zum Anfeuern!'];
    }
    if(L.length)return['Nachrichten funktionieren',L.sort((a,b)=>a.x.t-b.x.t).slice(0,4).map(x=>(x.ich?'Du: ':x.n+': ')+wo(x)).join('\n')];
    return['24-Stunden-Turnier','Schau kurz in den Startplan.'];
  }catch(e){return['24-Stunden-Turnier','Gleich geht es los. Schau kurz in den Startplan.']}
}
self.addEventListener('push',e=>e.waitUntil(text().then(([t,b])=>self.registration.showNotification(t,{body:b,icon:'icon.png',tag:'start-'+Date.now(),vibrate:[300,150,300,150,300]}))));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(a=>a[0]?a[0].focus():self.clients.openWindow('./')))});
