"use strict";
/* Oberfläche: Heute, Plan, geführte Einheit, Einstellungen. Plan und Dosierung: plan.js, Anpassung: lernen.js,
   Ansagen: stimme.js, Fortschritt und Sicherung: verlauf.js. */
let tm = null, taktIv = null, wake = null;
function stoppe(){ if(tm){clearInterval(tm.iv);tm=null} if(taktIv){clearInterval(taktIv);taktIv=null} }
function countdown(sec,tick,done,piep){
  stoppe();
  const o = {end:Date.now()+sec*1000,total:sec,paused:false,last:null};
  o.iv = setInterval(()=>{
    if(o.paused) return;
    const l = Math.max(0,Math.ceil((o.end-Date.now())/1000));
    if(l!==o.last){ o.last=l; tick(l,o); if(piep&&l<=3&&l>0) ton(660,.08); }
    if(l<=0){ clearInterval(o.iv); if(tm===o) tm=null; done(); }
  },200);
  tm = o; return o;
}
function pauseToggle(){
  if(!tm) return false;
  if(tm.paused){ tm.end = Date.now()+tm.rem; tm.paused=false; }
  else { tm.rem = tm.end-Date.now(); tm.paused=true; }
  return tm.paused;
}
async function wachBleiben(an){
  try{
    if(an && "wakeLock" in navigator) wake = await navigator.wakeLock.request("screen");
    else if(!an && wake){ await wake.release(); wake=null; }
  }catch(e){}
}
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible" && !$("#spieler").hidden) wachBleiben(true); });

/* Eigene Video-Links je Übung. Sie stehen nie im öffentlichen Code: Quelle ist window.VIDEOS (nur lokale Fassung)
   oder eine Liste, die der Nutzer selbst einfügt und die nur in diesem Browser gespeichert wird. */
