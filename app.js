"use strict";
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
  if(it.k==="k") return saetze(wk)+" × "+W[wk].w+js;
  if(b.zirkel) return it.reps;
  const s = b.pair ? saetze(wk) : it.s, vor = s>1 ? s+" × " : "";
  if(it.k==="r") return vor+it.reps+js;
  if(it.k==="t") return vor+(it.sec>=120 ? (it.sec/60)+" min" : it.sec+" s")+js;
  return vor+it.n+" Atemzüge"+js;
}

function schritte(nr){
  const wk = wocheVon(nr), p = tagPlan(nr), out = [], st = stufe(wk);
  const push = (b,it,satz,von,seite,extra)=>out.push(Object.assign({b:b.n,id:it.id,k:it.k==="k"?"r":it.k,
    sec:it.sec,n:it.n,reps:it.k==="k"?W[wk].w:it.reps,side:it.side,satz,von,seite,wk:st},extra||{}));
  for(const b of p.b){
    if(b.auto){
      for(let r=1;r<=b.rounds;r++) b.u.forEach((it,x)=>push(b,it,r,b.rounds,0,
        {auto:true,pause:b.pause,erste:r===1&&x===0,runde:true}));
      out[out.length-1].letzteAuto = true;
    } else if(b.zirkel){
      for(let r=1;r<=b.rounds;r++) b.u.forEach((it,x)=>push(b,it,r,b.rounds,0,
        {runde:true,rest:x===b.u.length-1&&r<b.rounds?b.rest:0}));
    } else if(b.pair){
      const n = saetze(wk);
      for(let r=1;r<=n;r++) for(const it of b.u) push(b,it,r,n,0,{rest:PAUSE_SATZ});
    } else {
      for(const it of b.u){
        const s = it.k==="k" ? saetze(wk) : it.s;
        for(let r=1;r<=s;r++){
          if(it.side && it.k!=="r" && it.k!=="k"){ push(b,it,r,s,1); push(b,it,r,s,2); }
          else push(b,it,r,s,0,{rest:(it.k==="r"||it.k==="k")&&r<s?(it.id.startsWith("swing")?60:20):0});
        }
      }
    }
  }
  return out;
}

const store = {
  get(k,d){try{const v=localStorage.getItem("tp28_"+k);return v===null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem("tp28_"+k,v)}catch(e){}},
  clear(){try{Object.keys(localStorage).filter(k=>k.startsWith("tp28_")).forEach(k=>localStorage.removeItem(k))}catch(e){}}
};
const $ = s => document.querySelector(s);
const erledigt = nr => store.get("tag_"+nr,"0")==="1";

let ac = null;
function ton(f,d,vol){
  if(store.get("ton","1")!=="1") return;
  try{
    ac = ac || new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==="suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(vol||0.25,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+d);
    o.start(); o.stop(ac.currentTime+d);
  }catch(e){}
}
const tonEnde = ()=>{ton(880,.18);setTimeout(()=>ton(1175,.3),200);try{navigator.vibrate&&navigator.vibrate([150,80,150])}catch(e){}};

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

function heuteNr(){
  const s = store.get("start","");
  if(!s) return 0;
  const a = new Date(s+"T00:00:00"), h = new Date(); h.setHours(0,0,0,0);
  return Math.round((h-a)/864e5)+1;
}
const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");

/* Eigene Video-Links je Übung. Sie stehen nie im öffentlichen Code: Quelle ist window.VIDEOS (nur lokale Fassung)
   oder eine Liste, die der Nutzer selbst einfügt und die nur in diesem Browser gespeichert wird. */
const esc = t => String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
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
  if(tm && !tm.paused){ const h=$("#spHaupt"); if(h && h.textContent==="Pause") h.click(); }
  const d = document.createElement("div"); d.className = "vid-fenster"; d.id = "vidFenster";
  d.innerHTML = '<div class="vid-innen"><div class="vid-kopf"><b>'+esc(E[id].n)+'</b><button type="button" class="btn" id="vidZu">Schließen</button></div>'+
    (src?'<div class="vid-rahmen"><iframe src="'+esc(src)+'" title="'+esc(v[0])+'" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>':"")+
    '<p class="klein">'+esc(v[0])+' · <a href="'+esc(v[1])+'" target="_blank" rel="noopener">Im Browser öffnen</a>, falls das Video hier nicht startet.</p></div>';
  document.body.appendChild(d);
  const zu = ()=>d.remove();
  d.addEventListener("click",e=>{ if(e.target===d || e.target.id==="vidZu") zu(); });
}
document.addEventListener("click",e=>{
  const b = e.target.closest && e.target.closest("[data-vid]");
  if(b){ e.preventDefault(); videoZeigen(b.dataset.vid,+b.dataset.vi); }
});

