"use strict";
/* Wochenplan, Dosierung, Schrittfolge und Speicher. Die persönliche Anpassung kommt aus lernen.js. */
E.gehen = {n:"Zügig gehen",h:"Zügig gehen, Rad fahren oder Crosstrainer: so schnell, dass du nur noch in kurzen Sätzen sprechen kannst (Anstrengung 6–7 von 10). Große Schritte, kräftiger Armschwung, am besten draußen.",c:"Die ersten zwei Minuten locker anfangen, die letzten zwei locker auslaufen."};
E.marsch.takt = true; E.ueberkreuz.takt = true;
E.boxen.half = true; E.holzhacker.half = true; E.ttschatten.half = true;

/* 8 Wochen in zwei Phasen. st = Stufe der Übungen (0–3), s = Sätze, w = Wiederholungen im Kraftteil. */
const W = [
 {t:"Woche 1 · Ankommen",s:2,w:"8–10",st:0,i:"Anstrengung 5 von 10: vier bis fünf Wiederholungen wären noch möglich. Technik lernen, Stufe 1 jeder Übung."},
 {t:"Woche 2 · Aufbauen",s:3,w:"8–10",st:1,i:"Anstrengung 6 von 10. Ein Satz mehr, Stufe 2. Ab jetzt zügig hoch, langsam runter."},
 {t:"Woche 3 · Fordern",s:3,w:"10–12",st:2,i:"Anstrengung 7 von 10: zwei bis drei Wiederholungen in Reserve. Neu am Montag: die Swing-Vorstufe mit der Kettlebell."},
 {t:"Woche 4 · Leichter",s:2,w:"8–10",st:1,i:"Entlastungswoche: weniger Sätze, damit der Körper aufholt. Am Sonntag die Messwerte für Woche 4 eintragen."},
 {t:"Woche 5 · Kettlebell-Phase",s:3,w:"8–10",st:2,i:"Neu: Freitag ist Kettlebell-Zirkel, montags richtige Swings. Anstrengung 6–7 von 10."},
 {t:"Woche 6 · Steigern",s:3,w:"10–12",st:3,i:"Anstrengung 7 von 10, Stufe 4. Im Zirkel drei Runden."},
 {t:"Woche 7 · Höhepunkt",s:3,w:"10–12",st:3,i:"Die forderndste Woche. Neu im Zirkel: Umsetzen. Wenn der Schmerz gelb zeigt, bei Woche 6 bleiben."},
 {t:"Woche 8 · Leichter und messen",s:2,w:"8–10",st:3,i:"Weniger Sätze, gleiche Stufe. Am Sonntag die Messwerte für Woche 8 eintragen. Danach wieder bei Woche 1 beginnen, mit schwereren Stufen."}
];
const WOCHEN = W.length, TAGE = WOCHEN*7;
const WTAG = ["Mo","Di","Mi","Do","Fr","Sa","So"];
const WOCHENPLAN = ["A","M1","B","G","C","M2","R"];
const TAGNAME = {A:"Kraft",B:"Kraft",C:"Kraft",Z:"Kettlebell",M1:"Mobility",M2:"Ausdauer",G:"Groß und schnell",R:"Erholung",TT:"Tischtennis",S:"Kurz"};
const TYPKLASSE = {A:"kraft",B:"kraft",C:"kraft",Z:"kraft",M1:"mob",M2:"koord",G:"koord",R:"ruhe",TT:"koord",S:"ruhe"};
const FORMEN = [["gut","Gut"],["mittel","Geht so"],["schwach","Schwach"]];
const PAUSE_SATZ = 30, VORLAUF = 5;
const ATEM = [["Einatmen",4],["Ausatmen",8],["Ruhe",1]];

const T = (id,sec,s=1,side=false)=>({id,k:"t",sec,s,side});
const R = (id,reps,s=1,side=false)=>({id,k:"r",reps,s,side});
const B = (id,n,s=1,side=false)=>({id,k:"b",n,s,side});
const K = (id,side=false)=>({id,k:"k",side});

/* Tagesform: "Geht so" = ein Satz bzw. eine Runde weniger, "Schwach" = Kurzprogramm. */
let FORM = "gut";
const saetze = wk => Math.max(1, W[wk].s - (FORM==="mittel"?1:0));
const runden = n => Math.max(1, n - (FORM==="mittel"?1:0));

