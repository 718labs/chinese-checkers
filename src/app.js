import {HOLES,SETUPS,COLORS,newGame,legalDestinations,applyMove,endTurn,undo,pegsHome,parse} from "./engine.js";
const $=id=>document.getElementById(id);
const SAVE="chinese-checkers-save",STATS="chinese-checkers-stats",PREF="chinese-checkers-pref";
let g=null,count=2,muted=false,audio=null;
try{const p=JSON.parse(localStorage.getItem(PREF)||"{}");muted=!!p.muted;
  if(p.theme)document.documentElement.dataset.theme=p.theme;}catch{}
function savePref(){try{localStorage.setItem(PREF,JSON.stringify({muted,theme:document.documentElement.dataset.theme||""}))}catch{}}
function beep(f=520,d=.07){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),gn=audio.createGain();o.frequency.value=f;o.type="sine";
  gn.gain.setValueAtTime(.12,audio.currentTime);gn.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
  o.connect(gn).connect(audio.destination);o.start();o.stop(audio.currentTime+d);}catch{}}
function pos(k){const [q,r]=parse(k);const s=29;return [s*(q+r/2),s*0.8660254*r];}
function stats(){try{return JSON.parse(localStorage.getItem(STATS)||"{}")}catch{return{}}}
function renderStats(){const s=stats();$("statsLine").textContent=s.games?`Games finished: ${s.games} · by player count: `+
  Object.entries(s.byCount||{}).map(([k,v])=>`${k}P ×${v}`).join(", "):"";}
function nameFields(){const corners=SETUPS[count];$("nameFields").innerHTML=corners.map((c,i)=>
  `<label class="name-row"><span class="dot" style="background:${COLORS[c].hex}"></span>
   <input data-i="${i}" maxlength="16" value="${COLORS[c].name} player" aria-label="Player ${i+1} name"></label>`).join("");
  $("extWrap").style.display=count===2?"flex":"none";}
$("countSeg").addEventListener("pointerup",e=>{const b=e.target.closest("button[data-n]");if(!b)return;
  count=+b.dataset.n;[...$("countSeg").children].forEach(x=>x.classList.toggle("on",x===b));nameFields();beep(440,.04);});
function persist(){try{if(g)localStorage.setItem(SAVE,JSON.stringify(g));}catch{}}
function start(resume=false){
  if(resume){try{g=JSON.parse(localStorage.getItem(SAVE));}catch{}}
  if(!g||!resume){const names=[...document.querySelectorAll("#nameFields input")].map(i=>i.value.trim());
    g=newGame(count,count===2&&$("extended").checked,names);}
  $("setup").hidden=true;$("game").hidden=false;render();persist();
}
$("startBtn").addEventListener("click",()=>{g=null;start(false);beep(660);});
$("resumeBtn").addEventListener("click",()=>start(true));
$("newBtn").addEventListener("click",()=>{$("game").hidden=true;$("setup").hidden=false;renderStats();
  $("resumeBtn").hidden=!localStorage.getItem(SAVE);});
$("undoBtn").addEventListener("click",()=>{if(g&&g.history.length){undo(g);render();persist();beep(330,.05);}});
$("endTurnBtn").addEventListener("click",()=>{if(g&&g.chain){endTurn(g);afterTurn();}});
$("rulesBtn").addEventListener("click",()=>$("rulesDlg").showModal());
$("soundBtn").addEventListener("click",()=>{muted=!muted;$("soundBtn").textContent=muted?"🔇":"🔊";savePref();});
$("themeBtn").addEventListener("click",()=>{const cur=document.documentElement.dataset.theme;
  document.documentElement.dataset.theme=cur==="light"?"felt":cur==="felt"?"":"light";savePref();});
$("rematchBtn").addEventListener("click",()=>{$("winDlg").close();
  const names=g.players.map(p=>p.name);g=newGame(g.playerCount,g.extended,names);render();persist();});
