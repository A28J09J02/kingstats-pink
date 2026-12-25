/* Lebensmittelsuche: Grundnahrungsmittel (BLS 4.0), Markenprodukte Deutschland (Open Food Facts), eine zusätzliche Liste aus dem
   privaten Daten-Repo und die Live-Suche in Open Food Facts. Synonyme, Mehrzahl und Tippfehler werden verstanden. */
const SUCHE=(()=>{
let BLS=null,BLSM={felder:[],einheiten:{}},SU={off:null,yz:null,offF:["kcal","p","c","f","fib","sug","salt"],cache:new Map(),hits:[],pend:null};
const qWords=q=>EK.norm(q).split(/\s+/).filter(Boolean),n1=x=>(Math.round(x*10)/10).toLocaleString("de-DE");
const portName=f=>{const m=String(f.portion&&f.portion.label||"").match(/^\s*[\d.,]*\s*([A-Za-zÄÖÜäöüß]{3,})/);return m&&!/^(g|ml|gramm|portion)$/i.test(m[1])?m[1]:"Portion"};
const SMART=[
 /* Snacks & Süßes – [Muster, Einheit, g/ml je Einheit, optional zweite Einheit [Name, g]] */
 [/pringles|stapelchips/,"Chip",2.5],[/tortilla chips|tortillachips|nachos/,"Chip",4],[/flips|crunchips|funny frisch/,"Handvoll",25],[/chips/,"Chip",2.5,["Handvoll",25]],
 [/oreo/,"Keks",11],[/butterkeks|leibniz/,"Keks",4.5],[/keks|cookie|plaetzchen|biskuit|biscuit/,"Keks",12],
 [/gummibaer|goldbaer/,"Bärchen",2.2,["Handvoll",30]],[/haribo|fruchtgummi|weingummi|gummi|lakritz|bonbon/,"Stück",4,["Handvoll",30]],
 [/praline|konfekt|trueffel|lindor|raffaello|rocher|toffifee/,"Praline",12],[/marshmallow/,"Marshmallow",5],
 [/protein.*riegel|riegel.*protein|barebells|proteinbar|protein bar/,"Riegel",50],[/snickers|\bmars\b|bounty/,"Riegel",50],[/riegel|twix|duplo|hanuta|knoppers/,"Riegel",25],
 [/magnum|cornetto|nogger|solero|calippo|eis am stiel/,"Stück",75],[/\beis\b|speiseeis|eiscreme|gelato|softeis/,"Kugel",50],
 [/schokolade|schoko\b|zartbitter|vollmilch|milka|ritter sport|lindt/,"Stück",5,["Reihe",25]],
 /* Backwaren & Fertiges */
 [/muffin/,"Muffin",90],[/kuchen|torte/,"Stück",120],[/donut|berliner|krapfen/,"Stück",70],[/croissant/,"Croissant",60],[/pfannkuchen|eierkuchen|crepe/,"Stück",80],
 [/reiswaffel|reiskuchen|puffreis/,"Waffel",8],[/cracker|kraecker/,"Cracker",4],[/salzstange/,"Stange",3],[/knaeckebrot/,"Scheibe",10],[/toast/,"Scheibe",25],
 [/broetchen|semmel/,"Brötchen",60],[/brezel|laugen/,"Brezel",80],[/bagel/,"Bagel",90],[/wrap|tortilla/,"Wrap",60],[/burger/,"Burger",200],
 [/nugget/,"Nugget",18],[/fischstaebchen/,"Stäbchen",28],[/kroket/,"Krokette",25],[/sushi|maki/,"Stück",25],[/pizza/,"Pizza",350,["Stück",100]],[/doener/,"Döner",400],
 [/suppe|eintopf/,"Teller",300],[/pueree|\bbrei\b/,"Portion",200],
 [/reis.*gekocht|gekocht.*reis/,"Portion",200],[/(nudeln|spaghetti|pasta|teigwaren).*gekocht/,"Portion",250],[/beeren/,"Portion",150],[/salat/,"Portion",150],
 [/aufstrich/,"Portion",20],[/brot\b/,"Scheibe",45],
 [/ketchup|mayo|mayonnaise|senf|remoulade|dressing|sosse|sauce|grillsauce|bbq/,"Portion",15],
 [/olivenoel|rapsoel|sonnenblumenoel|\boel\b/,"Esslöffel",10],[/butter|margarine/,"Portion",10],
 [/honig/,"Teelöffel",10],[/marmelade|konfituere|nutella|nuss nougat|schokoaufstrich/,"Portion",20],[/zucker\b/,"Teelöffel",4],
 /* Getränke & Milchprodukte */
 [/kaffee|espresso|cappuccino|latte/,"Tasse",150],[/\btee\b/,"Tasse",200],
 [/milch\b|kakao|haferdrink|sojadrink|mandeldrink/,"Tasse",200],[/saft|nektar|schorle|smoothie/,"Glas",200],
 [/cola|limonade|\blimo|eistee|energy/,"Dose",330],[/\bbier|pils|radler/,"Flasche",500],[/\bwein\b|sekt/,"Glas",150],
 [/proteinpulver|eiweisspulver|whey|casein|isolat/,"Messlöffel",30],
 [/joghurt|skyr|quark|pudding/,"Becher",150],[/mozzarella/,"Kugel",125],[/kaese|gouda|emmentaler|cheddar/,"Scheibe",25],
 [/salami/,"Scheibe",8],[/schinken|aufschnitt|lyoner|mortadella|bierschinken/,"Scheibe",15],[/wuerstchen|bockwurst|wiener/,"Würstchen",100],[/bratwurst/,"Bratwurst",150],
 [/huehnerei|\bei\b|\beier\b|spiegelei|ruehrei/,"Ei",60],[/haferflocken|hafer flocken|muesli|granola/,"Portion",50],[/cornflakes|cerealien/,"Portion",30],
 [/nudeln|spaghetti|pasta|penne|fusilli/,"Portion",125],[/\breis\b/,"Portion",75],[/kartoffel/,"Kartoffel",80],
 /* Obst, Gemüse, Nüsse */
 [/\bapfel\b/,"Apfel",180],[/\bbanane\b/,"Banane",120],[/orange|apfelsine/,"Orange",180],[/mandarine|clementine/,"Mandarine",70],[/\bkiwi/,"Kiwi",75],
 [/\bbirne\b/,"Birne",170],[/pfirsich|nektarine/,"Pfirsich",130],[/\btomate\b/,"Tomate",70],[/paprika/,"Paprika",150],[/avocado/,"Avocado",150],
 [/weintraube|trauben/,"Traube",5,["Handvoll",80]],[/erdbeer/,"Erdbeere",15,["Portion",150]],[/kirsche/,"Kirsche",8],[/dattel/,"Dattel",8],[/feige/,"Feige",40],
 [/pflaume|zwetschge/,"Pflaume",40],[/aprikose/,"Aprikose",45],[/olive/,"Olive",4],[/karotte|moehre/,"Karotte",80],[/zwiebel/,"Zwiebel",80],[/gurke/,"Gurke",300],
 [/mandel/,"Mandel",1.2,["Handvoll",30]],[/walnuss|walnuesse/,"Walnuss",4,["Handvoll",30]],[/cashew/,"Cashew",1.7,["Handvoll",30]],
 [/haselnuss|haselnuesse/,"Haselnuss",1.2,["Handvoll",30]],[/erdnuss|erdnuesse|peanut/,"Erdnuss",0.8,["Handvoll",30]],[/pistazie/,"Pistazie",0.8,["Handvoll",30]],
 [/nuss|nuesse|studentenfutter/,"Handvoll",30],
 [/haehnchenbrust|putenbrust|steak|schnitzel|lachs|filet/,"Stück",150],[/frikadelle|bulette/,"Frikadelle",80]];
/* Passende Einheiten nach Produktname (und Marke): erste Treffer-Zeile, ggf. mit zweiter Einheit */
function smartUnits(f){const n=" "+EK.norm(f.name+" "+(f.marke||""))+" ";
 for(const[re,l,g,x]of SMART)if(re.test(n)){const sub=v=>`≈ ${n1(v)} ${/Glas|Tasse|Dose|Flasche/.test(l)?"ml":"g"}`,U=[{k:"smart",label:l,g,sub:sub(g)}];
  if(x&&x[0]!==l)U.push({k:"smart2",label:x[0],g:x[1],sub:`≈ ${n1(x[1])} g`});return U}
 return[]}
function offFood(p){const n=p.nutriments||{},k=n["energy-kcal_100g"]??(n.energy_100g!=null?n.energy_100g/4.184:null);
 if(k==null)return null;const sq=+p.serving_quantity;
 return{id:"off:"+p.code,name:p.product_name_de||p.product_name||"Produkt "+p.code,marke:(p.brands||"").split(",")[0].trim(),src:"off:"+p.code,
  n:{kcal:Math.round(k),p:n.proteins_100g??null,c:n.carbohydrates_100g??null,f:n.fat_100g??null,fib:n.fiber_100g??null,sug:n.sugars_100g??null,salt:n.salt_100g??null},
  portion:sq>0?{g:sq,label:p.serving_size||sq+" g"}:null,...offPack(p)}}
/* Packungsgröße und Stückzahl aus Open Food Facts lesen: "20 x 21 g", "1 l", "500 g", product_quantity */
function offPack(p){const q=String(p.quantity||""),o={},num=x=>+String(x).replace(",",".");let m;
 const F={kg:1000,g:1,l:1000,ml:1,cl:10};
 if(m=q.match(/(\d+)\s*[x×]\s*([\d.,]+)\s*(kg|g|ml|cl|l)\b/i)){const each=num(m[2])*F[m[3].toLowerCase()];o.pack={g:+m[1]*each,label:q.trim()};o.stk={g:each,max:+m[1]}}
 else if(m=q.match(/([\d.,]+)\s*(kg|g|ml|cl|l)\b/i)){o.pack={g:num(m[1])*F[m[2].toLowerCase()],label:q.trim()}}
 else if(+p.product_quantity>0)o.pack={g:+p.product_quantity,label:p.product_quantity+" "+(p.product_quantity_unit||"g")};
 if(/\b(ml|cl|l)\b/i.test(q)||/ml/i.test(p.product_quantity_unit||""))o.liquid=true;
 return o}
/* Open Food Facts: höchstens 10 s warten, sonst gilt es als nicht erreichbar (Funkloch, überlasteter Server) */
const offFetch=u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);return fetch(u,{signal:c.signal}).finally(()=>clearTimeout(t))};
const OFF_F="code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_size,quantity,product_quantity,product_quantity_unit";
const SU_SYN={nudel:["teigwaren","nudel"],nudeln:["teigwaren","nudel"],pasta:["teigwaren"],spaghetti:["teigwaren","spaghetti"],penne:["teigwaren"],fusilli:["teigwaren"],
 makkaroni:["teigwaren"],tagliatelle:["teigwaren"],ei:["huehnerei"],eier:["huehnerei"],vollei:["huehnerei"],spiegelei:["huehnerei gebraten","spiegelei"],ruehrei:["ruehrei","huehnerei"],
 eiweiss:["huehnerei eiklar","eiklar"],eiklar:["eiklar"],eigelb:["eigelb"],haferflocken:["hafer flocken","haferflocken"],quark:["speisequark","quark"],magerquark:["speisequark magerstufe","magerquark"],
 haehnchenbrust:["haehnchen brustfilet","haehnchenbrust"],huehnchen:["haehnchen"],huhn:["haehnchen","huhn"],chicken:["haehnchen"],pute:["pute"],putenbrust:["pute brust","putenbrust"],
 hack:["hackfleisch"],gehacktes:["hackfleisch"],pommes:["pommes frites"],fritten:["pommes frites"],broetchen:["broetchen","weizenbroetchen"],semmel:["broetchen"],
 kartoffeln:["kartoffel"],tomaten:["tomate"],gurken:["gurke"],aepfel:["apfel"],birnen:["birne"],erdbeeren:["erdbeere"],bananen:["banane"],moehren:["karotte","moehre"],
 karotten:["karotte"],paprika:["paprikaschote","paprika"],zwiebeln:["zwiebel"],wasser:["trinkwasser","mineralwasser","wasser"],cola:["cola"],kaffee:["kaffee"],
 milch:["vollmilch","milch"],hmilch:["h vollmilch","h milch"],joghurt:["joghurt"],griechischer:["joghurt griechischer art","griechisch"],butter:["butter"],kaese:["kaese"],
 reiswaffel:["reiswaffel","puffreis"],reiswaffeln:["reiswaffel","puffreis"],oel:["oel"],olivenoel:["olivenoel","olive oel"],erdnussbutter:["erdnussmus","erdnussbutter"],
 nutella:["nuss nougat creme","nougatcreme"],skyr:["skyr"],proteinpulver:["protein"],whey:["whey","molke"],
 schnitzel:["schnitzel"],doener:["doener"],burger:["hamburger","burger","cheeseburger"],pizza:["pizza"],lachs:["lachs"],thunfisch:["thunfisch"],
 vollkornbrot:["vollkornbrot"],toast:["toastbrot","toast"],brot:["brot"],muesli:["muesli"],cornflakes:["cornflakes","maisflocken"],avocado:["avocado"],
 linsen:["linse"],bohnen:["bohne"],kichererbsen:["kichererbse"],erbsen:["erbse"],nuesse:["nuss","nuesse"],mandeln:["mandel"],walnuesse:["walnuss"]};
