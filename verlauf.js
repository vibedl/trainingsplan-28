"use strict";
/* Fortschritt: Protokoll der Einheiten, Verläufe, Wochenrückblick, Messwerte und Sicherung als Datei. */

/* log = [{d:"2026-12-25",nr,typ,min,vor,nach,form,u:[{id,reps,st,w}]}] */
function logAufbauen(){
  if(store.get("log",null)!==null) return;
  const s = store.get("start",""), aus = [];
  if(s) for(let nr=1;nr<=TAGE;nr++){
    const sv = store.get("schmerz_"+nr,"").split(" → ");
    if(store.get("tag_"+nr,"0")!=="1") continue;
    const d = new Date(s+"T00:00:00"); d.setDate(d.getDate()+nr-1);
    const z = x => /^\d+$/.test(x||"") ? +x : null;
    aus.push({d:iso(d),nr,typ:tagPlan(nr).kurz,min:null,vor:z(sv[0]),nach:z(sv[1]),form:store.get("form_"+nr,"gut"),u:[]});
  }
  merke("log",aus);
}
const kurzDatum = d => { const x = new Date(d+"T00:00:00"); return x.getDate()+"."+(x.getMonth()+1)+"."; };
const langDatum = d => new Date(d).toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"});
const komma = n => String(Math.round(n*10)/10).replace(".",",");
const mw = l => l.length ? l.reduce((a,b)=>a+b,0)/l.length : null;

const M = [
 ["schmerz","Schmerz im Schnitt (0–10)","Mittelwert der letzten drei Tage an der schlimmsten Stelle",-1],
 ["vorbeuge","Vorbeuge: Abstand Finger–Boden (cm)","Beine gestreckt, locker hängen lassen, Abstand messen",-1],
 ["hocke","Tiefe Hocke ohne Festhalten (s)","Fersen am Boden; 0, wenn es nur mit Festhalten geht",1],
 ["liege","Liegestütze am Stück","Saubere Wiederholungen am Boden",1],
 ["hang","Aushängen (s)","Bis der Griff nachlässt, höchstens 60 s",1],
 ["nackenl","Nackendrehung links","Wie weit siehst du? Etwa: Kinn bis Mitte Schlüsselbein / bis Schulter",0],
 ["nackenr","Nackendrehung rechts","Wie links",0],
 ["brustkorb","Brustkorb-Dehnung (cm)","Maßband auf Höhe der Brustbeinspitze: Umfang voll eingeatmet minus voll ausgeatmet",1],
 ["engel","Wandengel","Bleiben Handrücken und Ellbogen an der Wand? ja / teilweise / nein",0],
 ["einbeinl","Einbeinstand links (s)","Arme locker, höchstens 30 s",1],
 ["einbeinr","Einbeinstand rechts (s)","Wie links",1],
 ["haender","Hände hinter dem Rücken, rechte oben (cm)","Eine Hand von oben, eine von unten; Abstand der Fingerspitzen, 0 = sie berühren sich",-1],
 ["haendel","Hände hinter dem Rücken, linke oben (cm)","Wie rechts",-1],
 ["blindmarsch","Marschieren mit geschlossenen Augen (cm)","Startpunkt markieren, 30 s auf der Stelle marschieren, Abweichung messen. Neben der Wand, am besten schaut jemand zu",-1],
 ["ausatmen","Lange Ausatmung (s)","Dreimal ruhig atmen, dann einmal so langsam wie möglich durch die Nase ausatmen und die Zeit stoppen. Nicht pressen",1],
 ["stuhl","5 × Aufstehen vom Stuhl (s)","Arme vor der Brust verschränkt, so schnell wie sicher möglich fünfmal ganz aufstehen und hinsetzen, Zeit stoppen",-1],
 ["tug","Aufstehen, 3 m gehen, zurück (s)","Vom Stuhl aufstehen, in normalem Tempo bis zu einer Markierung in 3 m, umdrehen, zurück und hinsetzen",-1],
 ["swingtest","Swings mit 10 kg in 60 s","Erst ab Woche 4. Nur saubere Wiederholungen zählen, aufhören, sobald die Technik nachlässt",1]
];
const MSP = [["1","Start"],["w4","Woche 4"],["w8","Woche 8"]];
const messZahl = t => { const m = String(t).trim().replace(",",".").match(/^-?\d+(\.\d+)?(?=\s*(cm|s|sek|sekunden|kg|x|mal)?\.?$)/i); return m ? +m[0] : null; };
function messUrteil(m){
  if(!m[3]) return "";
  const w = MSP.map(x=>messZahl(store.get("m_"+m[0]+"_"+x[0],""))), da = w.filter(x=>x!==null);
  if(w[0]===null || da.length<2) return "";
  const diff = da[da.length-1]-w[0];
  if(!diff) return '<span class="mess-urteil">unverändert</span>';
  const gut = diff*m[3]>0;
  return '<span class="mess-urteil '+(gut?"gut":"schlecht")+'">'+(gut?"besser":"schlechter")+' um '+komma(Math.abs(diff))+'</span>';
}
function zeigeMesswerte(){
  $("#messwerte").innerHTML = M.map(m=>'<div class="mess"><div class="mess-kopf"><b>'+m[1]+'</b><span data-mu="'+m[0]+'">'+messUrteil(m)+'</span></div><p class="klein">'+m[2]+'</p><div class="mess-felder">'+
    MSP.map(x=>'<label><span>'+x[1]+'</span><input data-m="'+m[0]+'_'+x[0]+'" autocomplete="off"'+(m[3]?' inputmode="decimal"':'')+'></label>').join("")+'</div></div>').join("");
  document.querySelectorAll("input[data-m]").forEach(i=>{
    i.value = store.get("m_"+i.dataset.m,"");
    i.oninput = ()=>{ store.set("m_"+i.dataset.m,i.value); const id = i.dataset.m.replace(/_(1|w4|w8)$/,""); $('[data-mu="'+id+'"]').innerHTML = messUrteil(M.find(m=>m[0]===id)); };
  });
}

