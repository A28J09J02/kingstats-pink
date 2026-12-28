/* Mitteilungen bei geschlossener App: Das Gerät erzeugt seinen eigenen Signierschlüssel und legt die Anmeldung als ps:<Gerät>
   im privaten Daten-Repo ab. Verschickt wird dort von mitteilungen/senden.py zu festen Zeiten. */
const MELD=(()=>{const id=()=>{let i=LS.get("geraet","");if(!i)LS.set("geraet",i=Math.random().toString(36).slice(2,10));return"ps:"+i};
 const b=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 const geht=()=>"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;
 const anm=async()=>{const w=await navigator.serviceWorker.getRegistration();return w?w.pushManager.getSubscription():null};
 async function ein(){if(NUR)throw new Error("Nur ansehen: Mitteilungen gehen hier nicht.");if(await Notification.requestPermission()!=="granted")throw new Error("Mitteilungen sind nicht erlaubt. Du kannst das in den iPhone-Einstellungen unter Mitteilungen bei KingStats ändern.");
  const w=await Promise.race([navigator.serviceWorker.ready,new Promise((_,x)=>setTimeout(()=>x(new Error("Das hat nicht geklappt. Schließ die App einmal und versuch es noch einmal.")),8000))]);
  const alt=await w.pushManager.getSubscription();if(alt)await alt.unsubscribe();
  const k=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign"]),j=await crypto.subtle.exportKey("jwk",k.privateKey),pub=new Uint8Array(await crypto.subtle.exportKey("raw",k.publicKey));
  let s;try{s=await w.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub})}catch(e){throw new Error("Das iPhone konnte sich nicht anmelden. Versuch es gleich noch einmal.")}
  DB.setze(id(),{e:s.endpoint,p:b(s.getKey("p256dh")),a:b(s.getKey("auth")),d:j.d})}
 const weg=async()=>{try{const s=geht()&&await anm();if(s)await s.unsubscribe()}catch(e){}};
 return{geht,ein,weg,an:()=>!!DB.wert(id())&&geht()&&Notification.permission==="granted",da:()=>Object.keys(DB.D).some(k=>k.startsWith("ps:")&&DB.wert(k)),
  async aus(){await weg();DB.setze(id(),null)},test:()=>DB.lege("mitteilungen/test.txt",new Date().toISOString()+"\n")}})();