/* Wortstamm für die Suche: einfache deutsche Mehrzahl-Endungen abschneiden (mind. 3 Buchstaben bleiben) */
const suStem=w=>{for(const e of["en","er","e","n","s"])if(w.endsWith(e)&&w.length-e.length>=4)return w.slice(0,-e.length);return w};
/* Wortschatz des BLS für die Tippfehler-Suche (einmal aufgebaut) */
let SU_VOC=null;
function suVoc(){if(SU_VOC||!BLS)return SU_VOC;const ni=2+BLSM.felder.length,V=new Set();for(const r of BLS)for(const w of String(r[ni]).split(" "))if(w.length>=4)V.add(w);
 for(const r of(SU.off||[]))for(const w of r[r.length-1].split(" "))if(w.length>=4)V.add(w);SU_VOC=[...V];return SU_VOC}
/* Damerau-Levenshtein mit Abbruch über Grenze k */
function suDist(a,b,k){if(Math.abs(a.length-b.length)>k)return k+1;const m=a.length,n=b.length;let p2=null,p=Array.from({length:n+1},(_,j)=>j);
 for(let i=1;i<=m;i++){const c=[i];let mn=i;for(let j=1;j<=n;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
   if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<mn)mn=v}if(mn>k)return k+1;p2=p;p=c}return p[n]}
