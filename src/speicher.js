/* Speicher: Alles liegt als flache Einträge {Schlüssel: [Zeitpunkt, Wert]} auf dem Gerät und, wenn ein Zugang hinterlegt ist,
   als JSON-Dateien im privaten Daten-Repo (daten/basis.json, daten/JJJJ-MM.json). Je Schlüssel gewinnt der neuere Zeitpunkt,
   Wert null heißt gelöscht. Erst wird lokal gesichert, dann hochgeladen; ohne Netz bleibt es liegen und geht später raus. */
/* Nur ansehen: zeigt den Stand aus dem Daten-Repo, liest nur und legt alles getrennt unter kps_ ab. Proben leben nur im
   Arbeitsspeicher und sind nach dem nächsten Laden weg. Die eigenen Einträge des Geräts (kp_) bleiben unberührt */
const NUR=(()=>{try{return localStorage.getItem("kp_nur")==="1"}catch(e){return false}})(),PX=NUR?"kps_":"kp_",
 NURAUS=()=>{for(const k of Object.keys(localStorage))if(k.startsWith("kps_"))localStorage.removeItem(k);localStorage.removeItem("kp_nur")},
 NUREIN=t=>{NURAUS();localStorage.setItem("kps_token",JSON.stringify(t));localStorage.setItem("kp_nur","1")};
const LS={get(k,d){try{const v=localStorage.getItem(PX+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem(PX+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(PX+k)}catch(e){}}};
/* große Dinge (Lebensmitteldatenbanken) im Cache-Speicher */
const KV={async get(k){try{const r=await(await caches.open("kpink-kv")).match("/kv/"+k);return r?await r.text():null}catch(e){return null}},
 async set(k,v){try{await(await caches.open("kpink-kv")).put("/kv/"+k,new Response(v))}catch(e){}}};
const b64e=s=>{const b=new TextEncoder().encode(s);let x="";for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(x)},
 b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));