/* Verlauf über die Einheiten. reihen = [{name,cls,w:[Zahl|null]}] */
function linien(ziel,x,reihen,max,wort){
  const B = 340, H = 170, L = 26, R = 12, O = 12, U = 24, n = x.length;
  const px = i => n<2 ? (L+B-R)/2 : L+(B-L-R)*i/(n-1), py = v => O+(H-O-U)*(1-v/max);
  let s = '<svg viewBox="0 0 '+B+' '+H+'" role="img" aria-label="'+esc(wort)+'">';
  for(const t of [0,max/2,max]) s += '<line class="d-gitter" x1="'+L+'" x2="'+(B-R)+'" y1="'+py(t)+'" y2="'+py(t)+'"/><text class="d-achse" x="'+(L-6)+'" y="'+(py(t)+3.5)+'" text-anchor="end">'+t+'</text>';
  s += '<text class="d-achse" x="'+px(0)+'" y="'+(H-6)+'" text-anchor="'+(n<2?"middle":"start")+'">'+x[0]+'</text>'+(n>1?'<text class="d-achse" x="'+px(n-1)+'" y="'+(H-6)+'" text-anchor="end">'+x[n-1]+'</text>':"");
  for(const r of reihen){
    let d = "", stift = false;
    r.w.forEach((v,i)=>{ if(v===null){ stift = false; return; } d += (stift?"L":"M")+px(i).toFixed(1)+","+py(v).toFixed(1); stift = true; });
    s += '<path class="d-linie '+r.cls+'" d="'+d+'"/>';
    r.w.forEach((v,i)=>{ if(v!==null && (n<=14 || i===n-1)) s += '<circle class="d-punkt '+r.cls+'" cx="'+px(i).toFixed(1)+'" cy="'+py(v).toFixed(1)+'" r="4"/>'; });
  }
  s += '<line class="d-zeiger" y1="'+O+'" y2="'+(H-U)+'" hidden/></svg><p class="d-wert" aria-live="polite"></p>';
  ziel.innerHTML = s;
  const svg = ziel.querySelector("svg"), z = ziel.querySelector(".d-zeiger"), w = ziel.querySelector(".d-wert");
  const zeig = i => { z.removeAttribute("hidden"); z.setAttribute("x1",px(i)); z.setAttribute("x2",px(i)); w.textContent = x[i]+": "+reihen.map(r=>r.name+" "+(r.w[i]===null?"ohne Angabe":r.w[i])).join(", "); };
  const beiZeiger = e => { const b = svg.getBoundingClientRect(), p = (e.clientX-b.left)/b.width*B; zeig(n<2?0:klemme(Math.round((p-L)/(B-L-R)*(n-1)),0,n-1)); };
  svg.addEventListener("pointermove",beiZeiger); svg.addEventListener("pointerdown",beiZeiger);
  zeig(n-1);
}