/* Kandidaten je Suchwort: Wort, Stamm, Synonyme (+ ähnliche Wörter bei Tippfehlern) */
function suCands(w,fuzzy){const syn=SU_SYN[w]||SU_SYN[suStem(w)]||[],c=new Set(syn.length&&w.length<=3?[]:[w,suStem(w)]);for(const x of syn)c.add(x);
 if(fuzzy&&w.length>=5){const k=w.length>=8?2:1;for(const v of suVoc()||[])if(v[0]===w[0]&&suDist(w,v,k)<=k)c.add(v)}
 return[...c].filter(x=>x.length>=2)}
/* Treffer-Bewertung: 0 = Name beginnt mit dem Suchbegriff … je kleiner, desto weiter oben; dazu Länge des Namens */
function suScore(t,tc,raw,C2){const qs=raw.join(" "),qj=raw.join("");
 if(t.trim()===qs||C2.length===1&&C2[0].some(x=>t.trim()===x))return 0;
 if(t.startsWith(qs+" ")||(raw.length>1&&tc.startsWith(qj)))return 1;
 if(C2[0].some(x=>t.startsWith(x+" ")))return 2;if(C2[0].some(x=>t.startsWith(x)))return 3;
 if(C2[0].some(x=>t.includes(" "+x)))return 4;return 5}