const DB=(()=>{
 const REPO="A28J09J02/kingstats-pink-daten";
 let D=LS.get("d",{}),reset=LS.get("reset",0),offen=LS.get("offen",{}),shas=LS.get("shas",{}),token=LS.get("token",""),laeuft=false,wieder=false,t0;
 const st={art:token?"":"aus",text:"",ts:LS.get("ts",0)};
 let beiNeu=()=>{},frei=()=>true,beiStand=()=>{};
 const DATIERT=/^(?:e|a|g|m|pz|tg|nc|ck|kt|h):(\d{4}-\d\d)-\d\d/,datei=k=>{const m=k.match(DATIERT);return m?m[1]:"basis"};
 const sichern=()=>NUR||LS.set("d",D)&&LS.set("offen",offen);
 function setze(k,v){const a=D[k];if(a&&JSON.stringify(a[1])===JSON.stringify(v)||!a&&v==null)return false;D[k]=[Math.max(Date.now(),a?a[0]+1:0),v];offen[datei(k)]=(offen[datei(k)]||0)+1;return true}
 /* aktuellen Stand der App mit dem Speicher vergleichen und nur Änderungen mit neuem Zeitpunkt übernehmen */
 function abgleich(F,eigen){let n=0;for(const k in F)if(setze(k,F[k]))n++;for(const k in D)if(!(k in F)&&eigen(k)&&D[k][1]!=null&&setze(k,null))n++;
  if(n){st.voll=!sichern();bald()}return n}
 const bald=(ms=1500)=>{clearTimeout(t0);if(token&&!NUR)t0=setTimeout(sync,ms)};
 async function gh(pfad,o={}){if(NUR&&o.method&&o.method!=="GET")throw new Error("Nur ansehen: Hier wird nichts gespeichert.");const ac=new AbortController(),t=setTimeout(()=>ac.abort(),o.method?25000:12000);let r;
  try{r=await fetch("https://api.github.com/repos/"+REPO+"/contents/"+pfad,{cache:"no-store",signal:ac.signal,...o,headers:{Authorization:"Bearer "+token,Accept:o.roh?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}})}
  catch(e){throw Object.assign(new Error("Keine Verbindung"),{netz:1})}finally{clearTimeout(t)}
  if(r.status===401)throw Object.assign(new Error("Der Zugang ist ungültig oder abgelaufen"),{auth:1});if(r.status===403)throw Object.assign(new Error("Der Zugang darf hier nicht lesen oder schreiben"),{auth:1});return r}
 const liste=async p=>{const r=await gh(p);if(r.status===404)return[];if(!r.ok)throw new Error("GitHub "+r.status);return r.json()};
 const roh=async p=>{const r=await gh(p,{roh:1});if(r.status===404)return null;if(!r.ok)throw new Error("GitHub "+r.status);return r.text()};
 const loesche=(p,sha,msg)=>gh(p,{method:"DELETE",body:JSON.stringify({message:msg,sha})});
 let warte=[];/* fremde Stände, die erst übernommen werden, wenn kein Fenster offen ist */
 function misch(j){let n=0;if((j.reset||0)>reset){reset=j.reset;LS.set("reset",reset);
   /* Gerät war noch nie verbunden: seine Einträge gehören nicht zum gelöschten Stand und bleiben */
   if(LS.get("erst",0)){for(const k in D)if(D[k][0]<=reset){D[k]=[reset+1,D[k][1]];offen[datei(k)]=(offen[datei(k)]||0)+1;n++}bald()}
   for(const k in D)if(D[k][0]<=reset){delete D[k];n++}}
  for(const k in j.d||{}){const x=j.d[k];if(x[0]>reset&&(!D[k]||x[0]>D[k][0])){D[k]=x;n++}}return n}
 /* Nur ansehen: den ganzen Stand holen, wenn sich etwas geändert hat oder verlangt wird, und die Proben damit ersetzen */
 let nurD=null;
 async function hole(neu){const L=(await liste("daten")).filter(x=>/\.json$/.test(x.name));if(!neu&&L.length===Object.keys(shas).length&&L.every(x=>shas[x.name]===x.sha))return;
  const J=[],s={};for(const x of L){const t=await roh("daten/"+x.name);if(t){J.push(JSON.parse(t));s[x.name]=x.sha}}
  const rs=Math.max(0,...J.map(j=>j.reset||0)),n={};for(const j of J)for(const[k,x]of Object.entries(j.d||{}))if(x[0]>rs&&(!n[k]||x[0]>n[k][0]))n[k]=x;nurD={n,s};nimm()}
 let nz=0;/* neue Health-Werte warten auf den Neuaufbau */
 function nimm(){if(NUR){if(!nurD||!frei())return;D=nurD.n;shas=nurD.s;nurD=null;offen={};LS.set("d",D);LS.set("shas",shas);return beiNeu()}if(!warte.length&&!nz||!frei())return;let n=nz;nz=0;for(const j of warte)n+=misch(j);if(warte.length)LS.del("erst");warte=[];if(n){sichern();beiNeu()}}
 async function schreibe(f){for(let i=0;i<4;i++){const alt=await gh(`daten/${f}.json`),j=alt.status===404?null:alt.ok?await alt.json():null;if(!alt.ok&&alt.status!==404)throw new Error("GitHub "+alt.status);
   const R=j?JSON.parse(j.content?b64d(j.content):await roh(`daten/${f}.json`)):{d:{}};
   const v=offen[f]||0,rs=Math.max(reset,R.reset||0),o={};for(const[k,x]of Object.entries(R.d||{}))if(x[0]>rs)o[k]=x;for(const k in D)if(datei(k)===f&&D[k][0]>rs&&(!o[k]||D[k][0]>o[k][0]))o[k]=D[k];
   const neu={v:1,...(f==="basis"&&rs?{reset:rs}:{}),d:Object.fromEntries(Object.entries(o).sort((a,b)=>a[0]<b[0]?-1:1))};
   const r=await gh(`daten/${f}.json`,{method:"PUT",body:JSON.stringify({message:"Stand "+f,content:b64e(JSON.stringify(neu,null,1)+"\n"),...(j?{sha:j.sha}:{})})});
   if(r.ok){shas[f]=(await r.json()).content.sha;LS.set("shas",shas);if((offen[f]||0)===v)delete offen[f];LS.set("offen",offen);warte.push(neu);return}
   if(r.status!==409&&r.status!==422)throw new Error("Speichern fehlgeschlagen ("+r.status+")");await new Promise(k=>setTimeout(k,400*(i+1)))}
  throw new Error("Speichern klappt gerade nicht")}
 const melde=(a,t="")=>{st.art=a;st.text=t;beiStand()};
 async function sync(neu){if(!token)return;if(laeuft){wieder=!NUR;return}laeuft=true;melde("laedt");
  try{if(NUR){await hole(neu===true);st.ts=Date.now();LS.set("ts",st.ts);laeuft=false;return melde("ok")}const L=(await liste("daten")).filter(x=>/\.json$/.test(x.name)).sort((a,b)=>a.name==="basis.json"?-1:b.name==="basis.json"?1:a.name<b.name?-1:1);
   for(const x of L){const f=x.name.slice(0,-5);if(shas[f]===x.sha)continue;const t=await roh("daten/"+x.name);if(t){warte.push(JSON.parse(t));shas[f]=x.sha}}
   nimm();LS.set("shas",shas);await eingang();for(const f of Object.keys(offen).sort())await schreibe(f);nimm();st.ts=Date.now();LS.set("ts",st.ts);melde("ok")}
  catch(e){melde(e.auth?"zugang":e.netz?"offline":"fehler",e.message)}
  laeuft=false;if(wieder){wieder=false;bald()}}
 /* Kurzbefehl legt Health-Daten als eingang/<Zeit>.txt ab; nur neue lesen, von den eingelesenen bleiben die 28 neuesten */
 async function eingang(){const L=(await liste("eingang")).filter(x=>/\.txt$/.test(x.name)).sort((a,b)=>a.name<b.name?-1:1),bis=LS.get("ein_bis","");
  for(const x of L.filter(x=>x.name>bis).slice(-3)){const t=await roh("eingang/"+x.name);if(t!=null)lies(t,"Kurzbefehl");LS.set("ein_bis",x.name)}
  const alt=L.filter(x=>x.name<=LS.get("ein_bis","")).slice(0,-28);for(const x of alt.slice(0,15))await loesche("eingang/"+x.name,x.sha,"Eingelesen")}
 /* Text aus Apple Health übernehmen: der neue Wert zählt, damit sich falsche Schritte korrigieren lassen. Nur der älteste Tag
    kann angeschnitten sein, dort zählt der größere. Beim Schlaf zählt die vollständigere Nacht */
 function lies(text,quelle){const E=HEALTH.lies(text),n={},alt=Object.keys(E.tage).filter(d=>E.tage[d].st||E.tage[d].en).sort()[0];for(const d in E.tage){const a=(D["h:"+d]||[])[1]||{},b=E.tage[d],o={...a};
   for(const k in b)if((k==="st"||k==="en")&&d===alt)o[k]=Math.max(a[k]||0,b[k]);else if(k==="sl")o.sl=a.sl&&a.sl.von!=null&&a.sl.m>b.sl.m?a.sl:b.sl;else o[k]=b[k];if(setze("h:"+d,o))n[d]=1}
  const ein={ts:Date.now(),quelle,text:text.slice(0,60000),gefunden:E.gefunden,fehler:E.fehler};LS.set("ein",ein);
  /* letzte Einlesung mit sichern, damit sich Lesefehler im privaten Repo nachsehen lassen (nur Text mit #-Abschnitten) */
  if(/^\s*#/m.test(text)&&setze("roh",{...ein,text:text.slice(0,20000)}))n.roh=1;if(Object.keys(n).length){sichern();bald()}nz=1;nimm();return E}
 /* alles löschen: Dateien leeren, Zeitmarke setzen, damit auch andere Geräte ihren alten Stand verwerfen */
 async function leeren(){if(NUR)throw new Error("Nur ansehen: Hier wird nichts gelöscht.");while(laeuft)await new Promise(k=>setTimeout(k,200));laeuft=true;clearTimeout(t0);
  try{const jetzt=Date.now();if(token){const alt=await gh("daten/basis.json"),j=alt.status===404?null:await alt.json(),r=await gh("daten/basis.json",{method:"PUT",body:JSON.stringify({message:"Neu angefangen",content:b64e(JSON.stringify({v:1,reset:jetzt,d:{}})),...(j?{sha:j.sha}:{})})});
    if(!r.ok)throw new Error("Löschen fehlgeschlagen ("+r.status+")");for(const o of["daten","eingang"])for(const x of await liste(o))if(x.name!=="basis.json"&&/\.(json|txt)$/.test(x.name)){const y=await loesche(o+"/"+x.name,x.sha,"Neu angefangen");if(!y.ok)throw new Error("Löschen fehlgeschlagen ("+y.status+")")}}
   D={};offen={};shas={};warte=[];reset=jetzt;for(const k of["d","offen","shas","ein","ein_bis","ts"])LS.del(k);LS.set("reset",reset);st.ts=0}
  finally{laeuft=false}}
 async function pruefe(t){try{const r=await fetch("https://api.github.com/repos/"+REPO,{cache:"no-store",headers:{Authorization:"Bearer "+t}});
   if(!r.ok)throw new Error(r.status===401?"Der Schlüssel ist ungültig. Bitte noch einmal ganz kopieren.":r.status===404||r.status===403?"Der Schlüssel darf nicht auf kingstats-pink-daten zugreifen.":"GitHub antwortet mit "+r.status+".");
   const j=await r.json();if(!j.private)throw new Error("Das Daten-Repo ist öffentlich. Bitte erst auf privat stellen.")}catch(e){throw e instanceof TypeError?new Error("Keine Verbindung zu GitHub."):e}}
 async function verbinde(t){if(NUR)return false;await pruefe(t.trim());token=t.trim();LS.set("token",token);if(!reset&&!Object.keys(shas).length)LS.set("erst",1);for(const k in D)offen[datei(k)]=offen[datei(k)]||1;st.art="";return true}
 /* Nächte aus einer älteren Fassung um Uhrzeiten und Verlauf ergänzen, solange der eingelesene Text noch da ist */
 function nachlesen(){const R=D.roh&&D.roh[1];if(!R||!R.text||R.text.length>=2e4)return;const E=HEALTH.lies(R.text);let n=0;for(const d in E.tage){const a=(D["h:"+d]||[])[1],b=E.tage[d].sl;if(a&&a.sl&&a.sl.von==null&&b&&setze("h:"+d,{...a,sl:b}))n++}if(n){sichern();bald()}}
 return{pruefe,kopf:()=>token&&!NUR?"Bearer "+token:"",setze(k,v){if(setze(k,v)){sichern();bald()}},async lege(p,t){const a=await gh(p),r=await gh(p,{method:"PUT",body:JSON.stringify({message:"Test",content:b64e(t),...(a.ok?{sha:(await a.json()).sha}:{})})});if(!r.ok)throw new Error("Das hat nicht geklappt ("+r.status+")")},nachlesen,get D(){return D},wert:k=>D[k]&&D[k][1],abgleich,sync,bald,lies,leeren,verbinde,nimm,st,roh,an:()=>!!token,trennen(){token="";LS.del("token");melde("aus")},offen:()=>Object.keys(offen).length,los(o){beiNeu=o.neu;frei=o.frei;beiStand=o.stand}}})();