function zeile(it,wk,b){
  const e = E[it.id];
  const sx = e.st ? '<br><b class="stufe">Stufe diese Woche:</b> '+e.st[stufe(wk)] : "";
  return '<details class="ue"><summary><span>'+e.n+'</span><span class="dosis">'+dosis(it,wk,b)+'</span></summary><div class="wie"><div class="anim" data-anim="'+it.id+'" data-wk="'+stufe(wk)+'"></div>'+e.h+(e.c?'<br><b>Achte auf:</b> '+e.c:"")+sx+videoKnoepfe(it.id)+'</div></details>';
}

function datumVon(nr){
  const s = store.get("start",""); if(!s) return "";
  const d = new Date(s+"T00:00:00"); d.setDate(d.getDate()+nr-1);
  return d.getDate()+"."+(d.getMonth()+1)+".";
}
function formKnoepfe(nr){
  const f = store.get("form_"+nr,"gut");
  return '<div class="form-reihe" role="group" aria-label="Tagesform"><span class="klein">Wie geht es dir heute?</span>'+FORMEN.map(x=>'<button type="button" class="btn'+(f===x[0]?" haupt":"")+'" data-form="'+nr+':'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>').join("")+'</div>';
}
function ttKnopf(nr){
  const d = wtagVon(nr), wk = wocheVon(nr), tt = store.get("tt_"+wk,"");
  if(d===0) return tt==="mo" ? '<button type="button" class="btn" data-tt="'+wk+':">Doch kein Tischtennis heute</button>' : '<button type="button" class="btn" data-tt="'+wk+':mo">Heute Tischtennis</button>';
  if(d===3){
    if(tt==="mo") return '<span class="klein">Tischtennis war am Montag, deshalb heute Kraft A.</span>';
    return tt==="do" ? '<button type="button" class="btn" data-tt="'+wk+':">Doch kein Tischtennis heute</button>' : '<button type="button" class="btn" data-tt="'+wk+':do">Heute Tischtennis</button>';
  }
  return "";
}
function zeigePlan(){
  const h = heuteNr(), fertig = [...Array(TAGE)].filter((_,i)=>erledigt(i+1)).length;
  let kopf = "";
  if(!h){
    kopf = '<div class="card heute"><h3>Wann geht es los?</h3><p class="klein">Jede Woche beginnt am Montag. Wählst du einen anderen Tag, beginnt der Plan am Montag dieser Woche; die Tage davor einfach auslassen.</p><div class="reihe"><button class="btn haupt" id="startHeute" type="button">Diese Woche beginnen</button><input type="date" id="startDatum" aria-label="Starttag wählen"></div></div>';
  } else if(h>TAGE){
    kopf = '<div class="card heute"><h3>Die 8 Wochen sind um</h3><p class="klein">'+fertig+' von '+TAGE+' Einheiten erledigt. Trag die Messwerte für Woche 8 ein und vergleiche. Danach von vorn beginnen, mit der nächsten Stufe oder schwererer Kettlebell.</p><div class="reihe"><button class="btn haupt" id="neuStart" type="button">Neuen Durchgang beginnen</button></div></div>';
  } else if(h<1){
    kopf = '<div class="card heute"><h3>Start in '+(1-h)+' Tag(en)</h3><p class="klein">Du kannst schon jetzt jede Einheit ansehen oder ausprobieren.</p></div>';
  } else {
    const p = tagPlan(h);
    kopf = '<div class="card heute"><div class="klein">Heute · '+WTAG[wtagVon(h)]+' · Tag '+h+' von '+TAGE+'</div><h3>'+p.t+'</h3><p class="klein">'+minuten(p)+' Minuten'+(p.tt?' plus Spiel':'')+' · '+W[wocheVon(h)].t+'</p>'+
      (p.kurz!=="TT"&&p.kurz!=="R"?formKnoepfe(h):"")+
      '<div class="reihe"><button class="btn haupt" data-start="'+h+'" type="button">'+(erledigt(h)?"Noch einmal starten":"Einheit starten")+'</button><a class="btn" href="#tag'+h+'" data-auf="'+h+'">Übungen ansehen</a>'+ttKnopf(h)+'</div></div>';
  }
  const ZW = [["Gestützte tiefe Hocke","1–2 Minuten an der Sprossenwand oder am Türrahmen"],["Schulterkreisen unter Spannung","3 langsame Kreise je Richtung und Seite"],["Brustöffnung","Fäuste seitlich an den Brustkorb, Ellbogen nach hinten schieben, 3 Sekunden halten, dreimal"]];
  const tagKey = iso(new Date());
  kopf += '<div class="card zw"><h3>Zwischendurch</h3><p class="klein">Zusätzlich zur Einheit, über den Tag verteilt: jede Übung dreimal. Antippen, wenn erledigt.</p>'+ZW.map((z,i)=>{const n=+store.get("zw_"+tagKey+"_"+i,"0");return '<button type="button" class="zw-zeile'+(n>=3?" voll":"")+'" data-zw="'+i+'"><span><b>'+z[0]+'</b><br><span class="klein">'+z[1]+'</span></span><span class="zw-zahl">'+Math.min(n,3)+' / 3</span></button>'}).join("")+'</div>';
  let html = kopf+'<div class="fortschritt"><span class="min">'+fertig+' / '+TAGE+'</span><div class="balken"><i style="width:'+(fertig/TAGE*100)+'%"></i></div></div>';
  const aktWk = h>=1&&h<=TAGE ? wocheVon(h) : 0;
  for(let wk=0;wk<WOCHEN;wk++){
    if(wk===4) html += '<h2 class="phase">Phase 2 · Kettlebell</h2>';
    if(wk===0) html += '<h2 class="phase">Phase 1 · Grundlagen</h2>';
    html += '<details class="woche"'+(wk===aktWk?" open":"")+'><summary class="woche-kopf"><h3>'+W[wk].t+'</h3><span class="klein">Kraftteil: '+W[wk].s+' Sätze × '+W[wk].w+' Wiederholungen</span></summary><div class="woche-info">'+W[wk].i+'</div>';
    for(let d=0;d<7;d++){
      const nr = wk*7+d+1, p = tagPlan(nr), ok = erledigt(nr), dt = datumVon(nr);
      const sv = store.get("schmerz_"+nr,""), fm = store.get("form_"+nr,"gut");
      html += '<details class="tag'+(nr===h?" ist-heute":"")+'" id="tag'+nr+'"><summary><span class="nr">'+WTAG[d]+(dt?'<br><span class="klein">'+dt+'</span>':'')+'</span><span class="typ t-'+p.typ+'">'+TAGNAME[p.kurz]+'</span><span class="titel">'+p.t+' <span class="klein">· '+minuten(p)+' min'+(fm==="mittel"?' · leichter':'')+'</span></span><span class="haken'+(ok?" an":"")+'" aria-label="'+(ok?"erledigt":"offen")+'">'+(ok?"✓":"")+'</span></summary><div class="tag-inhalt"><div class="reihe"><button class="btn haupt" data-start="'+nr+'" type="button">Einheit starten</button><button class="btn" data-haken="'+nr+'" type="button">'+(ok?"Als offen markieren":"Als erledigt markieren")+'</button>'+ttKnopf(nr)+(sv?'<span class="klein">Schmerz vorher → nachher: '+sv+'</span>':"")+'</div>';
      if(p.kurz!=="TT"&&p.kurz!=="R") html += formKnoepfe(nr);
      if(nr===1) html += '<div class="block"><div class="block-notiz">Vor der ersten Einheit: unter „Messwerte“ die Tests machen und eintragen (10 Minuten).</div></div>';
      if(nr===28||nr===56) html += '<div class="block"><div class="block-notiz">Heute: dieselben Tests wie zum Start unter „Messwerte“ eintragen und vergleichen.</div></div>';
      for(const b of p.b) html += '<div class="block"><div class="block-kopf"><span>'+b.n+'</span><span class="min">'+b.m+' min</span></div>'+(b.note?'<div class="block-notiz">'+b.note+'</div>':"")+b.u.map(u=>zeile(u,wk,b)).join("")+'</div>';
      html += '</div></details>';
    }
    html += '</details>';
  }
  $("#plan").innerHTML = html;
  const sh = $("#startHeute");
  if(sh){
    sh.onclick = ()=>{store.set("start",montag(new Date()));zeigePlan()};
    $("#startDatum").onchange = e=>{ if(e.target.value){store.set("start",montag(new Date(e.target.value+"T00:00:00")));zeigePlan()} };
  }
  const ns = $("#neuStart");
  if(ns) ns.onclick = ()=>{ if(confirm("Neuen Durchgang beginnen? Häkchen, Tagesform und Tischtennis-Tage werden zurückgesetzt, Messwerte bleiben.")){ neuerDurchgang(); store.set("start",montag(new Date())); zeigePlan(); } };
}
function montag(d){ const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return iso(x); }
function neuerDurchgang(){ try{ Object.keys(localStorage).filter(k=>/^tp28_(tag|schmerz|form|tt)_/.test(k)).forEach(k=>localStorage.removeItem(k)); }catch(e){} }
$("#plan").addEventListener("click",e=>{
  const s = e.target.closest("[data-start]"), k = e.target.closest("[data-haken]"), a = e.target.closest("[data-auf]");
  const zw = e.target.closest("[data-zw]"), fo = e.target.closest("[data-form]"), tt = e.target.closest("[data-tt]");
  if(fo){ const [nr,v]=fo.dataset.form.split(":"); store.set("form_"+nr,v); const offen=[...document.querySelectorAll("details.tag[open]")].map(d=>d.id); zeigePlan(); offen.forEach(id=>{const d=$("#"+id); if(d) d.open=true;}); return; }
  if(tt){ const [wk,v]=tt.dataset.tt.split(":"); store.set("tt_"+wk,v); const offen=[...document.querySelectorAll("details.tag[open]")].map(d=>d.id); zeigePlan(); offen.forEach(id=>{const d=$("#"+id); if(d) d.open=true;}); return; }
  if(zw){ const k="zw_"+iso(new Date())+"_"+zw.dataset.zw, n=+store.get(k,"0"); store.set(k,String(n>=3?0:n+1)); zeigePlan(); return; }
  if(s) starte(+s.dataset.start);
  if(k){ const nr=k.dataset.haken; store.set("tag_"+nr,erledigt(nr)?"0":"1"); zeigePlan(); const d=$("#tag"+nr); if(d) d.open=true; }
  if(a){ const d=$("#tag"+a.dataset.auf); if(d) d.open=true; }
});

const M = [
 ["schmerz","Schmerz im Schnitt (0–10)","Mittelwert der letzten drei Tage an der schlimmsten Stelle"],
 ["vorbeuge","Vorbeuge: Abstand Finger–Boden (cm)","Beine gestreckt, locker hängen lassen, Abstand messen"],
 ["hocke","Tiefe Hocke ohne Festhalten (s)","Fersen am Boden; 0, wenn es nur mit Festhalten geht"],
 ["liege","Liegestütze am Stück","Saubere Wiederholungen am Boden"],
 ["hang","Aushängen (s)","Bis der Griff nachlässt, höchstens 60 s"],
 ["nackenl","Nackendrehung links","Wie weit siehst du? Etwa: Kinn bis Mitte Schlüsselbein / bis Schulter"],
 ["nackenr","Nackendrehung rechts","Wie links"],
 ["brustkorb","Brustkorb-Dehnung (cm)","Maßband auf Höhe der Brustbeinspitze: Umfang voll eingeatmet minus voll ausgeatmet"],
 ["engel","Wandengel","Bleiben Handrücken und Ellbogen an der Wand? ja / teilweise / nein"],
 ["einbeinl","Einbeinstand links (s)","Arme locker, höchstens 30 s"],
 ["einbeinr","Einbeinstand rechts (s)","Wie links"],
 ["haender","Hände hinter dem Rücken, rechte oben (cm)","Eine Hand von oben, eine von unten; Abstand der Fingerspitzen, 0 = sie berühren sich"],
 ["haendel","Hände hinter dem Rücken, linke oben (cm)","Wie rechts"],
 ["blindmarsch","Marschieren mit geschlossenen Augen (cm)","Startpunkt markieren, 30 s auf der Stelle marschieren, Abweichung messen. Neben der Wand, am besten schaut jemand zu"],
 ["ausatmen","Lange Ausatmung (s)","Dreimal ruhig atmen, dann einmal so langsam wie möglich durch die Nase ausatmen und die Zeit stoppen. Nicht pressen; gern jede Woche wiederholen"],
 ["stuhl","5 × Aufstehen vom Stuhl (s)","Arme vor der Brust verschränkt, so schnell wie sicher möglich fünfmal ganz aufstehen und hinsetzen, Zeit stoppen"],
 ["tug","Aufstehen, 3 m gehen, zurück (s)","Vom Stuhl aufstehen, in normalem Tempo bis zu einer Markierung in 3 m, umdrehen, zurück und hinsetzen"],
 ["swingtest","Swings mit 10 kg in 60 s","Erst ab Woche 4. Nur saubere Wiederholungen zählen, aufhören, sobald die Technik nachlässt"]
];
const MSP = [["1","Start"],["w4","Woche 4"],["w8","Woche 8"]];
function zeigeMesswerte(){
  $("#messwerte").innerHTML = M.map(m=>'<tr><td><b>'+m[1]+'</b><div class="klein">'+m[2]+'</div></td>'+MSP.map(x=>'<td><input data-m="'+m[0]+'_'+x[0]+'" aria-label="'+m[1]+' '+x[1]+'"></td>').join("")+'</tr>').join("");
  document.querySelectorAll("input[data-m]").forEach(i=>{
    i.value = store.get("m_"+i.dataset.m,"");
    i.oninput = ()=>store.set("m_"+i.dataset.m,i.value);
  });
}

let S = null;
function starte(nr){
  S = {nr,steps:schritte(nr),i:0,start:Date.now()};
  document.querySelectorAll("main > section.ansicht, nav.tabs").forEach(x=>x.hidden=true);
  $("#spieler").hidden = false;
  ton(1,.01,0.001);
  wachBleiben(true);
  zeigeSchritt(false);
  window.scrollTo(0,0);
}
function beende(){
  stoppe(); wachBleiben(false);
  $("#spieler").hidden = true; $("nav.tabs").hidden = false;
  S = null; zeigePlan(); tab(location.hash.slice(1)||"plan");
}
function zahl(l){ return l>=60 ? Math.floor(l/60)+":"+String(l%60).padStart(2,"0") : String(l); }

function zeigeSchritt(autostart){
  stoppe();
  const st = S.steps[S.i], e = E[st.id], n = S.steps.length, nxt = S.steps[S.i+1];
  let gross, klein = "";
  if(st.k==="t") gross = zahl(st.sec);
  else if(st.k==="b") gross = st.n+" Atemzüge";
  else gross = st.reps+(/^[\d–]+$/.test(st.reps)?" Wdh.":"");
  if(st.side && st.k==="r") klein = "je Seite";
  if(st.seite) klein = "Seite "+st.seite+" von 2"+(st.seite===1?" · steifere Seite zuerst":"");
  const satz = st.von>1 ? (st.runde?"Runde ":"Satz ")+st.satz+" von "+st.von : "";
  const stufe = e.st ? '<p><b class="stufe">Stufe diese Woche:</b> '+e.st[st.wk]+'</p>' : "";
  $("#spieler").innerHTML =
   '<div class="sp-kopf"><button class="btn" id="spZu" type="button" aria-label="Einheit beenden">Beenden</button><div class="balken"><i style="width:'+(S.i/n*100)+'%"></i></div><span class="klein">'+(S.i+1)+' / '+n+'</span></div>'+
   '<div class="sp-block">'+st.b+(satz?' · '+satz:"")+'</div>'+
   '<h2 class="sp-name">'+e.n+'</h2>'+
   '<div class="anim sp-anim" data-anim="'+st.id+'" data-wk="'+st.wk+'"></div>'+
   '<div class="sp-buehne" id="buehne"><div class="kreis" id="kreis" hidden></div><div class="sp-zahl '+(st.k==="t"?"":"text")+'" id="zahl">'+gross+'</div><div class="sp-phase" id="phase">'+klein+'</div></div>'+
   '<div class="sp-tasten"><button class="btn haupt gross" id="spHaupt" type="button"></button></div>'+
   '<div class="sp-neben"><button class="btn" id="spZurueck" type="button"'+(S.i===0?" disabled":"")+'>Zurück</button><button class="btn" id="spWeiter" type="button">Überspringen</button></div>'+
   '<div class="card sp-wie"><p>'+e.h+'</p>'+(e.c?'<p><b>Achte auf:</b> '+e.c+'</p>':"")+stufe+videoKnoepfe(st.id)+'</div>'+
   '<p class="klein sp-naechste">'+(nxt?'Danach: '+E[nxt.id].n:'Das ist die letzte Übung.')+'</p>';
  const haupt = $("#spHaupt"), z = $("#zahl"), ph = $("#phase");
  if(window.Anim || typeof Anim!=="undefined") Anim.start($("#spieler .anim"));
  $("#spZu").onclick = ()=>{ if(confirm("Einheit beenden? Der Tag wird nicht als erledigt markiert.")) beende(); };
  $("#spZurueck").onclick = ()=>{ S.i=Math.max(0,S.i-1); zeigeSchritt(false); };
  $("#spWeiter").onclick = ()=>weiter(false);

  const fertigAnzeige = ()=>{ haupt.textContent = nxt?"Weiter":"Einheit abschließen"; haupt.onclick = ()=>weiter(false); haupt.disabled=false; };

  if(st.k==="r"){
    haupt.textContent = "Geschafft";
    haupt.onclick = ()=>{
      if(st.rest && nxt){
        ph.textContent = "Pause · danach: "+E[nxt.id].n;
        z.classList.remove("text");
        haupt.textContent = "Pause überspringen"; haupt.onclick = ()=>weiter(false);
        countdown(st.rest,l=>z.textContent=zahl(l),()=>{tonEnde();weiter(false)},true);
      } else weiter(false);
    };
  } else if(st.k==="t"){
    const lauf = ()=>{
      ph.textContent = klein || "Los";
      $("#buehne").classList.add("laeuft");
      if(e.takt && store.get("takt","1")==="1") taktIv = setInterval(()=>{ if(tm && !tm.paused) ton(440,.04,0.15); },600);
      haupt.textContent = "Pause"; haupt.onclick = ()=>{ haupt.textContent = pauseToggle() ? "Fortsetzen" : "Pause"; };
      countdown(st.sec,l=>{
        z.textContent = zahl(l);
        if(e.half && l===Math.floor(st.sec/2)){ ton(520,.25); ph.textContent = "Seite wechseln"; }
      },()=>{
        if(taktIv){clearInterval(taktIv);taktIv=null}
        $("#buehne").classList.remove("laeuft");
        tonEnde();
        if(st.auto && nxt && !st.letzteAuto){
          ph.textContent = "Wechseln · danach: "+E[nxt.id].n;
          haupt.textContent = "Pause"; haupt.onclick = ()=>{ haupt.textContent = pauseToggle() ? "Fortsetzen" : "Pause"; };
          countdown(st.pause,l=>z.textContent=zahl(l),()=>weiter(true),true);
        } else { z.textContent = "✓"; ph.textContent = "Fertig"; fertigAnzeige(); }
      },true);
    };
    const vorlauf = ()=>{
      ph.textContent = "Bereit machen";
      haupt.textContent = "Sofort starten"; haupt.onclick = lauf;
      countdown(VORLAUF,l=>z.textContent=zahl(l),lauf,true);
    };
    if(autostart) lauf();
    else { haupt.textContent = st.auto && st.erste ? "Zirkel starten" : "Timer starten"; haupt.onclick = vorlauf; }
  } else {
    const kreis = $("#kreis");
    haupt.textContent = "Atem-Takt starten";
    haupt.onclick = ()=>{
      kreis.hidden = false; z.classList.add("text");
      haupt.textContent = "Pause"; haupt.onclick = ()=>{ haupt.textContent = pauseToggle() ? "Fortsetzen" : "Pause"; };
      let zug = 1, p = 0;
      const phase = ()=>{
        const [name,sek] = ATEM[p];
        z.textContent = name;
        kreis.style.transitionDuration = (p===2?0.2:sek)+"s";
        if(p===0) kreis.classList.add("voll"); if(p===1) kreis.classList.remove("voll");
        if(p<2) ton(p===0?392:294,.25,0.12);
        countdown(sek,l=>{ ph.textContent = "Atemzug "+zug+" von "+st.n+" · "+l; },()=>{
          p++; if(p>2){ p=0; zug++; }
          if(zug>st.n){ kreis.hidden=true; z.textContent="✓"; ph.textContent="Fertig"; tonEnde(); fertigAnzeige(); }
          else phase();
        },false);
      };
      phase();
    };
  }
}
function weiter(autostart){
  stoppe();
  if(S.i>=S.steps.length-1) return abschluss();
  S.i++; zeigeSchritt(autostart);
  if(!autostart) window.scrollTo(0,0);
}
function abschluss(){
  stoppe();
  const min = Math.max(1,Math.round((Date.now()-S.start)/60000));
  const reihe = name => '<div class="skala" data-skala="'+name+'">'+[...Array(11)].map((_,i)=>'<button type="button" class="btn" data-w="'+i+'">'+i+'</button>').join("")+'</div>';
  $("#spieler").innerHTML = '<h2 class="sp-name">Tag '+S.nr+' geschafft</h2><p class="klein">Dauer: '+min+' Minuten.</p>'+
   '<div class="card"><h3>Schmerz vor dem Training (0–10)</h3>'+reihe("vor")+'<h3 style="margin-top:16px">Schmerz jetzt (0–10)</h3>'+reihe("nach")+
   '<p class="klein" style="margin-top:12px">Mehr als 2 Punkte Unterschied nach oben oder morgen früh noch erhöht: beim nächsten Mal einen Satz weniger oder die leichtere Stufe.</p></div>'+
   '<div class="sp-tasten"><button class="btn haupt gross" id="spSpeichern" type="button">Speichern und zurück</button></div>';
  const w = {};
  $("#spieler").querySelectorAll(".skala").forEach(sk=>sk.onclick = e=>{
    const b = e.target.closest("[data-w]"); if(!b) return;
    sk.querySelectorAll(".btn").forEach(x=>x.classList.remove("haupt")); b.classList.add("haupt");
    w[sk.dataset.skala] = b.dataset.w;
  });
  $("#spSpeichern").onclick = ()=>{
    store.set("tag_"+S.nr,"1");
    if(w.vor!==undefined || w.nach!==undefined) store.set("schmerz_"+S.nr,(w.vor??"–")+" → "+(w.nach??"–"));
    beende();
  };
  window.scrollTo(0,0);
}

function tab(name){
  if(!["plan","messwerte","hinweise"].includes(name)) name = "plan";
  if(S) return;
  document.querySelectorAll("main > section.ansicht").forEach(x=>x.hidden = x.id!=="ansicht-"+name);
  document.querySelectorAll("nav.tabs a").forEach(a=>a.classList.toggle("an",a.getAttribute("href")==="#"+name));
}
window.addEventListener("hashchange",()=>{ const h=location.hash.slice(1); if(!h.startsWith("tag")&&!h.startsWith("q")) {tab(h);window.scrollTo(0,0);} });

function einstellungen(){
  const t = $("#optTon"), k = $("#optTakt");
  t.checked = store.get("ton","1")==="1"; k.checked = store.get("takt","1")==="1";
  t.onchange = ()=>{store.set("ton",t.checked?"1":"0"); ton(880,.15)};
  k.onchange = ()=>store.set("takt",k.checked?"1":"0");
  const d = $("#optStart"); d.value = store.get("start","");
  d.onchange = ()=>{ if(d.value){ store.set("start",montag(new Date(d.value+"T00:00:00"))); d.value = store.get("start",""); } else store.set("start",""); zeigePlan(); };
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
        const l = videoListe(roh); store.set("videos",JSON.stringify(l)); vt.value = ""; stand(); zeigePlan();
      };
      $("#optVideoWeg").onclick = ()=>{ if(confirm("Alle hinterlegten Video-Links auf diesem Gerät entfernen?")){ store.set("videos","{}"); stand(); zeigePlan(); } };
    }
    stand();
  }
  $("#optReset").onclick = ()=>{ if(confirm("Wirklich alle Häkchen, Messwerte und den Starttag löschen?")){ const v = store.get("videos","{}"); store.clear(); store.set("videos",v); zeigePlan(); zeigeMesswerte(); einstellungen(); } };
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
zeigePlan(); zeigeMesswerte(); einstellungen();
tab(location.hash.slice(1)||"plan");
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(()=>{});