function videoListe(roh){
  const aus = {};
  if(!roh || typeof roh!=="object") return aus;
  for(const id in roh){
    if(!E[id] || !Array.isArray(roh[id])) continue;
    const l = roh[id].filter(v=>Array.isArray(v) && /^https:\/\/[^\s"'<>]+$/.test(String(v[1]))).map(v=>[String(v[0]||"Video").slice(0,80),String(v[1])]);
    if(l.length) aus[id] = l.slice(0,4);
  }
  return aus;
}
function videos(){
  if(window.VIDEOS) return videoListe(window.VIDEOS);
  try{ return videoListe(JSON.parse(store.get("videos","{}"))); }catch(e){ return {}; }
}
function videoKnoepfe(id){
  const v = videos()[id]; if(!v) return "";
  return '<div class="vid-reihe">'+v.map((x,i)=>'<button type="button" class="btn vid" data-vid="'+id+'" data-vi="'+i+'">▶ '+esc(x[0])+'</button>').join("")+'</div>';
}
function videoZeigen(id,i){
  const v = (videos()[id]||[])[i]; if(!v) return;
  const yt = v[1].match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/), vm = v[1].match(/vimeo\.com\/(\d+)(?:\/(\w+))?/);
  const src = yt ? "https://www.youtube-nocookie.com/embed/"+yt[1]+"?rel=0&playsinline=1" : vm ? "https://player.vimeo.com/video/"+vm[1]+(vm[2]?"?h="+vm[2]:"") : "";
  const angehalten = tm && !tm.paused ? tm : null; if(angehalten) pauseToggle(); Stimme.still();
  const d = document.createElement("div"); d.className = "vid-fenster"; d.id = "vidFenster";
  d.innerHTML = '<div class="vid-innen"><div class="vid-kopf"><b>'+esc(E[id].n)+'</b><button type="button" class="btn" id="vidZu">Schließen</button></div>'+
    (src?'<div class="vid-rahmen"><iframe src="'+esc(src)+'" title="'+esc(v[0])+'" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>':"")+
    '<p class="klein">'+esc(v[0])+' · <a href="'+esc(v[1])+'" target="_blank" rel="noopener">Im Browser öffnen</a>, falls das Video hier nicht startet.</p></div>';
  document.body.appendChild(d);
  const zu = ()=>{ d.remove(); if(angehalten && tm===angehalten && tm.paused) pauseToggle(); };
  d.addEventListener("click",e=>{ if(e.target===d || e.target.id==="vidZu") zu(); });
}
document.addEventListener("click",e=>{
  const b = e.target.closest && e.target.closest("[data-vid]");
  if(b){ e.preventDefault(); videoZeigen(b.dataset.vid,+b.dataset.vi); }
});


const ZEICHEN = {
  haken:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  hoch:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.5L12 5.5l6 6"/></svg>',
  runter:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13M6 12.5l6 6 6-6"/></svg>',
  gleich:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  zu:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ton:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9.5a4 4 0 010 5M18 7a7.5 7.5 0 010 10"/></svg>',
  stumm:'<svg class="zei" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3.5L12 18V6L7.5 10zM16 10l5 5M21 10l-5 5"/></svg>'
};
let schau = 0; /* angezeigter Tag auf der Startseite, 0 = heute */

function stufenText(id,wk){ const l = stufenListe(id); return l ? l[stufeFuer(id,wk)] : ""; }
function zeile(it,wk,b){
  const e = E[it.id], st = stufenText(it.id,wk);
  return '<details class="ue"><summary><span>'+e.n+'</span><span class="dosis">'+dosis(it,wk,b)+'</span></summary><div class="wie"><div class="anim" data-anim="'+it.id+'" data-wk="'+stufeFuer(it.id,wk)+'"></div>'+(st?'<p class="stufe"><b>Deine Stufe:</b> '+st+'</p>':"")+'<p>'+e.h+'</p>'+(e.c?'<p><b>Achte auf:</b> '+e.c+'</p>':"")+videoKnoepfe(it.id)+'</div></details>';
}
function tagDatum(nr){ const s = store.get("start",""); if(!s) return null; const d = new Date(s+"T00:00:00"); d.setDate(d.getDate()+nr-1); return d; }
const datumVon = nr => { const d = tagDatum(nr); return d ? d.getDate()+"."+(d.getMonth()+1)+"." : ""; };
function formKnoepfe(nr){
  const f = store.get("form_"+nr,"gut");
  return '<fieldset class="form"><legend>Wie geht es dir?</legend>'+FORMEN.map(x=>'<button type="button" class="wahl" data-form="'+nr+':'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>').join("")+'</fieldset>';
}
function ttKnopf(nr){
  const d = wtagVon(nr), wk = wocheVon(nr), tt = store.get("tt_"+wk,"");
  const k = (v,t) => '<button type="button" class="btn" data-tt="'+wk+':'+v+'">'+t+'</button>';
  if(d===0) return tt==="mo" ? k("","Doch kein Tischtennis") : k("mo","Heute ist Tischtennis");
  if(d===3){
    if(tt==="mo") return '<p class="klein">Tischtennis war am Montag, deshalb heute Kraft A.</p>';
    return tt==="do" ? k("","Doch kein Tischtennis") : k("do","Heute ist Tischtennis");
  }
  return "";
}
const signatur = st => st.map(s=>s.id+s.satz+s.seite).join();
function laufHolen(){
  const l = lies("lauf",null);
  if(!l || l.d!==iso(new Date())) return null;
  const st = schritte(l.nr);
  return l.sig===signatur(st) && l.i>0 && l.i<st.length ? l : null;
}
const WTL = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const ZW = [["Gestützte tiefe Hocke","1–2 Minuten an der Sprossenwand oder am Türrahmen"],["Schulterkreisen unter Spannung","3 langsame Kreise je Richtung und Seite"],["Brustöffnung","Fäuste seitlich an den Brustkorb, Ellbogen nach hinten schieben, 3 Sekunden halten, dreimal"]];
function hauptFigur(p){
  for(const b of p.b) for(const it of b.u) if(it.k==="k") return it.id;
  return (p.b[1]||p.b[0]).u[0].id;
}
function zeigeHeute(){
  const h = heuteNr(), ziel = $("#heute");
  let html = "";
  if(!h){
    html = '<h1>Wann geht es los?</h1><p class="lead">8 Wochen, jeden Tag rund 30 Minuten. Jede Woche beginnt am Montag. Wählst du einen anderen Tag, beginnt der Plan am Montag dieser Woche.</p><div class="reihe"><button class="btn haupt gross" id="startHeute" type="button">Diese Woche beginnen</button><label class="feld"><span>Oder ein anderer Tag</span><input type="date" id="startDatum"></label></div>'+
      '<p class="klein">Schon einmal trainiert, aber auf einem anderen Gerät? <a href="#hinweise" data-sprung="sicherung">Sicherung einlesen</a></p>';
    ziel.innerHTML = html;
    $("#startHeute").onclick = ()=>{ store.set("start",montag(new Date())); alles(); };
    $("#startDatum").onchange = e=>{ if(e.target.value){ store.set("start",montag(new Date(e.target.value+"T00:00:00"))); alles(); } };
    return;
  }
  if(h>TAGE && !schau){
    const fertig = [...Array(TAGE)].filter((_,i)=>erledigt(i+1)).length;
    ziel.innerHTML = '<h1>Die 8 Wochen sind geschafft</h1><p class="lead">'+fertig+' von '+TAGE+' Tagen erledigt. Trag unter „Fortschritt“ die Messwerte für Woche 8 ein und vergleiche. Ein neuer Durchgang übernimmt deine Stufen und Wiederholungen.</p><div class="reihe"><button class="btn haupt gross" id="neuStart" type="button">Neuen Durchgang beginnen</button><a class="btn" href="#fortschritt">Fortschritt ansehen</a></div>';
    $("#neuStart").onclick = ()=>{ if(confirm("Neuen Durchgang beginnen? Häkchen, Tagesform und Tischtennis-Tage werden zurückgesetzt. Messwerte, Verlauf und deine Stufen bleiben.")){ laufAbrechnen(); neuerDurchgang(); store.set("start",montag(new Date())); alles(); } };
    return;
  }
  const nr = schau || klemme(h,1,TAGE), istHeute = nr===h, wk = wocheVon(nr), p = tagPlan(nr), ok = erledigt(nr), [t1,...t2] = p.t.split(" · ");
  const lauf = laufHolen(), weiterHier = lauf && lauf.nr===nr, d = tagDatum(nr);
  html += '<div class="woche-leiste" role="group" aria-label="Woche '+(wk+1)+'">'+WTAG.map((t,i)=>{ const n = wk*7+i+1, o = erledigt(n); return '<button type="button" data-tag="'+n+'" class="'+(o?"voll":"")+(n===h?" jetzt":"")+'" aria-pressed="'+(n===nr)+'" aria-label="'+WTL[i]+(o?", erledigt":"")+(n===h?", heute":"")+'"><span>'+t+'</span><b>'+(o?ZEICHEN.haken:tagDatum(n).getDate())+'</b></button>'; }).join("")+'</div>';
  if(h<1 && !schau) html += '<p class="hinweis">Dein Plan beginnt am '+datumVon(1)+' Du kannst jede Einheit schon ansehen oder ausprobieren.</p>';
  html += '<div class="buehne-heute t-'+p.typ+'"><div class="bh-text"><h1>'+t1+'</h1>'+(t2.length?'<p class="bh-unter">'+t2.join(", ")+'</p>':"")+
    '<p class="bh-zeit">'+(istHeute?(ok?"Heute geschafft":"Heute"):WTL[wtagVon(nr)]+", "+d.getDate()+"."+(d.getMonth()+1)+".")+', '+minuten(p)+' Minuten'+(p.tt?' und das Spiel':'')+'</p></div>'+
    '<div class="anim" data-anim="'+hauptFigur(p)+'" data-wk="'+stufeFuer(hauptFigur(p),wk)+'"></div>'+
    '<button class="btn start'+(ok&&!weiterHier?" nochmal":"")+'" data-start="'+nr+'"'+(weiterHier?' data-weiter="1"':'')+' type="button">'+(weiterHier?"Weiter bei Übung "+(lauf.i+1):ok?"Noch einmal starten":"Einheit starten")+'</button></div>';
  if(weiterHier) html += '<p class="mitte"><button type="button" class="link" data-start="'+nr+'">Von vorn beginnen</button></p>';
  if(!istHeute && h>=1 && h<=TAGE) html += '<p class="mitte"><button type="button" class="link" data-tag="'+h+'">Zurück zu heute</button></p>';
  if(sicherungFaellig() && istHeute) html += '<p class="hinweis">Deine Daten liegen nur auf diesem Gerät. <a href="#hinweise" data-sprung="sicherung">Jetzt sichern</a></p>';
  if(nr===1) html += '<p class="hinweis">Vor der ersten Einheit: Mach unter <a href="#fortschritt" data-sprung="messwerteKopf">Fortschritt</a> die Tests und trag die Startwerte ein, etwa 10 Minuten.</p>';
  if(nr===28||nr===56) html += '<p class="hinweis">Heute Messtag: dieselben Tests wie zum Start unter <a href="#fortschritt" data-sprung="messwerteKopf">Fortschritt</a> eintragen.</p>';
  if(p.kurz!=="TT"&&p.kurz!=="R") html += formKnoepfe(nr);
  const an = anpassungenHeute(p,wk);
  if(an.length) html += '<section class="angepasst"><h2>Für dich angepasst</h2><ul>'+an.map(a=>'<li class="'+a.art+'">'+ZEICHEN[a.art]+'<span><b>'+E[a.id].n+':</b> '+a.t+'</span></li>').join("")+'</ul></section>';
  html += '<h2>Übungen</h2><p class="klein">'+W[wk].t.replace(" · ",", ")+'. '+W[wk].i+'</p>';
  for(const b of p.b) html += '<section class="block"><div class="block-kopf"><h3>'+b.n+'</h3><span>'+b.m+' min</span></div>'+(b.note?'<p class="klein">'+b.note+'</p>':"")+b.u.map(u=>zeile(u,wk,b)).join("")+'</section>';
  const sv = store.get("schmerz_"+nr,"");
  html += '<div class="reihe unten"><button class="btn" data-haken="'+nr+'" type="button">'+(ok?"Als offen markieren":"Ohne App erledigt")+'</button>'+ttKnopf(nr)+(sv?'<p class="klein">Schmerz vorher und nachher: '+esc(sv)+'</p>':"")+'</div>';
  if(istHeute){
    const tagKey = iso(new Date());
    html += '<section class="zw"><h2>Zwischendurch</h2><p class="klein">Über den Tag verteilt, jede Übung dreimal. Antippen, wenn erledigt.</p>'+ZW.map((z,i)=>{ const n = Math.min(3,+store.get("zw_"+tagKey+"_"+i,"0")); return '<button type="button" class="zw-zeile" data-zw="'+i+'" aria-label="'+z[0]+', '+n+' von 3 erledigt"><span><b>'+z[0]+'</b><span class="klein">'+z[1]+'</span></span><span class="zw-punkte">'+[0,1,2].map(x=>'<i class="'+(x<n?"voll":"")+'"></i>').join("")+'</span></button>'; }).join("")+'</section>';
  }
  ziel.innerHTML = html;
  Anim.start(ziel.querySelector(".buehne-heute .anim"));
}
function zeigePlan(){
  const h = heuteNr(), akt = h>=1&&h<=TAGE ? wocheVon(h) : 0;
  let html = "";
  for(let wk=0;wk<WOCHEN;wk++){
    if(wk===0) html += '<h2>Grundlagen</h2>';
    if(wk===4) html += '<h2>Kettlebell</h2>';
    let n = 0; for(let d=1;d<=7;d++) if(erledigt(wk*7+d)) n++;
    html += '<details class="woche"'+(wk===akt?" open":"")+'><summary><h3>'+W[wk].t.replace(" · ",": ")+'</h3><span class="klein">'+(n?n+" von 7 erledigt":W[wk].s+" Sätze, "+W[wk].w+" Wdh.")+'</span></summary><p class="klein">'+W[wk].i+'</p>';
    for(let d=0;d<7;d++){
      const nr = wk*7+d+1, p = tagPlan(nr), ok = erledigt(nr), [a,...b] = p.t.split(" · ");
      html += '<button type="button" class="tag'+(nr===h?" jetzt":"")+'" data-tag="'+nr+'"><span class="tag-wt"><b>'+WTAG[d]+'</b><span class="klein">'+datumVon(nr)+'</span></span><span class="tag-t"><b>'+a+'</b><span class="klein">'+(b.length?b.join(", ")+", ":"")+minuten(p)+' min</span></span><span class="haken'+(ok?" an":"")+'">'+(ok?ZEICHEN.haken+'<span class="nur-vor">erledigt</span>':"")+'</span></button>';
    }
    html += '</details>';
  }
  $("#plan").innerHTML = html;
}
function alles(){ const l = lies("lauf",null); if(l && l.i>0 && !laufHolen()) laufAbrechnen(); zeigeHeute(); zeigePlan(); zeigeFortschritt(); }

document.querySelector("main").addEventListener("click",e=>{
  const z = s => e.target.closest(s), s = z("[data-start]"), k = z("[data-haken]"), t = z("[data-tag]"), zw = z("[data-zw]"), fo = z("[data-form]"), tt = z("[data-tt]"), sp = z("[data-sprung]"), lw = z("[data-lernweg]");
  if(fo){ const [nr,v] = fo.dataset.form.split(":"); store.set("form_"+nr,v); alles(); const n = $('[data-form="'+nr+':'+v+'"]'); if(n) n.focus({preventScroll:true}); }
  else if(tt){ const [wk,v] = tt.dataset.tt.split(":"); store.set("tt_"+wk,v); alles(); }
  else if(zw){ const key = "zw_"+iso(new Date())+"_"+zw.dataset.zw, n = +store.get(key,"0"); store.set(key,String(n>=3?0:n+1)); zeigeHeute(); $('[data-zw="'+zw.dataset.zw+'"]').focus({preventScroll:true}); }
  else if(s) vorfrage(+s.dataset.start,!!s.dataset.weiter);
  else if(k){ const nr = k.dataset.haken; store.set("tag_"+nr,erledigt(nr)?"0":"1"); alles(); }
  else if(t){ const nr = +t.dataset.tag; schau = nr===heuteNr() ? 0 : nr; zeigeHeute(); if(location.hash!=="#heute" && !$("#ansicht-plan").hidden) location.hash = "#heute"; window.scrollTo(0,0); }
  else if(lw){ const id = lw.dataset.lernweg; if(confirm("Anpassung für „"+E[id].n+"“ zurücksetzen? Die Übung folgt dann wieder dem Wochenplan.")){ const l = Object.assign({},lernAlle()); delete l[id]; lernStand = l; merke("lern",l); alles(); } }
  if(sp){ const id = sp.dataset.sprung; setTimeout(()=>{ const x = $("#"+id); if(x) x.scrollIntoView(); },60); }
});

/* ---------- Geführte Einheit ---------- */
let S = null, schrittZeit = 0;
const zustand = z => { document.body.dataset.zustand = z; };
/* Schutz vor versehentlichem Doppeltippen: kurz nach einem Bildwechsel zählt kein Tipp. */
$("#spieler").addEventListener("click",e=>{ if(Date.now()-schrittZeit<450 && e.isTrusted){ e.stopPropagation(); e.preventDefault(); } },true);
function spielerZeigen(html){ $("#spieler").innerHTML = html; schrittZeit = Date.now(); window.scrollTo(0,0); const h = $("#spieler h2"); if(h){ h.tabIndex = -1; h.focus({preventScroll:true}); } }
const skala = (name,wert) => '<div class="skala" data-skala="'+name+'" role="group" aria-label="0 kein Schmerz, 10 stärkster Schmerz">'+[...Array(11)].map((_,i)=>'<button type="button" class="wahl" data-w="'+i+'" aria-pressed="'+(wert===i)+'">'+i+'</button>').join("")+'</div><div class="skala-enden"><span>kein Schmerz</span><span>sehr stark</span></div>';
function skalaHoeren(fn){ $("#spieler").querySelectorAll(".skala").forEach(sk=>sk.onclick = e=>{ const b = e.target.closest("[data-w]"); if(!b) return; sk.querySelectorAll(".wahl").forEach(x=>x.setAttribute("aria-pressed",x===b)); fn(sk.dataset.skala,+b.dataset.w); }); }
function spielerAuf(){ document.querySelectorAll("main > section.ansicht, nav.tabs").forEach(x=>x.hidden=true); $("#spieler").hidden = false; document.body.classList.add("spielt"); }

function vorfrage(nr,fortsetzen){
  if(fortsetzen){ const l = laufHolen(); if(l) return starte(nr,l); }
  spielerAuf(); zustand("frage");
  let vor = null;
  spielerZeigen('<div class="sp-kopf"><span></span><button class="rund" id="spZu" type="button" aria-label="Zurück">'+ZEICHEN.zu+'</button></div><div class="frage"><h2>Wie stark ist dein Schmerz gerade?</h2><p>Davon hängt ab, ob die App heute steigert.</p>'+skala("vor",null)+'<div id="vorRat" class="rat" aria-live="polite"></div></div><div class="sp-fuss"><button class="btn haupt gross" id="spHaupt" type="button">Ohne Angabe starten</button></div>');
  $("#spZu").onclick = beende;
  $("#spHaupt").onclick = ()=>starte(nr,null,vor);
  skalaHoeren((_,w)=>{
    vor = w; $("#spHaupt").textContent = "Los geht’s";
    const u = schmerzUrteil(w,w,"gut"), kurz = tagPlan(nr).kurz, r = $("#vorRat");
    if(u.bremst && !["S","R","TT"].includes(kurz)){
      r.innerHTML = '<p>Das ist mehr als sonst oder ziemlich viel. Das Kurzprogramm mit 15 Minuten zählt genauso.</p><button type="button" class="btn" id="kurzP">Kurzprogramm nehmen</button>';
      $("#kurzP").onclick = ()=>{ store.set("form_"+nr,"schwach"); starte(nr,null,vor); };
    } else r.innerHTML = "";
  });
}
function starte(nr,lauf,vor){
  if(!lauf) laufAbrechnen();
  const steps = schritte(nr);
  S = {nr,steps,i:lauf?lauf.i:0,zeit:lauf?lauf.zeit||0:0,seit:Date.now(),vor:lauf?lauf.vor:vor,bew:lauf?lauf.bew:{},block:""};
  spielerAuf();
  ton(1,.01,0.001);
  wachBleiben(true);
  if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});
  zeigeSchritt(false);
}
function beende(){
  stoppe(); Stimme.still(); wachBleiben(false); zustand("");
  document.body.classList.remove("spielt");
  $("#spieler").hidden = true; $("#spieler").innerHTML = ""; $("nav.tabs").hidden = false;
  S = null; alles(); tab(location.hash.slice(1)||"heute"); window.scrollTo(0,0);
}
function zahl(l){ return l>=60 ? Math.floor(l/60)+":"+String(l%60).padStart(2,"0") : String(l); }
const wdh = r => /^[\d–]+$/.test(r) ? r+" Wiederholungen" : String(r).replace(/^([\d–]+) (sehr|langsam|leicht)/,"$1 Mal, $2");
function ansage(st){
  const e = E[st.id], teile = [];
  if(S.block!==st.b && !st.auto) teile.push(st.b.replace(/:.*$/,"")+".");
  S.block = st.b;
  const m = st.k==="t" ? (st.sec>=120?st.sec/60+" Minuten":st.sec+" Sekunden") : st.k==="b" ? st.n+" Atemzüge" : wdh(st.reps);
  teile.push(e.n+"."); 
  if(st.seite===2) teile.push("Andere Seite.");
  teile.push(m+(st.side&&st.k==="r"?" je Seite":"")+".");
  if(st.von>1) teile.push((st.runde?"Runde ":"Satz ")+st.satz+" von "+st.von+".");
  if(st.satz===1 && st.seite!==2 && lernbar(st.id)){ const l = stufenListe(st.id); if(l) teile.push(l[st.wk]+"."); }
  return teile.join(" ");
}