$("continueBtn").addEventListener("click",()=>$("winDlg").close());
if(muted)$("soundBtn").textContent="🔇";
function afterTurn(){render();persist();
  if(g.winner!==null&&!g._counted){g._counted=true;
    const s=stats();s.games=(s.games||0)+1;s.byCount=s.byCount||{};
    s.byCount[g.playerCount]=(s.byCount[g.playerCount]||0)+1;
    try{localStorage.setItem(STATS,JSON.stringify(s))}catch{}
    const w=g.players[g.winner];$("winTitle").textContent=`🏆 ${w.name} wins!`;
    $("winBody").textContent=g.places.length>=g.playerCount?"Final places: "+
      g.places.map((pi,i)=>`${i+1}. ${g.players[pi].name}`).join(" · "):
      "All pegs home. Keep playing for the remaining places, or rematch.";
    $("continueBtn").hidden=g.places.length>=g.playerCount;
    beep(880,.15);setTimeout(()=>beep(1174,.2),140);$("winDlg").showModal();persist();}
}
function onHole(k){
  if(!g||g.places.length>=g.playerCount)return;
  const pi=g.pegs[k];
  if(g.selected&&legalDestinations(g,g.selected).includes(k)){
    const wasChain=!!g.chain;applyMove(g,g.selected,k);beep(g.chain?740:560,.06);
    if(!g.chain)afterTurn();else{render();persist();}
    return;
  }
  if(pi===g.turn&&!g.chain){g.selected=g.selected===k?null:k;beep(480,.04);render();}
}
// Unified Pointer Events: mouse, trackpad, touch, pen all take this path.
$("board").addEventListener("pointerup",e=>{
  const t=e.target.closest("[data-hole]");if(t)onHole(t.dataset.hole);});
function render(){
  if(!g)return;
  const cur=g.players[g.turn];
  $("playersBar").innerHTML=g.players.map((p,i)=>
    `<span class="chip ${i===g.turn&&g.places.length<g.playerCount?"active":""}">
     <span class="dot" style="background:${p.color.hex}"></span>${p.name}
     <b>${pegsHome(g,i)}/${p.target.length}</b>${p.place?` · #${p.place}`:""}</span>`).join("");
  $("turnLine").innerHTML=g.places.length>=g.playerCount?
    `Game over — ${g.players[g.winner].name} wins 🏆`:
    `<span class="dot" style="background:${cur.color.hex}"></span> <b>${cur.name}</b> to move`+
    (g.chain?" — keep jumping or end turn":"");
  $("endTurnBtn").hidden=!g.chain;
  $("undoBtn").disabled=!g.history.length;
  const dests=g.selected?new Set(legalDestinations(g,g.selected)):new Set();
  const targetSet=new Set(cur.target);
  let svg="";
  for(const k of HOLES){const [x,y]=pos(k);const pi=g.pegs[k];
    svg+=`<circle data-hole="${k}" cx="${x}" cy="${y}" r="15" class="tap"/>`;
    svg+=`<circle cx="${x}" cy="${y}" r="9.5" class="hole ${targetSet.has(k)?"target":""} ${dests.has(k)?"dest":""}"/>`;
    if(dests.has(k))svg+=`<circle cx="${x}" cy="${y}" r="4" class="dest-dot"/>`;
    if(pi!==undefined){const c=g.players[pi].color;
      svg+=`<circle data-hole="${k}" cx="${x}" cy="${y}" r="11" class="peg ${g.selected===k?"sel":""} ${pi===g.turn&&!g.players[pi].finished?"mine":""}" fill="${c.hex}" stroke="${c.dark}"/>`;
      svg+=`<circle cx="${x-3.5}" cy="${y-3.5}" r="3.2" class="shine"/>`;}
  }
  $("board").innerHTML=svg;
}
nameFields();renderStats();
try{$("resumeBtn").hidden=!localStorage.getItem(SAVE);}catch{}
