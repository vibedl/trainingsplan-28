"use strict";
/* Mitdenkendes Training: Nach dem letzten Satz einer Kraftübung wird bewertet (l leicht, p passt, s schwer, x Schmerz).
   Daraus entsteht je Übung eine Anpassung zum Wochenplan: r = Wiederholungen mehr/weniger, s = Stufe höher/tiefer.
   Gesteigert wird nie bei Schmerz: siehe bremse(). Gespeichert wird erst am Ende der Einheit. */

/* Übungen mit eigener Stufenleiter, wenn das Lexikon keine Stufen hat. basis = Ausgangspunkt im Plan. */
const LEITER = {
  facepull:{basis:0,st:["Leichtes Band","Mittleres Band","Mittleres Band, am Ende 2 Sekunden halten"]},
  einarmrudern:{basis:0,st:["Kettlebell 10 kg","Kurzhantel 12 kg","Kurzhantel 12 kg, 3 Sekunden ablassen"]},
  latzug:{basis:0,st:["Mittleres Band","Schweres Band","Schweres Band, unten 2 Sekunden halten"]},
  curl:{basis:1,st:["Zwei Kettlebells mit 4 kg","Kettlebell 10 kg","Kettlebell 10 kg, 3 Sekunden ablassen"]},
  trizeps:{basis:0,st:["Kettlebell 4 kg","Kettlebell 4 kg, 3 Sekunden ablassen"]},
  pullover:{basis:0,st:["Kettlebell 4 kg","Kettlebell 4 kg, 3 Sekunden nach hinten"]}
};
const LERNBAR = ["kniebeuge","kreuzheben","trxrudern","liegestuetz","druecken","ausfall","bruecke","swingvor","swing","umsetzen",...Object.keys(LEITER)];
/* Schwungübungen: schwerere Stufe nur nach Wochenplan, nie durch die Automatik. */
const NICHT_HOCH = ["swingvor","swing","umsetzen"];
const lernbar = id => LERNBAR.includes(id);

const R_MAX = 4, R_MIN = -4;
const klemme = (v,a,b) => Math.max(a,Math.min(b,v));
let lernStand = null;
const lernAlle = () => lernStand || (lernStand = lies("lern",{}));
const lernVon = id => Object.assign({r:0,s:0,sperre:0},lernAlle()[id]);

function stufenListe(id){ return LEITER[id] ? LEITER[id].st : (E[id] && E[id].st) || null; }
const grundStufe = (id,wk) => LEITER[id] ? LEITER[id].basis : stufe(wk);
const obere = reps => { const m = String(reps).match(/^(\d+)(?:–(\d+))?/); return m ? +(m[2]||m[1]) : null; };
/* z.max = feste Obergrenze {st,hi,n} (Stufe, Wiederholungen, Sätze), solange z.sperre läuft.
   Sie gilt auch gegenüber dem Wochenplan, damit eine neue Woche nach Schmerz nichts schwerer macht. */
const deckel = z => z.sperre>0 && z.max ? z.max : null;
function stufeAus(z,id,wk){
  const l = stufenListe(id);
  if(!l) return stufe(wk);
  let v = grundStufe(id,wk) + (lernbar(id) ? z.s : 0);
  if(lernbar(id) && deckel(z)) v = Math.min(v,z.max.st);
  return klemme(v,0,l.length-1);
}
const stufeFuer = (id,wk) => stufeAus(lernVon(id),id,wk);
function repsAus(z,reps){
  const m = String(reps).match(/^(\d+)(?:–(\d+))?(.*)$/);
  if(!m || /leicht/.test(m[3])) return reps;
  let r = z.r; const d = deckel(z), hi = +(m[2]||m[1]);
  if(d && d.hi && hi+r>d.hi) r = d.hi-hi;
  if(!r) return reps;
  return Math.max(3,+m[1]+r) + (m[2] ? "–"+Math.max(4,+m[2]+r) : "") + m[3];
}
const repsFuer = (id,reps) => lernbar(id) ? repsAus(lernVon(id),reps) : reps;
function saetzeFuer(id,n){ const d = lernbar(id) ? deckel(lernVon(id)) : null; return d && d.n ? Math.min(n,d.n) : n; }

/* Ein Lernschritt. b = {w,reps,plan,st,saetze}: Bewertung, geübte und geplante Wiederholungen, Stufe, Sätze.
   Ergebnis: neuer Zustand, ohne ihn zu speichern. */
function lernSchritt(id,b,wk,u){
  const z = lernVon(id), l = stufenListe(id), st = b.st, hi = obere(b.reps), heute = iso(new Date());
  const halte = (stufeNeu,hiNeu,sperre) => { z.max = {st:stufeNeu,hi:hiNeu,n:b.saetze||null}; z.sperre = Math.max(sperre,z.sperre); z.am = heute; return z; };
  const leichter = sperre => {
    if(l && st>0){ z.s = st-1-grundStufe(id,wk); z.r = Math.min(0,z.r); return halte(st-1,hi,sperre); }
    z.r = Math.max(R_MIN,Math.min(0,z.r)-2); return halte(st,Math.max(4,hi-2),sperre);
  };
  if(b.w==="x") return leichter(2);
  if(u.zurueck){ z.r = Math.max(R_MIN,z.r-2); return halte(st,Math.max(4,hi-2),1); }
  if(b.w==="s"){ if(z.r>-2){ z.r -= 2; return halte(st,Math.max(4,hi-2),1); } return leichter(1); }
  if(u.schmerz) return halte(st,hi,1);
  if(u.bremst || z.am===heute) return z; /* höchstens ein Schritt nach oben je Tag */
  z.am = heute;
  if(z.sperre>0){
    z.sperre -= 1;
    if(!z.sperre && z.max){ /* von hier aus weiter, nicht zurück auf den Wochenplan springen */
      if(l) z.s = z.max.st-grundStufe(id,wk);
      z.r = klemme(Math.min(z.r,z.max.hi-obere(b.plan||b.reps)),R_MIN,R_MAX);
      delete z.max;
    }
    return z;
  }
  if(b.w==="l"){
    if(z.r<R_MAX) z.r = Math.min(R_MAX,z.r+2);
    else if(l && st<l.length-1 && !NICHT_HOCH.includes(id)){ z.s = st+1-grundStufe(id,wk); z.r = 0; }
  }
  return z;
}