/* zeit = tatsächlich geübte Millisekunden, Unterbrechungen zählen nicht */
function zeitNehmen(){ const t = Date.now(); S.zeit += Math.min(t-S.seit,18e5); S.seit = t; }
const laufMerken = i => { zeitNehmen(); merke("lauf",{nr:S.nr,i,sig:signatur(S.steps),d:iso(new Date()),zeit:S.zeit,vor:S.vor??null,bew:S.bew}); };
function zeigeSchritt(autostart){
  stoppe();
  const st = S.steps[S.i], e = E[st.id], n = S.steps.length, nxt = S.steps[S.i+1], frei = store.get("frei","0")==="1";
  laufMerken(S.i);
  zustand("bereit");
  let gross, klein = "", einheit = "";
  if(st.k==="t") gross = zahl(st.sec);
  else if(st.k==="b"){ gross = st.n; einheit = "Atemzüge"; }
  else { const m = String(st.reps).match(/^([\d–]+)(?:,?\s+(.*))?$/); gross = m ? m[1] : st.reps; einheit = m ? (m[2]||"Wiederholungen") : ""; }
  if(st.side && st.k==="r") klein = "je Seite";
  if(st.seite) klein = "Seite "+st.seite+" von 2"+(st.seite===1?", steifere Seite zuerst":"");
  const satz = st.von>1 ? (st.runde?"Runde ":"Satz ")+st.satz+" von "+st.von : "";
  const l = stufenListe(st.id), ton1 = Stimme.an();
  let grenzen = "", bl = null; S.steps.forEach((x,i)=>{ if(x.b!==bl){ if(bl!==null) grenzen += '</span>'; grenzen += '<span style="flex:'+S.steps.filter(y=>y.b===x.b).length+'">'; bl = x.b; } grenzen += '<i class="'+(i<S.i?"voll":i===S.i?"jetzt":"")+'"></i>'; });
  spielerZeigen(
   '<div class="sp-kopf"><button class="rund" id="spTon" type="button" aria-pressed="'+ton1+'" aria-label="Sprachansagen">'+ZEICHEN[ton1?"ton":"stumm"]+'</button><div class="sp-leiste" role="img" aria-label="Schritt '+(S.i+1)+' von '+n+'">'+grenzen+'</span></div><button class="rund" id="spZu" type="button" aria-label="Einheit beenden">'+ZEICHEN.zu+'</button></div>'+
   '<div class="sp-mitte"><div class="sp-titel"><h2>'+e.n+'</h2><p>'+st.b.replace(/:.*$/,"")+(satz?', '+satz:"")+'</p></div>'+
   '<div class="anim sp-anim" data-anim="'+st.id+'" data-wk="'+st.wk+'"></div>'+
   '<div class="sp-buehne" id="buehne"><div class="kreis" id="kreis" hidden></div><div class="sp-zahl'+(String(gross).length>5?" text":"")+'" id="zahl">'+gross+'</div><div class="sp-einheit" id="einheit">'+einheit+'</div><div class="sp-phase" id="phase">'+klein+'</div></div>'+
   (l?'<p class="sp-stufe">'+l[st.wk]+'</p>':"")+'</div>'+
   '<div class="sp-fuss"><div id="spTasten"><button class="btn haupt gross" id="spHaupt" type="button"></button></div><div class="sp-neben"><button class="btn" id="spZurueck" type="button"'+(S.i===0?" disabled":"")+'>Zurück</button><button class="btn" id="spWeiter" type="button">Überspringen</button></div></div>'+
   '<div class="sp-wie"><h3>So geht es</h3><p>'+e.h+'</p>'+(e.c?'<p><b>Achte auf:</b> '+e.c+'</p>':"")+videoKnoepfe(st.id)+'<p>'+(nxt?'Danach: '+E[nxt.id].n:'Das ist die letzte Übung.')+'</p></div>');
  let haupt = $("#spHaupt");
  const z = $("#zahl"), ph = $("#phase"), eh = $("#einheit");
  Anim.start($("#spieler .anim"));
  $("#spTon").onclick = ev=>{ const an = !(store.get("sprache","1")==="1"); store.set("sprache",an?"1":"0"); if(!an) Stimme.still(); ev.currentTarget.setAttribute("aria-pressed",an); ev.currentTarget.innerHTML = ZEICHEN[an?"ton":"stumm"]; if(an) Stimme.sage("Ansagen an."); einstellungen(); };
  $("#spZu").onclick = ()=>{ if(confirm("Einheit unterbrechen? Du kannst heute an dieser Stelle weitermachen.")) beende(); };
  $("#spZurueck").onclick = ()=>{ S.i = Math.max(0,S.i-1); zeigeSchritt(false); };
  $("#spWeiter").onclick = ()=>weiter(false);
  const pauseKnopf = ()=>{ haupt.textContent = "Pause"; haupt.onclick = ()=>{ const p = pauseToggle(); haupt.textContent = p ? "Fortsetzen" : "Pause"; $("#kreis").classList.toggle("steht",p); if(p) Stimme.still(); }; };
  if(!autostart) Stimme.sage(ansage(st));

  const fertigAnzeige = ()=>{
    haupt.textContent = nxt?"Weiter":"Einheit abschließen"; haupt.onclick = ()=>weiter(false);
    if(frei && nxt) countdown(3,()=>{},()=>weiter(false),false);
  };
  const vorlaufDann = (los,sek)=>{
    zustand("vorlauf"); ph.textContent = "Bereit machen"; z.classList.remove("text"); eh.textContent = "";
    haupt.textContent = "Sofort starten"; haupt.onclick = los;
    countdown(sek,x=>z.textContent=zahl(x),los,true);
  };

  if(st.k==="r"){
    const nachSatz = ()=>{
      if(st.rest && nxt){
        zustand("pause"); schrittZeit = Date.now();
        ph.textContent = "Danach: "+E[nxt.id].n; eh.textContent = "Pause";
        z.classList.remove("text");
        $("#spTasten").innerHTML = '<button class="btn haupt gross" id="spHaupt" type="button">Pause beenden</button>'; haupt = $("#spHaupt"); haupt.onclick = ()=>weiter(false);
        Stimme.sage("Pause. "+(nxt.id===st.id?"Danach der nächste Satz.":"Danach: "+E[nxt.id].n+"."));
        countdown(st.rest,x=>z.textContent=zahl(x),()=>{tonEnde();weiter(false)},true);
      } else weiter(false);
    };
    if(st.fragen){
      $("#spTasten").innerHTML = '<p class="frage-klein" id="fragT">Letzter Satz geschafft? So war er:</p><div class="urteil" role="group" aria-labelledby="fragT"><button type="button" class="btn" data-u="l">Zu leicht</button><button type="button" class="btn haupt" data-u="p">Passt</button><button type="button" class="btn" data-u="s">Zu schwer</button></div><button type="button" class="btn weh" data-u="x">Hat geschmerzt</button>';
      $("#spTasten").onclick = ev=>{ const b = ev.target.closest("[data-u]"); if(!b) return; $("#spTasten").onclick = null; S.bew[st.id] = {w:b.dataset.u,reps:String(st.reps),plan:String(st.plan),st:st.wk,saetze:st.von}; laufMerken(nxt?S.i+1:S.i); nachSatz(); };
    } else { haupt.textContent = "Satz geschafft"; if(st.von<2 || st.runde) haupt.textContent = "Geschafft"; haupt.onclick = nachSatz; }
  } else if(st.k==="t"){
    const lauf = ()=>{
      zustand("arbeit"); ph.textContent = klein; eh.textContent = "";
      Stimme.sage("Los.");
      if(e.takt && store.get("takt","1")==="1") taktIv = setInterval(()=>{ if(tm && !tm.paused) ton(440,.04,0.15); },600);
      pauseKnopf();
      countdown(st.sec,x=>{
        z.textContent = zahl(x);
        if(e.half && x===Math.floor(st.sec/2)){ ton(520,.25); ph.textContent = "Seite wechseln"; Stimme.sage("Seite wechseln."); }
        else if(x===10 && st.sec>=30) Stimme.sage("Noch 10 Sekunden.");
        else if(st.sec>=300 && x===Math.floor(st.sec/2)) Stimme.sage("Halbzeit.");
      },()=>{
        if(taktIv){clearInterval(taktIv);taktIv=null}
        tonEnde();
        if(st.auto && nxt && !st.letzteAuto){
          zustand("pause"); eh.textContent = "Wechseln"; ph.textContent = "Danach: "+E[nxt.id].n;
          Stimme.sage("Wechseln. Danach: "+E[nxt.id].n+".");
          pauseKnopf();
          countdown(st.pause,x=>z.textContent=zahl(x),()=>weiter(true),true);
        } else { zustand("fertig"); z.innerHTML = ZEICHEN.haken; ph.textContent = "Fertig"; Stimme.sage("Fertig."); fertigAnzeige(); }
      },true);
    };
    if(autostart) lauf();
    else if(frei && !(st.auto && st.erste)) vorlaufDann(lauf,9);
    else { haupt.textContent = st.auto && st.erste ? "Zirkel starten" : "Timer starten"; haupt.onclick = ()=>vorlaufDann(lauf,VORLAUF); }
  } else {
    const kreis = $("#kreis");
    const atmen = ()=>{
      zustand("arbeit"); kreis.hidden = false; z.classList.add("text"); eh.textContent = "";
      pauseKnopf();
      let zug = 1, p = 0;
      const phase = ()=>{
        const [name,sek] = ATEM[p];
        z.textContent = name;
        kreis.style.transitionDuration = (p===2?0.2:sek)+"s";
        if(p===0){ void kreis.offsetWidth; kreis.classList.add("voll"); } if(p===1) kreis.classList.remove("voll");
        if(p<2){ ton(p===0?392:294,.25,0.12); Stimme.sage(name); }
        countdown(sek,x=>{ ph.textContent = "Atemzug "+zug+" von "+st.n+", noch "+x; },()=>{
          p++; if(p>2){ p=0; zug++; }
          if(zug>st.n){ zustand("fertig"); kreis.hidden=true; z.classList.remove("text"); z.innerHTML=ZEICHEN.haken; ph.textContent="Fertig"; tonEnde(); Stimme.sage("Fertig."); fertigAnzeige(); }
          else phase();
        },false);
      };
      phase();
    };
    if(frei) vorlaufDann(atmen,9);
    else { haupt.textContent = "Atem-Takt starten"; haupt.onclick = atmen; }
  }
}
function weiter(autostart){
  stoppe();
  if(S.i>=S.steps.length-1) return abschluss();
  S.i++; zeigeSchritt(autostart);
}
function abschluss(){
  stoppe(); zustand("frage"); zeitNehmen();
  const min = Math.max(1,Math.round(S.zeit/60000)), wk = wocheVon(S.nr), form = store.get("form_"+S.nr,"gut");
  S.nach = null;
  const hatVor = S.vor!==null && S.vor!==undefined;
  Stimme.sage("Geschafft. Gut gemacht.");
  spielerZeigen('<div class="frage"><h2>Geschafft</h2><p>'+min+(min===1?' Minute':' Minuten')+'. Wie stark ist dein Schmerz jetzt?'+(hatVor?' Vorher war er bei '+S.vor+'.':'')+'</p>'+skala("nach",null)+
   (hatVor?"":'<h3>Und vor dem Training?</h3>'+skala("vor",null))+'<div id="folge" aria-live="polite"></div></div>'+
   '<div class="sp-fuss"><button class="btn haupt gross" id="spHaupt" type="button">Speichern</button></div>');
  const urteil = ()=>schmerzUrteil(S.vor,S.nach,form);
  const folge = ()=>{
    if(!Object.keys(S.bew).length) return;
    const u = urteil(), l = lerneAusEinheit(S.bew,wk,u,false);
    $("#folge").innerHTML = '<h3>Beim nächsten Mal</h3>'+(u.grund?'<p>'+u.grund+'</p>':"")+'<ul class="folge">'+l.map(x=>'<li class="'+x.art+'">'+ZEICHEN[x.art]+'<span><b>'+E[x.id].n+':</b> '+x.t+'</span></li>').join("")+'</ul>';
  };
  folge();
  skalaHoeren((n,w)=>{ S[n] = w; folge(); });
  $("#spHaupt").onclick = ()=>{
    const v = S.vor??null, na = S.nach??null;
    if(Object.keys(S.bew).length) lerneAusEinheit(S.bew,wk,urteil(),true);
    const log = lies("log",[]);
    log.push({d:iso(new Date()),nr:S.nr,typ:tagPlan(S.nr).kurz,min:Math.min(min,240),vor:v,nach:na,form,u:Object.keys(S.bew).map(id=>({id,reps:S.bew[id].reps,st:S.bew[id].st,w:S.bew[id].w}))});
    merke("log",log);
    store.set("tag_"+S.nr,"1");
    if(v!==null || na!==null) store.set("schmerz_"+S.nr,(v??"–")+" → "+(na??"–"));
    try{ localStorage.removeItem("tp28_lauf"); }catch(e){}
    beende();
  };
}