/* Einfache Zubereitung bevorzugen: „roh“, „gekocht“ vor Gerichten mit vielen Zutaten */
const suPlain=(t,raw)=>(/\b(roh|gekocht|natur)\b/.test(t)?-150:/\bmit\b/.test(t)?120:0)+(/^[^\s,(]+-/.test(raw)?300:0)
 +(/\b(herz|leber|magen|niere|innereien|zunge|kutteln|blut)\b/.test(t)?400:0)+(/\b(brustfilet|brust|keule|filet)\b/.test(t)?-80:0);
function suMatch(rows,ni,q,lim,nofuzzy){const raw=qWords(q);if(!raw.length||!rows)return[];
 const run=fuzzy=>{const C2=raw.map(w=>suCands(w,fuzzy)),CN=C2.map(cs=>cs.map(x=>[x,x.replace(/ /g,"")])),L=[];
  for(const r of rows){const t=r[ni],tc=r._tc||(r._tc=t.replace(/ /g,""));if(CN.every(cs=>cs.some(([x,xn])=>t.includes(x)||tc.includes(xn))))
   L.push([suScore(t,tc,raw,C2)*1000+t.length+suPlain(t,String(r[1])),r])}return L};
 let L=run(false);if(L.length<3&&!nofuzzy){const F=run(true);const seen=new Set(L.map(x=>x[1]));for(const x of F)if(!seen.has(x[1]))L.push([x[0]+5000,x[1]])}
 return L.sort((a,b)=>a[0]-b[0]).slice(0,lim).map(x=>x[1])}
function suSearch(q){return BLS?suMatch(BLS,2+BLSM.felder.length,q,40):[]}

function suFromOff(r){const n={};SU.offF.forEach((k,i)=>n[k]=r[3+i]);const b=3+SU.offF.length,pg=r[b],pk=r[b+1];
 const id=String(r[0]).startsWith("yazio:")?r[0]:"off:"+r[0];return{id,name:r[1],marke:r[2]||undefined,src:id,n,portion:pg>0?{g:pg,label:pg+(r[b+2]?" ml":" g")}:null,pack:pk>0?{g:pk,label:pk+" g"}:undefined,liquid:!!r[b+2]}}
const suTxt=v=>v&&typeof v==="object"&&!Array.isArray(v)?(v.de||v.main||Object.values(v)[0]||""):Array.isArray(v)?v.join(", "):v;
function suHit(x){if(!x)return x;const o={...x};o.product_name_de=suTxt(x.product_name_de)||(x.product_name&&typeof x.product_name==="object"?x.product_name.de:undefined);
 o.product_name=suTxt(x.product_name);o.brands=suTxt(x.brands);o.quantity=suTxt(x.quantity);o.serving_size=suTxt(x.serving_size);return o}

/* Datenbank-Eintrag → Lebensmittel der App: Werte v gelten für eine Portion (pg Gramm, Name pl) */
function fertig(f,art){const n=f.n;if(n.kcal==null)return null;const sm=smartUnits(f)[0],P=f.portion&&f.portion.g>0?f.portion.g:0,pn=portName(f);let pg=P||(sm?sm.g:100),pl=P?(pn==="Portion"&&sm&&Math.abs(sm.g-P)<P*.35?sm.label:pn):sm?sm.label:"Portion";if(f.stk&&f.stk.g){pg=f.stk.g;pl=pn!=="Portion"?pn:sm?sm.label:"Stück"}
 const v={};for(const k of["kcal","p","c","f"])v[k]=Math.round((n[k]||0)*pg)/100;return{id:f.id,n:f.marke&&!EK.norm(f.name).includes(EK.norm(f.marke))?`${f.name} (${f.marke})`:f.name,pl,pg,v,art}}
const ausBls=r=>fertig({id:"bls:"+r[0],name:r[1],n:{kcal:r[2],p:r[3],c:r[4],f:r[5]}},"b");
let laedt=null;
/* BLS und Markenprodukte liegen neben der App, die zusätzliche Liste nur im privaten Repo */
function lade(){return laedt||(laedt=(async()=>{
 try{const j=await(await fetch("daten/bls.json")).json();BLSM={felder:j.felder,einheiten:j.einheiten||{}};BLS=j.rows.map(r=>[...r,EK.norm(r[1])])}catch(e){laedt=null}
 try{const j=await(await fetch("daten/off_de.json")).json();SU.offF=j.felder;SU.off=j.rows.map(r=>[...r,EK.norm(r[1]+" "+(r[2]||""))])}catch(e){laedt=null}
 SU_VOC=null;extra()})())}
let ex=false;async function extra(){if(SU.yz||ex)return;ex=true;try{let t=await KV.get("liste");if(!t&&DB.an()){t=await DB.roh("datenbank/liste.json");if(t)KV.set("liste",t)}if(t)SU.yz=JSON.parse(t).rows.map(r=>["yazio:"+r[0],...r.slice(1),EK.norm(r[1]+" "+(r[2]||""))])}catch(e){}ex=false}
const grund=q=>BLS?suMatch(BLS,2+BLSM.felder.length,q,25).map(ausBls).filter(Boolean):[];
const marken=q=>[...(SU.off?suMatch(SU.off,SU.off[0].length-1,q,15):[]),...(SU.yz?suMatch(SU.yz,SU.yz[0].length-1,q,20,true):[])].map(suFromOff).map(f=>fertig(f,"m")).filter(Boolean);
/* live: 700 ms nach dem letzten Buchstaben, höchstens 8 Suchen pro Minute; ruft fertig(Liste|null) */
const schl=q=>qWords(q).join(" ");
function live(q,cb){clearTimeout(SU.pend);const k=schl(q);if(k.length<3)return;if(SU.cache.has(k))return;SU.pend=setTimeout(async()=>{const t=Date.now();SU.hits=SU.hits.filter(x=>t-x<6e4);if(SU.hits.length>=8)return cb(k);SU.hits.push(t);let L=null;
 try{const r=await offFetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q.trim())}&langs=de&page_size=30&boost_phrase=true&fields=${OFF_F}`);if(r.ok)L=((await r.json()).hits||[]).map(suHit).map(offFood).filter(Boolean)}catch(e){}
 if(L){const s=new Set();SU.cache.set(k,L.filter(f=>!s.has(f.id)&&s.add(f.id)).map(f=>fertig(f,"m")).filter(Boolean));if(SU.cache.size>60)SU.cache.delete(SU.cache.keys().next().value)}cb(k)},700)}
/* Barcode → {f} gefunden, {name} bekannt ohne Nährwerte, {} unbekannt, {offline:1} */
async function code(c){try{const r=await offFetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${OFF_F}`),j=await r.json(),p=j.status===1&&j.product?{...j.product,code:c}:null,f=p&&offFood(p);if(f)return{f:fertig(f,"m")};return p?{name:p.product_name_de||p.product_name||""}:{}}catch(e){return{offline:1}}}
return{lade,extra,grund,marken,live,liveDa:q=>SU.cache.get(schl(q)),bereit:()=>!!BLS,code}})();