function plan(typ,wk){
  const st = W[wk].st, s = saetze(wk);
  const PYR = "5, 4, 3 je Seite · je 8 s halten";
  const auf = extra => ({n:"Aufwärmen",m:5,u:[B("atem",6),R("katze","5 sehr langsam"),T("marsch",60),extra||R("bandzug","12"),T("hocke",30,2)]});
  const schwung = wk<2 ? null : wk<4 ? R("swingvor","6",s) : R("swing",["10","12","15","10"][wk-4],s);
  const zr = [0,0,0,0,2,3,3,2][wk];
  const P = {
   A:{t:"Kraft A · Beine, Ziehen, Hüftschwung",b:[auf(),
     {n:"Mobility",m:4,u:[B("hueftbeuger",4,1,true),B("verbeugung",3,2)]},
     {n:"Kraft, Paar 1 im Wechsel",m:6,pair:true,u:[K("kniebeuge"),K("trxrudern")]},
     {n:"Kraft, Paar 2 im Wechsel",m:6,pair:true,u:[K("kreuzheben"),K("facepull")]},
     ...(schwung?[{n:"Hüftschwung mit der Kettlebell",m:3,note:"Kraft aus der Hüfte, die Arme sind nur Seile. Nach jedem Satz 60 Sekunden ruhig gehen.",u:[schwung]}]:[]),
     {n:"Rumpf",m:5,u:[R("pallof","8",1,true),R("birddog",PYR)]},
     {n:"Ausklang",m:3,u:[T("haengen",25,2),B("rippenband",5)]}]},
   B:{t:"Kraft B · Drücken, Ziehen, Rumpf",b:[auf(),
     {n:"Mobility",m:wk<4?4:3,u:wk<4?[R("schulterblattstuetz","8–10",2),R("kinn","8, je 5 s halten")]:[R("kinn","8, je 5 s halten")]},
     {n:"Kraft, Paar 1 im Wechsel",m:6,pair:true,u:[K("liegestuetz"),K("einarmrudern",true)]},
     {n:"Kraft, Paar 2 im Wechsel",m:6,pair:true,u:[K("druecken",true),R("aussenrot","12",1,true)]},
     ...(wk>=4?[{n:"Arme im Wechsel (aus dem Kettlebell-Plan)",m:4,pair:true,u:[R("curl","10"),R("trizeps","10")]}]:[]),
     {n:"Rumpf",m:wk<4?5:4,u:[R("kaefer","6",1,true),R("seitstuetz",PYR)]},
     {n:"Ausklang",m:3,u:[B("brust",3,1,true),T("haengen",25),B("atem",5)]}]},
   C:{t:"Kraft C · Einbeinig und Tragen",b:[auf(),
     {n:"Mobility",m:6,u:[R("sitz9090","6 Wechsel"),R("kniewand","8",1,true),R("beinheben","8, dann 30 s halten",1,true)]},
     {n:"Kraft, Paar 1 im Wechsel",m:6,pair:true,u:[K("ausfall",true),K("latzug")]},
     {n:"Kraft, Paar 2 im Wechsel",m:6,pair:true,u:[K("bruecke"),R("schulterzug","6")]},
     {n:"Rumpf",m:4,u:[T("tragen",30,2,true),T("unterarmstuetz",20,[2,3,2,3][st])]},
     {n:"Ausklang",m:3,u:[B("figur4",3,1,true),B("krokodil",6)]}]},
   Z:{t:"Kettlebell-Zirkel",b:[auf(R("halo","4 je Richtung")),
     {n:"Zirkel: "+runden(zr)+" Runden",m:runden(zr)*7,zirkel:true,rounds:runden(zr),rest:90,
      note:"Alle Übungen nacheinander, nach jeder Runde 90 Sekunden Pause. Kettlebell 10 kg, Pullover und Halo mit 4 kg. Sauber vor schnell.",
      u:[R("einarmrudern","8 je Seite"),...(wk>=6?[R("umsetzen","5 je Seite")]:[]),R("swing","10"),R("kniebeuge","8"),R("curl","8"),R("pullover","8"),R("halo","4 je Richtung"),R("liegestuetz","6–8")]},
     {n:"Ausklang",m:4,u:[T("haengen",25,2),B("hueftbeuger",3,1,true),B("krokodil",6)]}]},
   M1:{t:"Mobility oben · Brustkorb, Schulter, Gleichgewicht",b:[auf(R("schulterkreis","3 je Richtung",1,true)),
     {n:"Atmung und Brustkorb",m:7,u:[T("rolleflanke",60,1,true),B("lufttanker",5),R("luftwelle","3 lange Ausatmungen"),R("buch","8",1,true)]},
     {n:"Schulter und Nacken",m:8,u:[T("ballbrust",60,1,true),R("wandgleiten","10"),R("wandengel","8"),R("kinn","10, je 5 s halten"),R("nackendreh","5",1,true)]},
     {n:"Gleichgewicht",m:4,note:"Neben der Sprossenwand. Beim Tandemgang laut rückwärts zählen, in Dreierschritten.",u:[T("blick",30,2),T("einbein",20,2,true),R("tandem","4 Bahnen")]},
     {n:"Leichte Aktivierung",m:3,u:wk<2?[R("facepull","12 leicht",2),R("trxy","8")]:[R("halo","5 je Richtung, 4 kg"),R("trxy","8")]},
     {n:"Ausklang",m:3,u:[T("haengen",30),B("krokodil",8)]}]},
   M2:{t:"Ausdauer und Hüfte",b:[
     {n:"Einlaufen",m:3,u:[T("marsch",60),R("hueftkreis","3 je Richtung",1,true),T("hocke",30)]},
     {n:"Ausdauer",m:[15,15,20,15,20,25,25,20][wk],note:"Zügig gehen, Rad oder Crosstrainer. Puls darf hoch, du kannst aber noch kurze Sätze sprechen.",u:[T("gehen",[15,15,20,15,20,25,25,20][wk]*60)]},
     {n:"Hüfte und Beine",m:6,u:[B("hueftbeuger",4,1,true),R("beinheben","10, dann 30 s halten",1,true),R("sitz9090","8 Wechsel"),R("kniewand","10",1,true)]},
     {n:"Ausklang",m:3,u:[B("figur4",3,1,true),B("krokodil",8)]}]},
   G:{t:"Groß und schnell · Koordination und Puls",b:[auf(),
     {n:"Zirkel: "+runden(wk<1?2:3)+" Runden",m:runden(wk<1?2:3)*6,auto:true,rounds:runden(wk<1?2:3),work:40,pause:20,note:"Läuft von allein: 40 Sekunden üben, 20 Sekunden wechseln. Bewegungen groß und schnell, laut mitzählen. Puls darf hoch: Anstrengung 7 von 10.",u:["ueberkreuz","aufstehen","boxen","seitschritt","reichweite","holzhacker"].map(id=>T(id,40))},
     {n:"Gleichgewicht",m:4,u:[T("blick",30,2),T("einbein",20,2,true)]},
     {n:"Ausklang",m:3,u:[T("haengen",25,2),B("atem",6)]}]},
   TT:{t:"Tischtennis · dein Training heute",tt:true,b:[
     {n:"Vor dem Spielen",m:8,note:"Zu Hause oder in der Halle. Das Spiel selbst ist dein Training: Reaktion, Gleichgewicht, Puls.",u:[T("marsch",60),R("schulterkreis","3 je Richtung",1,true),T("holzhacker",40),R("seitschritt","10 Schritte je Richtung"),T("ttschatten",40),T("blick",30)]},
     {n:"Nach dem Spielen",m:5,note:"Am Abend oder gleich nach dem Spiel.",u:[B("krokodil",6),B("hueftbeuger",3,1,true),B("brust",3,1,true)]}]},
   S:{t:"Kurzprogramm für einen schwachen Tag",b:[
     {n:"Sanft in Gang kommen",m:12,note:"Das reicht heute. Auch wenig Bewegung an schwachen Tagen hält beweglich, der Tag zählt voll.",u:[B("atem",6),R("katze","5 sehr langsam"),T("marsch",60),R("aufstehen","6 langsam, mit Abstützen"),T("gehen",300)]},
     {n:"Ausklang",m:3,u:[B("krokodil",8)]}]},
   R:{t:"Erholung · Atmung und Lockern",b:[
     {n:"Atmung",m:9,u:[B("atem",8),B("lufttanker",5),R("luftwelle","3 lange Ausatmungen"),B("rippenband",8),B("krokodil",12)]},
     {n:"Sanfte Mobility",m:12,u:[T("rolleflanke",60,1,true),R("katze","5 sehr langsam"),R("buch","6",1,true),B("hueftbeuger",4,1,true),B("figur4",3,1,true),R("nackendreh","5",1,true),B("nackendehn",3,1,true),T("haengen",30,2)]},
     {n:"Gehen",m:10,u:[T("gehen",600)]}]}
  };
  return Object.assign({typ:TYPKLASSE[typ],kurz:typ},P[typ]);
}
const wocheVon = nr => Math.min(WOCHEN-1,Math.floor((nr-1)/7));
const wtagVon = nr => (nr-1)%7;
function typVon(nr){
  const wk = wocheVon(nr), d = wtagVon(nr), tt = store.get("tt_"+wk,"");
  let t = WOCHENPLAN[d];
  if(t==="C" && wk>=4) t = "Z";
  if(tt==="mo"){ if(d===0) t = "TT"; else if(d===3) t = "A"; }
  if(tt==="do" && d===3) t = "TT";
  return t;
}
function tagPlan(nr){
  FORM = store.get("form_"+nr,"gut");
  let t = typVon(nr);
  if(FORM==="schwach" && t!=="TT" && t!=="R") t = "S";
  return plan(t, wocheVon(nr));
}
const minuten = p => p.b.reduce((a,b)=>a+b.m,0);
const stufe = wk => W[wk].st;