/* ---------- Bereiche und Einstellungen ---------- */
const ALTHASH = {messwerte:"fortschritt"};
function tab(name){
  name = ALTHASH[name]||name;
  if(!["heute","plan","fortschritt","hinweise"].includes(name)) name = "heute";
  if(S) return;
  document.querySelectorAll("main > section.ansicht").forEach(x=>x.hidden = x.id!=="ansicht-"+name);
  document.querySelectorAll("nav.tabs a").forEach(a=>{ if(a.getAttribute("href")==="#"+name) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  if(name==="heute") Anim.start($("#heute .buehne-heute .anim"));
}
window.addEventListener("hashchange",()=>{ const h = location.hash.slice(1); if(!/^q\d/.test(h)){ tab(h); window.scrollTo(0,0); } });
document.querySelector("nav.tabs").addEventListener("click",e=>{ if(e.target.closest('[href="#heute"]')){ schau = 0; zeigeHeute(); window.scrollTo(0,0); } });

function schalter(id,key,vor,fn){ const x = $(id); x.checked = store.get(key,vor)==="1"; x.onchange = ()=>{ store.set(key,x.checked?"1":"0"); if(fn) fn(x.checked); }; }
function einstellungen(){
  schalter("#optTon","ton","1",()=>ton(880,.15));
  schalter("#optTakt","takt","1");
  schalter("#optFrei","frei","0");
  schalter("#optSprache","sprache","1",an=>{ if(an) Stimme.sage("Ansagen an."); else Stimme.still(); });
  const sv = $("#optStimme"), stimmen = ()=>{
    const l = Stimme.deutsche();
    sv.innerHTML = l.length ? l.map(v=>'<option value="'+esc(v.voiceURI)+'">'+esc(v.name)+'</option>').join("") : '<option value="">Keine deutsche Stimme gefunden</option>';
    sv.disabled = !l.length; const w = store.get("stimme",""); if(l.some(v=>v.voiceURI===w)) sv.value = w;
  };
  stimmen(); if(Stimme.da) speechSynthesis.onvoiceschanged = stimmen;
  sv.onchange = ()=>{ store.set("stimme",sv.value); Stimme.sage("So klingt diese Stimme."); };
  const tp = $("#optTempo"); tp.value = store.get("tempo","1"); tp.onchange = ()=>{ store.set("tempo",tp.value); Stimme.sage("So schnell spreche ich jetzt."); };
  $("#optProbe").onclick = ()=>Stimme.sage("Kniebeuge. 8–10 Wiederholungen. Satz 1 von 3.");
  const d = $("#optStart"); d.value = store.get("start","");
  d.onchange = ()=>{ if(d.value){ store.set("start",montag(new Date(d.value+"T00:00:00"))); d.value = store.get("start",""); } else store.set("start",""); schau = 0; alles(); };
  const vt = $("#optVideos");
  if(vt){
    const stand = ()=>{ const n = Object.keys(videos()).length; if(videoMeldung){ $("#optVideoStand").textContent = videoMeldung; videoMeldung = ""; return; } $("#optVideoStand").textContent = window.VIDEOS ? "Diese lokale Fassung bringt Videos zu "+n+" Übungen mit." : n ? "Gespeichert: Videos zu "+n+" Übungen." : "Noch keine Videos hinterlegt."; };
    const kodiert = ()=>btoa(unescape(encodeURIComponent(JSON.stringify(videos())))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    if(window.VIDEOS){
      vt.value = JSON.stringify(videos()); vt.readOnly = true;
      $("#optVideoSpeichern").textContent = "Liste kopieren";
      $("#optVideoSpeichern").onclick = ()=>{ vt.select(); try{ navigator.clipboard.writeText(vt.value); }catch(e){ document.execCommand("copy"); } $("#optVideoStand").textContent = "Kopiert. In der Handy-App unter Hinweise → Eigene Videos einfügen."; };
      $("#optVideoWeg").textContent = "Übertragungs-Link kopieren";
      $("#optVideoWeg").onclick = ()=>{ const u = "https://vibedl.github.io/trainingsplan-28/"+"#videos="+kodiert(); try{ navigator.clipboard.writeText(u); }catch(e){} $("#optVideoStand").textContent = "Link kopiert. Auf dem Handy einmal öffnen, die Videos werden dort gespeichert."; };
    } else {
      $("#optVideoSpeichern").onclick = ()=>{
        let roh; try{ roh = JSON.parse(vt.value); }catch(e){ $("#optVideoStand").textContent = "Das ist keine gültige Liste. Bitte den kopierten Text vollständig einfügen."; return; }
        const l = videoListe(roh); store.set("videos",JSON.stringify(l)); vt.value = ""; stand(); alles();
      };
      $("#optVideoWeg").onclick = ()=>{ if(confirm("Alle hinterlegten Video-Links auf diesem Gerät entfernen?")){ store.set("videos","{}"); stand(); alles(); } };
    }
    stand();
  }

  const stand = t => { const g = store.get("gesichert",""); $("#sichStand").textContent = t || (g ? "Zuletzt gesichert am "+langDatum(g+"T00:00:00")+"." : "Noch nie gesichert."); };
  stand();
  $("#sichRaus").onclick = async ()=>{ stand(await sichern()); };
  $("#sichRein").onchange = async e=>{
    const f = e.target.files[0]; e.target.value = ""; if(!f) return;
    let s; try{ if(f.size>5e6) throw new Error("Die Datei ist zu groß für eine Sicherung dieser App."); s = sicherungPruefen(await f.text()); }catch(x){ stand(x.message); return; }
    const von = isNaN(Date.parse(s.erstellt)) ? "unbekanntem Datum" : langDatum(s.erstellt);
    if(!confirm("Sicherung vom "+von+" mit "+s.tage+" erledigten Tagen einlesen? Sie ersetzt den Stand auf diesem Gerät.")) return;
    try{ localStorage.setItem("tp28_vorimport",JSON.stringify([...lies("vorimport",[]),sicherung()].slice(-3))); datenErsetzen(s.daten); store.set("plan","8w"); }catch(x){ stand("Das Einlesen hat nicht geklappt, der Speicher ist voll."); return; }
    logAufbauen(); schau = 0; alles(); zeigeMesswerte(); einstellungen(); stand("Eingelesen: Stand vom "+von+".");
  };
  const zr = $("#sichZurueck"); zr.hidden = !lies("vorimport",[]).length;
  zr.onclick = ()=>{ if(!confirm("Den Stand von vor dem Einlesen wiederherstellen?")) return; const alt = lies("vorimport",[]), o = sicherungPruefen(JSON.stringify(alt.pop())); datenErsetzen(o.daten); if(alt.length) merke("vorimport",alt); else localStorage.removeItem("tp28_vorimport"); schau = 0; alles(); zeigeMesswerte(); einstellungen(); stand("Der vorige Stand ist wieder da."); };
  $("#optReset").onclick = ()=>{ if(confirm("Wirklich alles löschen: Häkchen, Messwerte, Verlauf, Stufen und Starttag? Eine Sicherung vorher ist sinnvoll.")){ const v = store.get("videos","{}"); store.clear(); lernStand = null; store.set("videos",v); store.set("plan","8w"); merke("log",[]); schau = 0; alles(); zeigeMesswerte(); einstellungen(); } };
}

let videoMeldung = "";
(function(){
  const m = location.hash.match(/^#videos=([\w-]+)$/); if(!m) return;
  if(!window.VIDEOS) try{
    const l = videoListe(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,"+").replace(/_/g,"/"))))));
    if(Object.keys(l).length){ store.set("videos",JSON.stringify(l)); videoMeldung = "Übernommen: Videos zu "+Object.keys(l).length+" Übungen. Bei jeder Übung steht jetzt ein Knopf „▶ Video“."; }
    else videoMeldung = "Der Link enthielt keine passenden Videos.";
  }catch(e){ videoMeldung = "Der Video-Link war unvollständig. Bitte stattdessen die Liste hier einfügen."; }
  history.replaceState(null,"",location.pathname+"#hinweise");
})();
if(store.get("plan","")!=="8w"){ neuerDurchgang(); store.set("start",""); store.set("plan","8w"); }
logAufbauen();
alles(); zeigeMesswerte(); einstellungen();
tab(location.hash.slice(1)||"heute");
/* Bleibt die App über Nacht offen, springt sie beim Zurückkehren auf den neuen Tag. */
let letzterTag = iso(new Date());
document.addEventListener("visibilitychange",()=>{ const t = iso(new Date()); if(document.visibilityState==="visible" && t!==letzterTag && !S){ letzterTag = t; schau = 0; alles(); } });
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(()=>{});
