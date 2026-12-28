const fs=require('fs');const H=new Function(fs.readFileSync(__dirname+'/../src/health.js','utf8')+';return HEALTH')();const A=require('assert');
const f=s=>{const d=H.zeit(s);return d?`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}`:null};
for(const[s,w]of[["25.12.2026, 07:12","2026-12-25 7:12"],["25. Dez. 2026 um 07:12","2026-12-25 7:12"],["25. Dezember 2026 um 00:00:00 MEZ","2026-12-25 0:0"],["Dec 25, 2026 at 7:12 PM","2026-12-25 19:12"],["Jan 20, 2026 at 12:00 AM","2026-1-20 0:0"],["25 Dec 2026 at 07:12","2026-12-25 7:12"],["2026-12-25 07:12","2026-12-25 7:12"],["25.12.26, 23:59","2026-12-25 23:59"],["3. März 2027 um 6:05","2027-3-3 6:5"],["Freitag, 25. Dezember 2026 um 07:12","2026-12-25 7:12"],["31.2.2026","null"],["Quatsch","null"]])A.equal(String(f(s)),w,s);
for(const[s,g,w]of[["8.432",1,8432],["8,432",1,8432],["8432,5",1,8432.5],["12.345 Schritte",1,12345],["72,5 kg",0,72.5],["72.5",0,72.5],["1.234,5",0,1234.5],["56 bpm",0,56],["8 432",1,8432]])A.equal(H.zahl(s,g),w,s);
const T=`#schritte zeit
25.12.2026, 00:00
24.12.2026, 00:00
#schritte wert
8.432
5.100
#schlaf start
24. Dez. 2026 um 23:00
24. Dez. 2026 um 23:10
25. Dez. 2026 um 01:00
25. Dez. 2026 um 03:00
25. Dez. 2026 um 03:10
24. Dez. 2026 um 23:10
#schlaf ende
25. Dez. 2026 um 07:00
25. Dez. 2026 um 01:00
25. Dez. 2026 um 03:00
25. Dez. 2026 um 03:10
25. Dez. 2026 um 06:50
25. Dez. 2026 um 06:50
#schlaf wert
Im Bett
Kern
Tief
Wach
REM
Schlafend
#puls zeit
(Ruhepuls: Startdatum)
#puls wert
#gewicht zeit
20.12.2026, 08:00
#gewicht wert
74,2 kg`;const R=H.lies(T);A.equal(R.tage["2026-12-25"].st,8432);A.deepEqual(R.tage["2026-12-25"].sl.m,450);
A.equal(R.tage["2026-12-25"].sl.wach,10);A.equal(R.tage["2026-12-20"].gw,74.2);console.log("Health-Text: ok");
/* Überschriften, die leicht anders heißen, und stehen gebliebene Platzhalter */
const V=H.lies("## Schritte Startdatum:\n25.12.2026, 00:00\n#Schritte_Wert\n8.432\n#Schlaf Startdatum\n[Startdatum des Schlafs aus 2]\n#Ruheherzfrequenz Zeit\n25.12.2026, 08:00\n#Ruheherzfrequenz Werte\n58");A.equal(V.tage["2026-12-25"].st,8432);A.equal(V.tage["2026-12-25"].rp,58);A.ok(!V.tage["2026-12-25"].sl);

/* aktive Kalorien: je Tag summiert, kJ umgerechnet, andere Überschriften */
const E=H.lies("#energie zeit\n24.12.2026, 00:00\n25.12.2026, 00:00\n26.12.2026, 08:00\n26.12.2026, 09:00\n#energie wert\n512.3459999\n2092 kJ\n100,5 kcal\n50");A.deepEqual(["24","25","26"].map(d=>E.tage["2026-12-"+d].en),[512,500,151]);A.equal(E.gefunden.energie,3);A.equal(H.lies("#Aktivitätsenergie Startdatum\n24.12.2026, 00:00\n#Aktivitätsenergie Wert\n300").tage["2026-12-24"].en,300);A.equal(H.lies("#Aktive_Kalorien Zeit\n24.12.2026, 00:00\n#Aktive_Kalorien Wert\n300").tage["2026-12-24"].en,300);console.log("Energie: ok");
