/* Wetter für Einheiten draußen. Ohne Oberfläche, getestet in tests/wetter_test.js.
   Vorhersage: Open-Meteo (CC BY 4.0). Dorthin geht nur der auf etwa 1 km gerundete Ort, gespeichert wird er bei den eigenen Daten. */
const WETTER=(()=>{
 const EIS=[56,57,66,67],SCHNEE=[71,73,75,77,85,86],API="https://api.open-meteo.com/v1/forecast?",ORTE="https://geocoding-api.open-meteo.com/v1/search?";
 const url=o=>API+new URLSearchParams({latitude:o.lat,longitude:o.lon,hourly:"temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_gusts_10m",daily:"sunrise,sunset",forecast_days:5,timezone:"auto"});
 /* Antwort → {Tag: {h: {Stunde: {T, A gefühlt, pp %, mm, code, g Böen}}, auf, unter}}; Regen steht bei Open-Meteo für die Stunde davor */
 function lesen(j){const H=j.hourly,D={};H.time.forEach((t,i)=>{if(H.temperature_2m[i]==null)return;const d=t.slice(0,10);(D[d]=D[d]||{h:{}}).h[+t.slice(11,13)]={T:H.temperature_2m[i],A:H.apparent_temperature[i]??H.temperature_2m[i],pp:H.precipitation_probability[i]||0,mm:H.precipitation[i]||0,code:H.weather_code[i]||0,g:H.wind_gusts_10m[i]||0}});
  const st=x=>+(x||"").slice(11,13)+ +(x||"").slice(14,16)/60;j.daily.time.forEach((t,i)=>{if(D[t]){D[t].auf=st(j.daily.sunrise[i]);D[t].unter=st(j.daily.sunset[i])}});return D}
 /* eine Startstunde bewerten: lv 0 gut, 1 geht, 2 lieber nicht */
 function stunde(tag,s,min,rad){const e=Math.ceil(s+min/60),A=[],R=[];for(let i=s;i<=e;i++){const x=tag.h[i];if(!x)return null;A.push(x);if(i>s)R.push(x)}
  const T=Math.min(...A.map(x=>x.T)),Af=Math.min(...A.map(x=>x.A)),Ax=Math.max(...A.map(x=>x.A)),pp=Math.max(...R.map(x=>x.pp)),mm=R.reduce((a,x)=>a+x.mm,0),g=Math.max(...A.map(x=>x.g)),c=A.map(x=>x.code),F=[],f=(l,t)=>F.push([l,t]);
  if(c.some(x=>x>=95))f(2,"Gewitter");if(c.some(x=>EIS.includes(x))||T<=1&&mm>.1)f(2,c.some(x=>SCHNEE.includes(x))?"Schnee und Glätte":"Glätte");else if(c.some(x=>SCHNEE.includes(x)))f(1,"Schnee");
  else if(mm>=.8)f(2,"Regen");else if(pp>=50||mm>=.2)f(rad?2:1,"Regen");if(g>=65)f(2,"Sturmböen");else if(g>=45)f(rad?2:1,"viel Wind");if(Af<=-8)f(2,"starke Kälte");if(Ax>=32)f(2,"Hitze");else if(Ax>=27)f(1,"Wärme");if(rad&&T<12)f(2,"Kälte");
  const lv=Math.max(0,...F.map(x=>x[0]));return{s,lv,grund:(F.find(x=>x[0]===lv)||[0,""])[1],T:Math.round(tag.h[s].T),last:pp*.04+mm*4+Math.max(0,g-30)*.05+Math.max(0,4-Af)*.1+Math.max(0,Ax-22)*.3+(tag.auf!=null&&(s<tag.auf||s+min/60>tag.unter)?3:0)}}
 /* beste Startzeit zwischen 8 und 19 Uhr, ab = früheste Stunde; null ohne Vorhersage */
 function best(tag,min,rad,ab=8){if(!tag)return null;const L=[];for(let s=Math.max(8,ab);s<=19;s++){const x=stunde(tag,s,min,rad);if(x)L.push(x)}if(!L.length)return null;const lv=Math.min(...L.map(x=>x.lv)),G=L.filter(x=>x.lv===lv),b=G.reduce((a,x)=>x.last<a.last-.01?x:a);return{...b,egal:lv===0&&L.length>1&&L.every(x=>x.lv===0)}}
 return{url,orte:q=>ORTE+new URLSearchParams({name:q,count:6,language:"de",format:"json"}),lesen,best}})();
if(typeof module!=="undefined")module.exports=WETTER;
