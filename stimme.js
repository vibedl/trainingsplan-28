"use strict";
/* Töne und Sprachansagen. Die Ansagen nutzen die Stimme des Geräts (Web Speech), nichts wird übertragen,
   solange das Gerät eine lokale deutsche Stimme hat; lokale Stimmen werden bevorzugt. */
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

const Stimme = (()=>{
  const da = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let halt = null;
  const deutsche = () => !da ? [] : speechSynthesis.getVoices().filter(v=>/^de([-_]|$)/i.test(v.lang))
    .sort((a,b)=>(b.localService-a.localService) || (/premium|enhanced|erweitert/i.test(b.name)-/premium|enhanced|erweitert/i.test(a.name)));
  const an = () => da && store.get("sprache","1")==="1";
  /* Anzeigetext in gesprochenes Deutsch wandeln */
  function klar(t){
    return String(t).replace(/<[^>]+>/g," ")
      .replace(/\b90\/90-/g,"Neunzig-Neunzig-").replace(/\bTRX\b/g,"T R X")
      .replace(/(\d+)\s*×\s*(\d)/g,"$1 mal $2").replace(/(\d)\s*[–-]\s*(\d)/g,"$1 bis $2")
      .replace(/(\d)\s*kg\b/g,"$1 Kilo").replace(/(\d)\s*s\b/g,"$1 Sekunden").replace(/(\d)\s*min\b/g,"$1 Minuten")
      .replace(/·/g,",").replace(/\s+/g," ").trim();
  }
  function sage(text,opt){
    if(!an() || !text) return;
    opt = opt||{};
    try{
      if(!opt.anhaengen && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(klar(text));
      u.lang = "de-DE"; u.rate = +store.get("tempo","1")||1;
      const l = deutsche(), w = store.get("stimme",""), v = l.find(x=>x.voiceURI===w) || l[0];
      if(v) u.voice = v;
      halt = u; /* Verweis behalten, sonst bricht Chrome die Ansage ab */
      if(speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
    }catch(e){}
  }
  const still = () => { if(da) try{ speechSynthesis.cancel(); }catch(e){} };
  return {da,an,sage,still,deutsche,klar};
})();