function dosis(it,wk,b){
  const js = it.side ? " je Seite" : "";
  if(it.k==="k") return saetzeFuer(it.id,saetze(wk))+" × "+repsFuer(it.id,W[wk].w)+js;
  if(b.zirkel){ const n = saetzeFuer(it.id,b.rounds); return repsFuer(it.id,it.reps)+(n<b.rounds?", nur "+n+(n===1?" Runde":" Runden"):""); }
  const s = saetzeFuer(it.id,b.pair ? saetze(wk) : it.s), vor = s>1 ? s+" × " : "";
  if(it.k==="r") return vor+repsFuer(it.id,it.reps)+js;
  if(it.k==="t") return vor+(it.sec>=120 ? (it.sec/60)+" min" : it.sec+" s")+js;
  return vor+it.n+" Atemzüge"+js;
}

function schritte(nr){
  const wk = wocheVon(nr), p = tagPlan(nr), out = [];
  const push = (b,it,satz,von,seite,extra)=>out.push(Object.assign({b:b.n,id:it.id,k:it.k==="k"?"r":it.k,
    sec:it.sec,n:it.n,reps:it.k==="k"||it.k==="r"?repsFuer(it.id,it.k==="k"?W[wk].w:it.reps):it.reps,plan:it.k==="k"?W[wk].w:it.reps,side:it.side,satz,von,seite,wk:stufeFuer(it.id,wk)},extra||{}));
  for(const b of p.b){
    if(b.auto){
      for(let r=1;r<=b.rounds;r++) b.u.forEach((it,x)=>push(b,it,r,b.rounds,0,
        {auto:true,pause:b.pause,erste:r===1&&x===0,runde:true}));
      out[out.length-1].letzteAuto = true;
    } else if(b.zirkel){
      for(let r=1;r<=b.rounds;r++){ const dran = b.u.filter(it=>r<=saetzeFuer(it.id,b.rounds)); dran.forEach((it,x)=>push(b,it,r,b.rounds,0,
        {runde:true,rest:x===dran.length-1&&r<b.rounds?b.rest:0})); }
    } else if(b.pair){
      const n = saetze(wk);
      for(let r=1;r<=n;r++) for(const it of b.u){ const m = saetzeFuer(it.id,n); if(r<=m) push(b,it,r,m,0,{rest:PAUSE_SATZ}); }
    } else {
      for(const it of b.u){
        const s = saetzeFuer(it.id,it.k==="k" ? saetze(wk) : it.s);
        for(let r=1;r<=s;r++){
          if(it.side && it.k!=="r" && it.k!=="k"){ push(b,it,r,s,1); push(b,it,r,s,2); }
          else push(b,it,r,s,0,{rest:(it.k==="r"||it.k==="k")&&r<s?(it.id.startsWith("swing")?60:20):0});
        }
      }
    }
  }
  /* Beim letzten Satz einer Kraftübung fragt die App, wie schwer es war. */
  const zuletzt = {};
  out.forEach((s,i)=>{ if(s.k==="r" && lernbar(s.id) && !/leicht/.test(s.reps)) zuletzt[s.id] = i; });
  for(const id in zuletzt) out[zuletzt[id]].fragen = true;
  return out;
}

const store = {
  get(k,d){try{const v=localStorage.getItem("tp28_"+k);return v===null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem("tp28_"+k,v)}catch(e){}},
  clear(){try{Object.keys(localStorage).filter(k=>k.startsWith("tp28_")).forEach(k=>localStorage.removeItem(k))}catch(e){}}
};
const $ = s => document.querySelector(s);
const erledigt = nr => store.get("tag_"+nr,"0")==="1";

function heuteNr(){
  const s = store.get("start","");
  if(!s) return 0;
  const a = new Date(s+"T00:00:00"), h = new Date(); h.setHours(0,0,0,0);
  return Math.round((h-a)/864e5)+1;
}
const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function montag(d){ const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return iso(x); }
function neuerDurchgang(){ try{ Object.keys(localStorage).filter(k=>/^tp28_(tag|schmerz|form|tt)_|^tp28_lauf$/.test(k)).forEach(k=>localStorage.removeItem(k)); }catch(e){} }
const lies = (k,d) => { try{ const v = JSON.parse(store.get(k,"null")); return v===null ? d : v; }catch(e){ return d; } };
const merke = (k,v) => store.set(k,JSON.stringify(v));
const esc = t => String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