/* Schmerzregel für die ganze Einheit. Ohne Angabe wird nicht gesteigert. */
function schmerzUrteil(vor,nach,form){
  const n = v => v===undefined || v===null || v==="" ? null : +v;
  vor = n(vor); nach = n(nach);
  const letzte = lies("log",[]).filter(e=>e.vor!=null).slice(-6).map(e=>+e.vor);
  const mittel = letzte.length>=3 ? letzte.reduce((a,b)=>a+b,0)/letzte.length : null;
  if(vor!==null && nach!==null && nach-vor>2) return {bremst:true,schmerz:true,zurueck:true,grund:"Der Schmerz ist um mehr als 2 Punkte gestiegen. Beim nächsten Mal wird es etwas leichter."};
  if(vor===null || nach===null) return {bremst:true,grund:"Ohne beide Schmerzwerte steigert die App nicht zusätzlich."};
  if(nach>vor) return {bremst:true,schmerz:true,grund:"Der Schmerz ist gestiegen, deshalb bleibt alles, wie es ist."};
  if(vor>=7) return {bremst:true,schmerz:true,grund:"Bei viel Schmerz wird nicht gesteigert."};
  if(mittel!==null && vor>=mittel+2) return {bremst:true,schmerz:true,grund:"Dein Schmerz lag heute über deinem üblichen Wert, deshalb wird nicht gesteigert."};
  if(form==="mittel") return {bremst:true,grund:"An einem mittleren Tag wird nicht zusätzlich gesteigert."};
  return {bremst:false,grund:""};
}

/* Rechnet die Bewertungen einer Einheit durch. speichern=false liefert nur die Vorschau. */
function lerneAusEinheit(bew,wk,urteil,speichern){
  const neu = Object.assign({},lernAlle()), saetze = [];
  for(const id in bew){
    const b = bew[id], z = lernSchritt(id,b,wk,urteil), vor = lernVon(id);
    neu[id] = z;
    const n = stufeAus(z,id,wk), a = stufenListe(id) ? b.st : n, dr = obere(repsAus(z,b.plan||b.reps))-obere(b.reps);
    let t;
    if(n>a) t = "nächste Stufe: "+stufenListe(id)[n];
    else if(n<a) t = "leichtere Stufe: "+stufenListe(id)[n];
    else if(dr>0) t = "nächstes Mal "+dr+" Wiederholungen mehr";
    else if(dr<0) t = "nächstes Mal "+(-dr)+" Wiederholungen weniger";
    else if(b.w==="x" || b.w==="s") t = "schon am leichtesten, notfalls weglassen";
    else if(z.sperre>0) t = "bleibt auf diesem Stand";
    else if(b.w==="l" && !urteil.bremst && !vor.sperre && vor.r>=R_MAX) t = "obere Grenze erreicht, bleibt so";
    else t = "bleibt so";
    saetze.push({id,t,art:n>a||(n===a&&dr>0)?"hoch":n<a||dr<0?"runter":"gleich"});
  }
  if(speichern){ lernStand = neu; merke("lern",neu); }
  return saetze;
}
/* Was ist heute anders als im Grundplan? Für die Startseite. */
function anpassungenHeute(p,wk){
  const da = new Set(), out = [];
  for(const b of p.b) for(const it of b.u){
    if(!lernbar(it.id) || da.has(it.id) || b.auto) continue; da.add(it.id);
    const soll = it.k==="k" ? W[wk].w : it.reps, l = stufenListe(it.id), ohne = stufeAus({r:0,s:0,sperre:0},it.id,wk), mit = stufeFuer(it.id,wk), dr = obere(repsFuer(it.id,soll))-obere(soll), t = [];
    const n = b.zirkel ? b.rounds : it.k==="k" ? saetze(wk) : it.s, ds = n-saetzeFuer(it.id,n);
    if(l && mit!==ohne) t.push((mit>ohne?"schwerere":"leichtere")+" Stufe");
    if(dr) t.push(Math.abs(dr)+" Wiederholungen "+(dr>0?"mehr":"weniger"));
    if(ds>0) t.push(ds+(ds===1?" Satz":" Sätze")+" weniger");
    if(t.length) out.push({id:it.id,t:t.join(", "),art:ds<=0&&(mit>ohne||(mit===ohne&&dr>0))?"hoch":"runter"});
  }
  return out;
}
/* Abgebrochene Einheit: Bewertungen „zu schwer“ und „Schmerz“ gelten trotzdem, gesteigert wird daraus nie. */
function laufAbrechnen(){
  const l = lies("lauf",null); if(!l) return;
  const runter = {};
  for(const id in l.bew||{}) if(lernbar(id) && ["x","s"].includes(l.bew[id].w)) runter[id] = l.bew[id];
  if(Object.keys(runter).length) lerneAusEinheit(runter,wocheVon(l.nr),{bremst:true},true);
  try{ localStorage.removeItem("tp28_lauf"); }catch(e){}
}
