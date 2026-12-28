/* Liest den Text, den der Kurzbefehl aus Apple Health zusammenstellt. Aufbau: Zeilen mit # leiten einen Abschnitt ein,
   darunter steht je Zeile ein Wert. Zeit- und Wertlisten gehören der Reihe nach zusammen, Zeilen in Klammern sind Platzhalter und zählen nicht:
   #schritte zeit / #schritte wert / #schlaf start / #schlaf ende / #schlaf wert / #puls zeit / #puls wert / #gewicht zeit / #gewicht wert / #energie zeit / #energie wert (aktive Kalorien je Tag) */
const HEALTH=(()=>{
 const MON={jan:1,feb:2,"mär":3,mar:3,maerz:3,apr:4,mai:5,may:5,jun:6,jul:7,aug:8,sep:9,okt:10,oct:10,nov:11,dez:12,dec:12},p2=n=>String(n).padStart(2,"0");
 /* deutsch, englisch oder ISO → Date (Ortszeit), sonst null */
 function zeit(s){s=String(s).replace(/[\u00a0\u202f\u2009]/g," ").trim().toLowerCase();let y,m,d,x;
  if(x=s.match(/^(\d{4})-(\d\d)-(\d\d)/)){if(/t\d\d:\d\d.*(z|[+-]\d\d:?\d\d)$/.test(s)){const q=new Date(s.toUpperCase().replace(/([+-]\d\d)(\d\d)$/,"$1:$2"));return isNaN(q)?null:q}[,y,m,d]=x}
  else if(x=s.match(/(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4}|\d\d)\b/))[,d,m,y]=x;
  else if(x=s.match(/(\d{1,2})\.?\s+([a-zä]{3})[a-zä]*\.?,?\s+(\d{4})/)){d=x[1];m=MON[x[2]];y=x[3]}
  else if(x=s.match(/([a-zä]{3})[a-zä]*\.?\s+(\d{1,2}),?\s+(\d{4})/)){m=MON[x[1]];d=x[2];y=x[3]}
  else if(x=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d\d)\b/))[,m,d,y]=x;
  if(!m||!d||!y)return null;y=+y<100?2000+ +y:+y;const t=s.match(/(\d{1,2}):(\d\d)(?::(\d\d))?\s*(am|pm)?/);let H=t?+t[1]:0;if(t&&t[4])H=H%12+(t[4]==="pm"?12:0);
  const q=new Date(y,m-1,+d,H,t?+t[2]:0,t&&t[3]?+t[3]:0);return isNaN(q)||q.getMonth()!==m-1?null:q}
 /* ganz: Tausenderpunkte oder -kommas sind bei Schritten keine Nachkommastellen */
 function zahl(s,ganz){const x=String(s).replace(/[\u00a0\u202f\u2009']/g," ").match(/-?\d[\d.,]*(?: \d{3}(?!\d))*/);if(!x)return NaN;let t=x[0].replace(/ /g,"").replace(/[.,]$/,"");const a=t.lastIndexOf("."),b=t.lastIndexOf(",");
  if(a>=0&&b>=0)t=a>b?t.replace(/,/g,""):t.replace(/\./g,"").replace(",",".");else if(ganz&&/^\d{1,3}([.,]\d{3})+$/.test(t))t=t.replace(/[.,]/g,"");else t=t.replace(",",".");return parseFloat(t)}
 const tag=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
 const phase=s=>{s=s.toLowerCase();return/tief|deep/.test(s)?"tief":/rem/.test(s)?"rem":/kern|core|leicht/.test(s)?"kern":/wach|awake/.test(s)?"wach":/bett|bed/.test(s)?"bett":/schl[aä]f|asleep/.test(s)?"schlaf":""};
 const NAME={schritte:"Schritte",schlaf:"Schlaf",puls:"Ruhepuls",gewicht:"Gewicht",energie:"Verbrannte Kalorien"};
 /* Überschriften auch dann verstehen, wenn die Beschreiben-Funktion sie leicht umbenannt hat */
 const feld=(n,f)=>{n=/^schritt/.test(n)?"schritte":/^schlaf/.test(n)?"schlaf":/puls|herz/.test(n)?"puls":/^gewicht/.test(n)?"gewicht":/energie|^aktiv|kalorie/.test(n)?"energie":n;f=/^wert/.test(f)?"wert":/^end/.test(f)?"ende":/^(start|zeit|dat)/.test(f)?n==="schlaf"?"start":"zeit":f;return n+" "+f};
 function lies(text){const A={},tage={},fehler=[],gefunden={},T=d=>tage[d]||(tage[d]={});let k="";
  for(const z of String(text).split(/\r?\n/)){const s=z.trim().replace(/^(#+)\s*aktive?[\s_]+(energie|kalorien)/i,"$1energie"),x=s.match(/^#+\s*([a-zäöü]+)[\s_:-]+([a-zäöü]+)/i);if(x){k=feld(x[1].toLowerCase(),x[2].toLowerCase());A[k]=A[k]||[]}else if(s&&k&&!/^[([]/.test(s))A[k].push(s)}
  if(!Object.keys(A).length)return{tage,gefunden,fehler:["Der Text enthält keine Abschnitte mit #. Bitte die Vorlage noch einmal einfügen."]};
  const paare=(n,...F)=>{const L=F.map(f=>A[n+" "+f]||[]);if(!L.some(x=>x.length)){if(F.some(f=>A[n+" "+f]))fehler.push(`${NAME[n]}: keine Werte erhalten. Darf der Kurzbefehl das in Health lesen?`);return[]}
   if(L.some(x=>x.length!==L[0].length)){fehler.push(`${NAME[n]}: Es kamen unterschiedlich viele Einträge an (${L.map((x,i)=>`${x.length} ${F[i]}`).join(", ")}).`);return[]}return L[0].map((_,i)=>L.map(x=>x[i]))};
  const einzeln=(n,feld,von,bis,ganz)=>{const S={};let schlecht="";for(const[z,w]of paare(n,"zeit","wert")){const d=zeit(z),v=zahl(w,ganz);if(!d||isNaN(v)){schlecht=schlecht||(!d?z:w);continue}if(v<von||v>bis)continue;const t=tag(d);(S[t]=S[t]||[]).push([+d,n==="energie"&&/kj/i.test(w)?v/4.184:v])}
   if(schlecht)fehler.push(`${NAME[n]}: „${schlecht.slice(0,40)}“ konnte ich nicht lesen.`);const N=Object.keys(S);for(const t of N)T(t)[feld]=feld==="en"?Math.round(S[t].reduce((a,x)=>a+x[1],0)):feld==="st"?Math.round(Math.max(...S[t].map(x=>x[1]))):Math.round(S[t].sort((a,b)=>a[0]-b[0]).at(-1)[1]*10)/10;if(N.length)gefunden[n]=N.length};
  einzeln("schritte","st",1,2e5,true);einzeln("puls","rp",25,150);einzeln("gewicht","gw",30,250);einzeln("energie","en",0.5,2e4);
  /* Schlaf: jede Minute zählt nur einmal, auch wenn iPhone und Watch beide etwas melden; Nacht gehört zum Tag des Aufwachens */
  const N={},RANG={bett:1,schlaf:2,wach:3,kern:4,rem:5,tief:6};let schlecht="";
  for(const[a,b,w]of paare("schlaf","start","ende","wert")){const x=zeit(a),y=zeit(b),p=phase(w);if(!x||!y||!p){schlecht=schlecht||(!x?a:!y?b:w);continue}if(y<=x||y-x>864e5)continue;const t=tag(new Date(+y+6*36e5)),M=N[t]=N[t]||new Map();
   for(let i=Math.round(x/6e4);i<Math.round(y/6e4);i++)if((RANG[M.get(i)]||0)<RANG[p])M.set(i,p)}
  if(schlecht)fehler.push(`Schlaf: „${schlecht.slice(0,40)}“ konnte ich nicht lesen.`);
  /* Pausen über 60 Minuten trennen Blöcke: der längste ist die Nacht, der Rest zählt als Nickerchen */
  let n=0;const ist=p=>p&&p!=="bett"&&p!=="wach",B0={tief:"T",rem:"R",kern:"K",schlaf:"S",wach:"W"};
  for(const t in N){const M=N[t],S=[...M.keys()].filter(i=>ist(M.get(i))).sort((a,b)=>a-b);if(!S.length)continue;const B=[[S[0],S[0],0]];
   for(const i of S){let b=B.at(-1);if(i-b[1]>60)B.push(b=[i,i,0]);b[1]=i;b[2]++}
   const H=B.reduce((a,b)=>b[2]>a[2]?b:a),z={tief:0,rem:0,kern:0,schlaf:0,wach:0};let V="",p0="",l=0,ww=0;
   for(let i=H[0];i<=H[1]+1;i++){const p=i>H[1]?"":ist(M.get(i))?M.get(i):"wach";if(p){z[p]++;if(p==="wach"&&p0!=="wach")ww++}if(p!==p0){if(p0)V+=B0[p0]+l;p0=p;l=0}l++}
   const[y,m,d]=t.split("-").map(Number),null0=Math.round(new Date(y,m-1,d)/6e4),nap=S.length-H[2];
   T(t).sl={m:H[2],tief:z.tief,rem:z.rem,kern:z.kern,wach:z.wach,von:H[0]-null0,bis:H[1]+1-null0,ww,z:V,...(nap?{nap}:{})};n++}
  if(n)gefunden.schlaf=n;return{tage,gefunden,fehler}}
 return{lies,zeit,zahl,NAME}})();
