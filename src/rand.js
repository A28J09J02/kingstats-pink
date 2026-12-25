/* Untere Leiste auf dem iPhone: größte gesehene Bildhöhe und größten Rand unten merken, weil iOS nach Tastatur oder App-Wechsel
   zeitweise kleinere Werte meldet. Nur als App vom Homescreen, nie höher als der Bildschirm. */
const RAND=(()=>{const an=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches,M={},vv=window.visualViewport,pr=document.createElement("div");
 pr.style.cssText="position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none";
 const tippt=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||"");let t;
 function miss(){if(!an()||document.hidden||tippt()||!vv||vv.scale>1.01||Math.abs(vv.offsetTop)>.5)return;if(!pr.isConnected)document.body.append(pr);scrollTo(0,0);
  const q=innerWidth>innerHeight,m=M[q]=M[q]||{h:0,s:0},hoch=(q?Math.min:Math.max)(screen.width,screen.height);m.h=Math.max(m.h,Math.min(vv.height,hoch));m.s=Math.max(m.s,pr.offsetHeight);
  const st=document.documentElement.style;st.setProperty("--hoch",m.h+"px");st.setProperty("--unten",m.s+"px")}
 const bald=ms=>{clearTimeout(t);t=setTimeout(miss,ms)};
 vv?.addEventListener("resize",()=>bald(150));addEventListener("orientationchange",()=>bald(400));addEventListener("pageshow",()=>bald(60));addEventListener("focusout",()=>{setTimeout(()=>{if(!tippt())scrollTo(0,0)},120);bald(600)});document.addEventListener("visibilitychange",()=>bald(300));
 return{miss,info:()=>`${Math.round(document.getElementById("page").offsetHeight)}/${innerHeight}/${screen.height}, ${getComputedStyle(document.getElementById("phone")).paddingTop}/${pr.offsetHeight}px`}})();