function wocheAus(log,mo){
  const bis = new Date(mo+"T00:00:00"); bis.setDate(bis.getDate()+7); const b = iso(bis);
  const e = log.filter(x=>x.d>=mo && x.d<b), vor = e.filter(x=>x.vor!==null&&x.nach!==null);
  return {n:new Set(e.map(x=>x.d)).size, min:e.reduce((a,x)=>a+(x.min||0),0), vor:mw(vor.map(x=>x.vor)), nach:mw(vor.map(x=>x.nach)), e};
}
function rueckblick(log){
  const mo = montag(new Date()), v = new Date(mo+"T00:00:00"); v.setDate(v.getDate()-7);
  const jetzt = wocheAus(log,mo), davor = wocheAus(log,iso(v));
  if(!jetzt.n && !davor.n) return '<p class="leer">In dieser und der letzten Woche gibt es noch keine Einheit. Nach der ersten steht hier dein Rückblick.</p>';
  const z = (t,a,b) => '<tr><th scope="row">'+t+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
  const f = w => w===null ? "–" : komma(w);
  let satz = "";
  if(jetzt.vor!==null && jetzt.nach<jetzt.vor) satz = "Nach dem Training war der Schmerz im Schnitt um "+komma(jetzt.vor-jetzt.nach)+" Punkte niedriger als davor.";
  else if(jetzt.vor!==null && jetzt.nach>jetzt.vor) satz = "Nach dem Training war der Schmerz im Schnitt um "+komma(jetzt.nach-jetzt.vor)+" Punkte höher. Nimm öfter „Geht so“, dann fällt ein Satz weg.";
  return '<table class="wr"><thead><tr><td></td><th scope="col">Diese Woche</th><th scope="col">Letzte Woche</th></tr></thead><tbody>'+
    z("Trainingstage",jetzt.n,davor.n)+z("Minuten",jetzt.min||"–",davor.min||"–")+z("Schmerz vorher",f(jetzt.vor),f(davor.vor))+z("Schmerz nachher",f(jetzt.nach),f(davor.nach))+
    '</tbody></table>'+(satz?'<p>'+satz+'</p>':"");
}
const WORT = {l:"zu leicht",p:"passt",s:"zu schwer",x:"Schmerz"};
function zeigeFortschritt(){
  const log = lies("log",[]), h = heuteNr(), fertig = [...Array(TAGE)].filter((_,i)=>erledigt(i+1)).length;
  $("#fRueckblick").innerHTML = rueckblick(log);
  /* 8 Wochen als Sprossenwand: jede Sprosse eine Woche, unten beginnt es */
  let g = '<div class="sprossen" role="img" aria-label="'+fertig+' von '+TAGE+' Tagen erledigt">';
  for(let wk=WOCHEN-1;wk>=0;wk--){
    g += '<span class="spr-nr">'+(wk+1)+'</span>';
    for(let d=0;d<7;d++){ const nr = wk*7+d+1; g += '<i class="'+(erledigt(nr)?"voll":"")+(nr===h?" jetzt":"")+'"></i>'; }
  }
  g += '<span></span>'+WTAG.map(t=>'<span class="spr-tag">'+t+'</span>').join("")+'</div>';
  $("#fTage").innerHTML = '<p>'+fertig+' von '+TAGE+' Tagen geschafft'+(h>=1&&h<=TAGE?', heute ist Tag '+h:'')+'. Woche 1 ist unten.</p>'+g;
  const sl = log.filter(e=>e.vor!==null||e.nach!==null).slice(-40);
  if(sl.length<2) $("#fSchmerz").innerHTML = '<p class="leer">Ab der zweiten Einheit mit Schmerzwerten erscheint hier der Verlauf.</p>';
  else {
    $("#fSchmerz").innerHTML = '<div class="legende"><span><i class="r1"></i>vor dem Training</span><span><i class="r2"></i>danach</span></div><div class="dia"></div>'+
      '<details class="klapp"><summary>Als Tabelle</summary><table class="wr"><thead><tr><th scope="col">Tag</th><th scope="col">vorher</th><th scope="col">nachher</th></tr></thead><tbody>'+sl.slice().reverse().map(e=>'<tr><th scope="row">'+kurzDatum(e.d)+'</th><td>'+(e.vor??"–")+'</td><td>'+(e.nach??"–")+'</td></tr>').join("")+'</tbody></table></details>';
    linien($("#fSchmerz .dia"),sl.map(e=>kurzDatum(e.d)),[{name:"vorher",cls:"r1",w:sl.map(e=>e.vor)},{name:"nachher",cls:"r2",w:sl.map(e=>e.nach)}],10,"Schmerz vor und nach dem Training, 0 bis 10");
  }
  const ue = {};
  for(const e of log) for(const u of e.u||[]) (ue[u.id] = ue[u.id]||[]).push(Object.assign({d:e.d},u));
  const ids = LERNBAR.filter(id=>ue[id]);
  $("#fKraft").innerHTML = !ids.length ? '<p class="leer">Nach deiner ersten Krafteinheit siehst du hier je Übung Stufe, Wiederholungen und wie schwer sie war.</p>' :
    ids.map(id=>{
      const l = ue[id], a = l[0], z = l[l.length-1], st = stufenListe(id);
      return '<details class="klapp kraft"><summary><span><b>'+E[id].n+'</b><span class="klein">'+(st?'Stufe '+(z.st+1)+' von '+st.length+', ':'')+z.reps+' Wdh., zuletzt „'+WORT[z.w]+'“</span></span></summary>'+
        (l.length>1?'<p class="klein">Angefangen am '+kurzDatum(a.d)+' mit '+(st?'Stufe '+(a.st+1)+' und ':'')+a.reps+' Wiederholungen.</p>':"")+
        '<table class="wr"><thead><tr><th scope="col">Tag</th>'+(st?'<th scope="col">Stufe</th>':'')+'<th scope="col">Wdh.</th><th scope="col">Gefühl</th></tr></thead><tbody>'+l.slice(-10).reverse().map(u=>'<tr><th scope="row">'+kurzDatum(u.d)+'</th>'+(st?'<td>'+(u.st+1)+'</td>':'')+'<td>'+u.reps+'</td><td>'+WORT[u.w]+'</td></tr>').join("")+'</tbody></table>'+
        '<button type="button" class="btn" data-lernweg="'+id+'">Anpassung zurücksetzen</button></details>';
    }).join("");
}

/* ---------- Sicherung ---------- */
const SICHER_KEIN = ["tp28_videos","tp28_vorimport"];
function sicherung(){
  const daten = {};
  Object.keys(localStorage).filter(k=>k.startsWith("tp28_") && !SICHER_KEIN.includes(k)).sort().forEach(k=>daten[k.slice(5)]=localStorage.getItem(k));
  return {app:"trainingsplan-8w",fassung:1,erstellt:new Date().toISOString(),daten};
}
const zahlOder = (x,b) => typeof x==="number" && isFinite(x) ? x : b;
function logSaeubern(l){
  return l.filter(e=>e && /^\d{4}-\d\d-\d\d$/.test(e.d)).map(e=>({d:e.d,nr:zahlOder(e.nr,0),typ:TAGNAME[e.typ]?e.typ:"S",min:zahlOder(e.min,null),vor:zahlOder(e.vor,null),nach:zahlOder(e.nach,null),form:String(e.form||"gut").slice(0,10),
    u:(Array.isArray(e.u)?e.u:[]).filter(u=>u && lernbar(u.id) && WORT[u.w]).map(u=>({id:u.id,reps:String(u.reps).replace(/[<>&"]/g,"").slice(0,30),st:zahlOder(u.st,0),w:u.w}))}));
}
function sicherungPruefen(text){
  let o; try{ o = JSON.parse(text); }catch(e){ throw new Error("Die Datei ist keine Sicherung dieser App oder unvollständig."); }
  if(!o || o.app!=="trainingsplan-8w" || !o.daten || typeof o.daten!=="object" || Array.isArray(o.daten)) throw new Error("Die Datei ist keine Sicherung dieser App.");
  if(o.fassung>1) throw new Error("Die Sicherung stammt aus einer neueren Fassung. Lade die App neu und versuche es noch einmal.");
  const d = {};
  for(const k in o.daten) if(/^[\w-]{1,60}$/.test(k) && typeof o.daten[k]==="string" && !SICHER_KEIN.includes("tp28_"+k)) d[k] = o.daten[k];
  for(const [k,art] of [["log",Array.isArray],["lern",x=>x&&typeof x==="object"&&!Array.isArray(x)]]) if(k in d){
    let v; try{ v = JSON.parse(d[k]); }catch(e){ v = undefined; }
    if(k==="log" && Array.isArray(v)) d[k] = JSON.stringify(v = logSaeubern(v));
    if(!art(v)) throw new Error("Die Sicherung ist beschädigt (Bereich „"+k+"“). Nimm bitte eine andere Datei.");
  }
  if(d.start && !/^\d{4}-\d\d-\d\d$/.test(d.start)) throw new Error("Die Sicherung ist beschädigt (Starttag).");
  return {erstellt:o.erstellt,daten:d,tage:Object.keys(d).filter(k=>/^tag_\d+$/.test(k)&&d[k]==="1").length};
}
function datenErsetzen(daten){
  Object.keys(localStorage).filter(k=>k.startsWith("tp28_") && !SICHER_KEIN.includes(k)).forEach(k=>localStorage.removeItem(k));
  for(const k in daten) localStorage.setItem("tp28_"+k,daten[k]);
  lernStand = null;
}
async function sichern(){
  const davor = [store.get("gesichert",""),store.get("gesichert_n","0")];
  store.set("gesichert",iso(new Date()));
  store.set("gesichert_n",String(lies("log",[]).length));
  const name = "Trainingsplan-Sicherung-"+iso(new Date())+".json", text = JSON.stringify(sicherung(),null,1);
  const datei = new File([text],name,{type:"application/json"});
  /* Am Handy über das Teilen-Menü (Dateien, Mail an sich selbst), sonst als Download */
  if(matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({files:[datei]})){
    try{ await navigator.share({files:[datei],title:name}); return "Sicherung weitergegeben."; }
    catch(e){ if(e.name==="AbortError"){ store.set("gesichert",davor[0]); store.set("gesichert_n",davor[1]); return "Abgebrochen, es wurde nichts gesichert."; } }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  return "Gespeichert als „"+name+"“ bei deinen Downloads.";
}
function sicherungFaellig(){
  const n = lies("log",[]).length, g = store.get("gesichert","");
  if(!g) return n>=3;
  return (new Date()-new Date(g+"T00:00:00"))/864e5>14 && n>+store.get("gesichert_n","0");
}
