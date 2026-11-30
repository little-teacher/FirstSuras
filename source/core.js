/* Language: the build makes index.html (English) and ar.html (Arabic, no meanings) from the same code */
const LANG = "en", AR = LANG === "ar";
const OTHER_PAGE = AR ? "index.html" : "ar.html";
// The page carries the word timings and audio index in a compact form; unpack them once
for(const r in TIMING) for(const k in TIMING[r]){ const f = TIMING[r][k]; if(typeof f[0] === "number"){ const o = []; for(let i=0;i<f.length;i+=2) o.push([i/2+1, f[i], f[i+1]]); TIMING[r][k] = o; } }
for(const r in AUDIO_IDX) for(const k in AUDIO_IDX[r]){ let off = 0; AUDIO_IDX[r][k] = AUDIO_IDX[r][k].map(len=>{ const p = [off, len]; off += len; return p; }); }
// Line icons (they take the text colour) and star rows
const svgI = (d, solid)=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="${solid ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO = {
  home:svgI('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
  gear:svgI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  play:svgI('<path d="M7 4l13 8-13 8z"/>', 1), pause:svgI('<path d="M8 5v14M16 5v14"/>'), stop:svgI('<rect x="6" y="6" width="12" height="12" rx="1.5"/>', 1),
  sound:svgI('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
  prev:svgI('<path d="M15 5l-7 7 7 7"/>'), next:svgI('<path d="M9 5l7 7-7 7"/>')
};
if(AR) [ICO.prev, ICO.next] = [ICO.next, ICO.prev];   // right-to-left: "next" points left
const sayIco = st => st === "playing" ? ICO.pause : st === "paused" ? ICO.play : ICO.sound;
const STAR_D = '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>';
const starsHTML = (n, big)=>`<span class="st3${big ? " big" : ""}" role="img" aria-label="${n} of 3 stars">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i < n ? "on" : ""}" aria-hidden="true">${STAR_D}</svg>`).join("")}</span>`;
/* Language: the build makes index.html (English) and ar.html (Arabic, no meanings) from the same code */
const arDigits = t => String(t).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
// Arabic counting words: 1 آية, 2 آيتان, 3–10 آيات, 11+ آية
function arCount(n, s){
  const one = s.pt ? "مقطع" : "آية", two = s.pt ? "مقطعان" : "آيتان", few = s.pt ? "مقاطع" : "آيات";
  return n === 1 ? one : n === 2 ? two : arDigits(n) + " " + (n <= 10 ? few : one);
}
const arDays = n => n === 0 ? "٠ أيام" : n === 1 ? "يوم واحد" : n === 2 ? "يومان" : arDigits(n) + (n >= 3 && n <= 10 ? " أيام" : " يومًا");
const countLbl = (s, n=s.v.length)=> AR ? arCount(n, s) : `${n} ${U(s)}s`;
const sName = s => AR ? (s.pt ? "آية الكرسي" : "سورة " + (ARV[s.n] || s.ar)) : s.tr;
const MODES_ALL = [
  {id:"review", label:"Review"},
  {id:"repeat", label:"Listen & Repeat"},
  {id:"hide", label:"Hide & Reveal"},
  {id:"memorize", label:"Memorize"},
  {id:"words", label:"Words"},
  {id:"games", label:"Games"},
  {id:"meaning", label:"Meaning"}
];
const MODES = AR ? MODES_ALL.filter(m=>m.id !== "meaning") : MODES_ALL;   // the Arabic page shows no meanings
// Each look has its own surah colours: Andalus uses the tile colours, Clean a single teal
const PALETTES = {andalus:["#0F5F66","#B4532A","#1F4E8C","#7A5A12","#1E7A5A","#7E2636"], clean:["#0F766E"]};
const colorOf = n => { const p = PALETTES[S.look] || PALETTES.andalus; return p[(((n-78) % p.length) + p.length) % p.length]; };
const RATES = [0.5, 0.75, 1, 1.25];

/* ---------- storage, settings, profiles ---------- */
const store = {
  get(k, d){ try{ const v = localStorage.getItem("qg_"+k); return v===null? d : JSON.parse(v);}catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem("qg_"+k, JSON.stringify(v)); }catch(e){} },
  del(k){ try{ localStorage.removeItem("qg_"+k); }catch(e){} }
};
const DEF = {reciter:"alafasy", fs:1, rate:1, theme:"light", mean:"kids", showTr:false, showMn:false, view:"cards", reps:1, loop:"all",
  repView:"cards", lr:{reps:3, turnPct:1, loopSec:false, method:"one"}, hiddenTabs:[], hiddenSurahs:[], order:"asc", lock:false, look:"andalus",
  games:{diff:"normal", count:10, sound:true}};
let S = store.get("settings", null);
if(!S){ // first run of this version: carry over the older separate settings
  S = {};
  ["reciter","fs","rate","showTr","showMn","view","reps","loop","repView"].forEach(k=>{ const v = store.get(k, undefined); if(v !== undefined) S[k] = v; });
}
S = Object.assign({}, DEF, S); S.lr = Object.assign({}, DEF.lr, S.lr || {}); S.games = Object.assign({}, DEF.games, S.games || {});
if(!RATES.includes(S.rate)) S.rate = 1;
const saveS = ()=>store.set("settings", S);
const UI = Object.assign({review:false, repeat:false, games:false}, store.get("opts", {}));   // which option panels are unfolded
if(S.look !== "clean") S.look = "andalus";
function applyTheme(){
  const de = document.documentElement;
  de.classList.toggle("dark", S.theme === "dark"); de.classList.toggle("look-clean", S.look === "clean"); de.classList.toggle("look-andalus", S.look !== "clean");
  de.style.setProperty("--fs", S.fs);
}
/* Andalus artwork, drawn in SVG: a band of star tiles, and an arcade of striped horseshoe arches */
function zelSVG(id){
  const T = "#0F5F66", C = "#1F4E8C", R = "#B4532A", O = "#D9A441", E = "#1E7A5A", I = "#F7EFE0";
  const st = (x, y, f)=>`<rect x="${x-11}" y="${y-11}" width="22" height="22" fill="${f}"/><rect x="${x-11}" y="${y-11}" width="22" height="22" fill="${f}" transform="rotate(45 ${x} ${y})"/>`;
  const di = (x, y, f)=>`<rect x="${x-5.5}" y="${y-5.5}" width="11" height="11" fill="${f}" transform="rotate(45 ${x} ${y})"/>`;
  return `<svg aria-hidden="true" width="100%" height="100%"><defs><pattern id="${id}" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="${I}"/>${st(28,28,C)}${st(0,0,E)}${st(56,0,E)}${st(0,56,E)}${st(56,56,E)}${di(28,0,O)}${di(28,56,O)}${di(0,28,R)}${di(56,28,R)}<circle cx="28" cy="28" r="4" fill="${I}"/></pattern>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#${id})"/><rect width="100%" height="100%" fill="url(#${id}g)"/></svg>`;
}
function arcadeSVG(){
  let o = `<svg class="arcade" viewBox="0 12 358 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A3C42"/><stop offset="1" stop-color="#17808A"/></linearGradient>
    <pattern id="stuc" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#EADCC0"/><path d="M7 1l6 6-6 6-6-6z" fill="none" stroke="#D2BF98"/></pattern></defs><rect width="358" height="104" fill="url(#stuc)"/>`;
  const r = 36, r2 = 52, cy = 50, a0 = Math.asin(24/r), hw = Math.sqrt(r*r - 576), n = 17, step = (Math.PI + 2*a0)/n, f = x=>x.toFixed(1);
  [62, 179, 296].forEach((cx, ai)=>{
    o += `<path d="M${f(cx-hw)} 104V74A${r} ${r} 0 1 1 ${f(cx+hw)} 74V104Z" fill="url(#sky)"/>`;
    for(let k=0;k<n;k++){
      const a = Math.PI - a0 + k*step, b = a + step;
      o += `<path d="M${f(cx+r*Math.cos(a))} ${f(cy+r*Math.sin(a))}L${f(cx+r2*Math.cos(a))} ${f(cy+r2*Math.sin(a))}L${f(cx+r2*Math.cos(b))} ${f(cy+r2*Math.sin(b))}L${f(cx+r*Math.cos(b))} ${f(cy+r*Math.sin(b))}Z" fill="${k%2 ? "#F7EFE0" : "#B4532A"}" stroke="#8C7A55" stroke-width=".6"/>`;
    }
    o += `<path d="M${f(cx-hw)} 74A${r} ${r} 0 1 1 ${f(cx+hw)} 74" fill="none" stroke="#062A2E" stroke-opacity=".55" stroke-width="3"/>`;
    [cx-hw-9, cx+hw].forEach(x=>{ o += `<rect x="${f(x)}" y="80" width="9" height="24" fill="#F7EFE0" stroke="#8C7A55" stroke-width=".6"/><rect x="${f(x-2)}" y="74" width="13" height="7" rx="1.5" fill="#D9A441" stroke="#8C7A55" stroke-width=".6"/>`; });
    o += `<g class="lant l${ai}" fill="#E9C46A"><rect x="${cx-6.5}" y="39.5" width="13" height="13"/><rect x="${cx-6.5}" y="39.5" width="13" height="13" transform="rotate(45 ${cx} 46)"/></g><circle cx="${cx}" cy="46" r="3" fill="#0A3C42"/>`;
  });
  return o + "</svg>";
}
// Andalus only: the verse swings in like a turning page
function pageTurn(el, back){
  if(S.look === "clean" || !el || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  if(AR) back = !back;   // an Arabic book turns the other way
  el.classList.remove("turnF", "turnB"); void el.offsetWidth; el.classList.add(back ? "turnB" : "turnF");
}
applyTheme();
if(AR){   // the Arabic page shows every number in Arabic-Indic digits
  const conv = n=>{ if(n.nodeType === 3){ if(/\d/.test(n.nodeValue)) n.nodeValue = arDigits(n.nodeValue); } else if(n.nodeType === 1 && !/^(SCRIPT|STYLE|INPUT|TEXTAREA)$/.test(n.nodeName)) n.childNodes.forEach(conv); };
  new MutationObserver(ms=>ms.forEach(m=>{ if(m.type === "characterData") conv(m.target); else m.addedNodes.forEach(conv); })).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
}

let profiles = store.get("profiles", null), curId = store.get("cur", null), P = null;
if(!profiles || !profiles.length){
  profiles = [{id:"p1", name: AR ? "نجومي" : "My stars", emoji:"🌟"}]; curId = "p1";
  store.set("profiles", profiles); store.set("cur", curId);
  store.set("p_p1", {progress: store.get("progress", {})});
}
// a function, so every child gets their own fresh objects (a shared default would leak one child's plan into the next)
const planDef = ()=>({cur:null, perDay:3, revPerDay:2, learned:{}, rev:{}, today:null, streak:0, last:null});
function loadP(){
  if(!profiles.find(p=>p.id===curId)){ curId = profiles[0].id; store.set("cur", curId); }
  P = Object.assign({progress:{}, lrRange:{}, best:{}}, store.get("p_"+curId, {}));
  P.plan = Object.assign(planDef(), P.plan || {});
}
const saveP = ()=>store.set("p_"+curId, P);
const curProfile = ()=>profiles.find(p=>p.id===curId);
loadP();

function markDone(n, mode){
  P.progress[n] = P.progress[n] || {};
  const first = !P.progress[n][mode];
  P.progress[n][mode] = true; saveP();
  return first;
}
function starCount(n){ const p = P.progress[n]||{}; return ["memorize","repeat","hide"].filter(m=>p[m]).length; }

/* ---------- helpers ---------- */
const $ = (s, r=document) => r.querySelector(s);
const pad = n => String(n).padStart(3,"0");
const arNum = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const key = (s, a) => pad(s)+pad(a);
const surah = n => DATA.find(x=>x.n===n);
// Two entries are special. Al-Fatihah has the Bismillah as its own first verse (nb: no extra Bismillah in front).
// Ayat al-Kursi is ONE verse (2:255) shown in short parts (pt), so the app says "part", not "verse", and shows the verse sign only once, at the end.
const hasBism = s => !s.nb;
const U = s => s.pt ? "part" : "verse", Uc = s => s.pt ? "Part" : "Verse";
const vMark = (s, i) => s.pt ? (i === s.v.length ? `﴿${arNum(s.an)}﴾` : "") : `﴿${arNum(i)}﴾`;
const mkHTML = (s, i) => s.pt ? `<span class="mk pk">${i}</span>${i === s.v.length ? ` <span class="aya">${vMark(s, i)}</span>` : ""}` : `<span class="mk">${vMark(s, i)}</span>`;
const numLbl = (s, i) => s.pt ? String(i) : arNum(i);
const Ups = s => AR ? (s.pt ? "المقاطع" : "الآيات") : Uc(s)+"s";
const vName = (s, i)=> AR ? (s.pt ? "المقطع " : "الآية ") + arDigits(i) : U(s)+" "+i;
const sLabel = s => AR ? (s.pt ? "آية الكرسي (البقرة ٢٥٥)" : `${arDigits(s.n)}. ${ARV[s.n] || s.ar}`) : s.pt ? `${s.tr} (${s.ref})` : `${s.n}. ${s.tr}`;
const ARV = {"1":"الفَاتِحَة","2":"آيَةُ الكُرْسِيّ","78":"النَّبَأ","79":"النَّازِعَات","80":"عَبَسَ","81":"التَّكْوِير","82":"الانْفِطَار","83":"المُطَفِّفِين","84":"الانْشِقَاق","85":"البُرُوج","86":"الطَّارِق","87":"الأَعْلَى","88":"الغَاشِيَة","89":"الفَجْر","90":"البَلَد","91":"الشَّمْس","92":"اللَّيْل","93":"الضُّحَى","94":"الشَّرْح","95":"التِّين","96":"العَلَق","97":"القَدْر","98":"البَيِّنَة","99":"الزَّلْزَلَة","100":"العَادِيَات","101":"القَارِعَة","102":"التَّكَاثُر","103":"العَصْر","104":"الهُمَزَة","105":"الفِيل","106":"قُرَيْش","107":"المَاعُون","108":"الكَوْثَر","109":"الكَافِرُون","110":"النَّصْر","111":"المَسَد","112":"الإِخْلَاص","113":"الفَلَق","114":"النَّاس"};   // surah names with their vowel marks, for the home page
// Al-Fatihah always comes first and Ayat al-Kursi last; the order setting turns the rest (78 to 114) around
const ordered = (list, desc) => { const rest = list.filter(s=>s.n >= 78); return list.filter(s=>s.n === 1).concat(desc ? rest.reverse() : rest, list.filter(s=>s.pt)); };
const BISM_KEY = "001001";
const BISM_TEXT = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ";
const BISM_V = [BISM_TEXT, "In the name of Allah, the Most Kind, the Most Merciful.", "Bismillahi alrrahmani alrraheemi",
  "In the name of God, the Most Gracious, the Most Merciful.", "in the name of;Allah;the Most Kind;the Most Merciful"];
const mean = v => S.mean === "classic" ? v[3] : v[1];
/* Two English meanings: easy wording written by AI, or the published translation by Maulana Wahiduddin Khan
   (Goodword Books, which states that it is copyright free). The switch names which is which. */
const MEAN_NOTE = {kids:"Easy wording written by AI to help children understand. It is not an official translation, so please check it with a teacher.",
  classic:"Published translation by Maulana Wahiduddin Khan (Goodword Books)."};
const meanFoot = ()=> S.mean === "classic" ? "Wahiduddin Khan" : "simplified by AI";
const meanInner = v => esc(mean(v));
const meanAttr = i => `data-mv="${i}"`;   // marks an element that shows the meaning of verse i, so a switch can refresh it
const meanSegHTML = id =>`<div class="seg" ${id ? `id="${id}" ` : ""}data-meanseg><button data-v="kids"><b>Simplified</b><small>written by AI</small></button><button data-v="classic"><b>Published</b><small>Wahiduddin Khan</small></button></div>`;
function fillMean(el, s, i){ el.dataset.mv = i; el.textContent = mean(vOf(s, i)); }
function refreshMeans(){
  const s = state.surah && surah(state.surah);
  if(s) document.querySelectorAll("[data-mv]").forEach(el=>{ el.textContent = mean(vOf(s, +el.dataset.mv)); });
  document.querySelectorAll("[data-meanseg] button").forEach(b=>b.classList.toggle("on", b.dataset.v === S.mean));
  document.querySelectorAll("[data-meannote]").forEach(el=>{ el.textContent = MEAN_NOTE[S.mean]; });
  document.querySelectorAll("[data-meanfoot]").forEach(el=>{ el.textContent = meanFoot(); });
}
function setMeanSrc(v){ if(v !== S.mean){ S.mean = v; saveS(); refreshMeans(); } }
document.addEventListener("click", e=>{
  const t = e.target; if(!t || !t.closest) return;
  const b = t.closest("[data-meanseg] button");
  if(b){ e.stopPropagation(); setMeanSrc(b.dataset.v); }
}, true);
// The options of a mode fold into one line, so the Quran text is the first thing on the screen
const foldHTML = rows =>`<div class="opts fold"><button class="ohead" id="ohead" aria-controls="obody"><span>Options</span><span class="osum" id="osum"></span><span class="ochev">▾</span></button>
  <div class="obody" id="obody">${rows}</div></div>`;
function foldOpts(id, summary){
  const head = $("#ohead"), body = $("#obody");
  const draw = ()=>{ if(!head.isConnected) return; body.hidden = !UI[id]; head.classList.toggle("open", !!UI[id]); head.setAttribute("aria-expanded", !!UI[id]); $("#osum").textContent = UI[id] ? "" : summary(); };
  head.onclick = ()=>{ UI[id] = !UI[id]; store.set("opts", UI); draw(); };
  draw(); return draw;
}
const vOf = (s, i) => i === 0 ? BISM_V : s.v[i-1];
const wordsHTML = v => v[0].split(/\s+/).map((w,j)=>`<span class="wd" data-w="${j+1}">${w}</span>`).join(" ");
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
function esc(s){ return String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
const topH = ()=>{ const t = $(".top"); return t ? t.getBoundingClientRect().bottom : 0; };   // height of the sticky header
const segOn = (id, val)=>{ const el = $("#"+id); if(el) el.querySelectorAll("button").forEach(b=>b.classList.toggle("on", b.dataset.v===String(val))); };
const visibleSurahs = ()=>ordered(DATA.filter(s=>!S.hiddenSurahs.includes(s.n)), S.order === "desc");
const visibleModes = ()=>MODES.filter(m=>m.id==="review" || !S.hiddenTabs.includes(m.id));

function toast(msg, party){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(()=>t.classList.remove("show"), 2800);
  if(party){
    const em = ["⭐","🌟","🎉","✨","💚","🌸"];
    for(let i=0;i<22;i++){
      const c = document.createElement("div"); c.className="confetti";
      c.textContent = em[i%em.length]; c.style.left = Math.random()*100+"vw";
      c.style.animationDelay = (Math.random()*0.6)+"s";
      document.body.appendChild(c); setTimeout(()=>c.remove(), 3000);
    }
  }
}
function openSheet(html, onClose){
  const bg = document.createElement("div"); bg.className = "sheet-bg";
  bg.innerHTML = `<div class="sheet" role="dialog">${html}</div>`;
  document.body.appendChild(bg);
  bg.close = ()=>{ if(!bg.isConnected) return; bg.remove(); if(onClose) onClose(); };
  bg.addEventListener("click", e=>{ if(e.target === bg) bg.close(); });
  return bg;
}
// Esc closes the sheet on top (settings, a meaning, the plan…)
document.addEventListener("keydown", e=>{ if(e.key === "Escape"){ const all = document.querySelectorAll(".sheet-bg"); if(all.length) all[all.length-1].close(); } });
function showTrans(s, i){
  const v = vOf(s, i);
  const bg = openSheet(`<div class="count">${i===0 ? "Bismillah" : Uc(s)+" "+i}</div>
    <div class="ar" style="font-size:calc(26px*var(--fs));text-align:center;margin:6px 0">${v[0]}</div>
    <div class="trbox" ${meanAttr(i)}>${meanInner(v)}</div>
    <button class="btn big" id="trclose" style="width:100%;margin-top:14px">Close</button>`);
  $("#trclose", bg).onclick = bg.close;
}

/* ---------- audio engine ---------- */
const RECITERS = {
  alafasy:{name:"Mishary Alafasy", ar:"مشاري العفاسي"},
  husary:{name:"Mahmoud Al-Husary", ar:"محمود خليل الحصري"},
  husary_m:{name:"Al-Husary (Teaching, slow)", ar:"الحصري (المعلّم)"},
  minshawi:{name:"Al-Minshawi", ar:"محمد صديق المنشاوي"}
};
if(!RECITERS[S.reciter]) S.reciter = "alafasy";
const audio = new Audio();
audio.preload = "auto";
const cache = {}, bundles = {};
let runId = 0, pendingReject = null, pendingTimer = null, paused = false, rafId = 0, onStopHooks = [], curPlayEl = null;

function getBundle(sn){
  const bk = S.reciter+"/"+sn;
  if(!bundles[bk]) bundles[bk] = fetch(AUDIO_DIR+bk+".mp3").then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).catch(e=>{ delete bundles[bk]; throw e; });
  return bundles[bk];
}
async function getSrc(k){
  const ck = S.reciter+"/"+k;
  if(!cache[ck]){
    cache[ck] = (async ()=>{
      if(k === BISM_KEY){
        const r = await fetch(AUDIO_DIR+ck+".mp3"); if(!r.ok) throw 0; return URL.createObjectURL(await r.blob());
      }
      const sn = k.slice(0,3), vi = +k.slice(3)-1;
      const [off, len] = AUDIO_IDX[S.reciter][sn][vi];
      const buf = await getBundle(sn);
      return URL.createObjectURL(new Blob([buf.slice(off, off+len)], {type:"audio/mpeg"}));
    })().catch(e=>{ delete cache[ck]; throw e; });
  }
  return cache[ck];
}
function applyRate(){
  audio.playbackRate = S.rate;
  try{ audio.preservesPitch = true; audio.webkitPreservesPitch = true; }catch(e){}
}
function stopAudio(){
  runId++; paused = false;
  cancelAnimationFrame(rafId);
  audio.onended = null; audio.onerror = null; audio.onloadedmetadata = null;
  try{ audio.pause(); }catch(e){}
  if(pendingTimer){ clearInterval(pendingTimer); pendingTimer = null; }
  if(pendingReject){ const r = pendingReject; pendingReject = null; r("stopped"); }
  document.querySelectorAll(".playing").forEach(e=>e.classList.remove("playing"));
  document.querySelectorAll(".wd.on,.wt.on").forEach(e=>e.classList.remove("on"));
  document.querySelectorAll(".paused").forEach(e=>e.classList.remove("paused"));
  const lc = $("#loadchip"); if(lc) lc.hidden = true;
  curPlayEl = null;
  onStopHooks.forEach(f=>f());
}
function pauseAudio(){ paused = true; try{ audio.pause(); }catch(e){} }
function resumeAudio(){ if(paused){ paused = false; if(audio.src && !audio.ended) audio.play().catch(()=>{}); } }
// A recording could not be loaded or played: reset the controls and say so, instead of looking stuck
function audioFailed(msg){
  setTimeout(()=>{ stopAudio(); toast(msg || "Couldn't play the recitation. Check your internet and try again."); }, 0);
}
async function loadSrc(k, id){
  const chip = $("#loadchip"), lt = setTimeout(()=>{ if(id === runId) chip.hidden = false; }, 350);
  try{ return await getSrc(k); }
  finally{ clearTimeout(lt); chip.hidden = true; }
}
function playKey(k, onWord){
  const id = runId;
  return new Promise(async (res, rej)=>{
    pendingReject = rej;
    let s;
    try{ s = await loadSrc(k, id); }catch(e){ if(id === runId){ pendingReject = null; audioFailed(); rej("stopped"); } return; }
    if(id !== runId) return;
    audio.src = s; applyRate();
    const segs = onWord && TIMING[S.reciter] && TIMING[S.reciter][k];
    let last = -1;
    const tick = ()=>{
      if(id !== runId) return;
      const t = audio.currentTime*1000;
      let w = 0;
      for(const sg of segs){ if(t < sg[1]-40) break; if(t < sg[2]+80){ w = sg[0]; } }
      if(w && w !== last){ last = w; onWord(w); }
      rafId = requestAnimationFrame(tick);
    };
    audio.onended = ()=>{ cancelAnimationFrame(rafId); if(onWord) onWord(0); pendingReject = null; res(); };
    audio.onerror = ()=>{ cancelAnimationFrame(rafId); pendingReject = null; audioFailed(); rej("stopped"); };
    try{
      if(!paused){ await audio.play(); applyRate(); }
    }catch(e){
      if(id !== runId) return;
      if(!(e && e.name === "AbortError")){   // AbortError = paused or replaced while starting; not a failure
        pendingReject = null;
        audioFailed(e && e.name === "NotAllowedError" ? "Tap once more to start the sound." : undefined);
        rej("stopped"); return;
      }
    }
    if(segs && segs.length) tick();
  });
}
// Play one word of a verse, cut out of the verse recording with the word timings
function playWord(k, w){
  const sg = ((TIMING[S.reciter] && TIMING[S.reciter][k]) || []).filter(x=>x[0]===w);
  if(!sg.length) return playKey(k);          // no timing for this word: play the whole verse
  const id = runId;
  const a = Math.max(0, sg[0][1]-70)/1000, b = (sg[sg.length-1][2]+130)/1000;
  return new Promise(async (res, rej)=>{
    pendingReject = rej;
    let s;
    try{ s = await loadSrc(k, id); }catch(e){ if(id === runId){ pendingReject = null; audioFailed(); rej("stopped"); } return; }
    if(id !== runId) return;
    const done = ()=>{ cancelAnimationFrame(rafId); audio.onended = null; pendingReject = null; res(); };
    let started = false;
    const start = async ()=>{
      if(id !== runId || started) return; started = true;
      try{ audio.currentTime = a; }catch(e){}
      audio.onended = done;
      try{ await audio.play(); applyRate(); }catch(e){ if(id === runId && !(e && e.name === "AbortError")){ pendingReject = null; audioFailed(); rej("stopped"); } return; }
      if(id !== runId) return;
      if(Math.abs(audio.currentTime - a) > 0.3){ try{ audio.currentTime = a; }catch(e){} }   // some browsers ignore a seek made before playback starts
      const tick = ()=>{ if(id !== runId) return; if(audio.currentTime >= b){ audio.pause(); done(); return; } rafId = requestAnimationFrame(tick); };
      tick();
    };
    audio.onerror = ()=>{ pendingReject = null; audioFailed(); rej("stopped"); };
    audio.onloadedmetadata = ()=>{ audio.onloadedmetadata = null; start(); };
    audio.src = s; applyRate();
    setTimeout(start, 600);   // some phones only load the sound once play is called
  });
}
// Tap a verse/button once to play, again to pause, again to continue
async function tapPlay(el, k, onWord, onState){
  if(curPlayEl === el && !paused){ pauseAudio(); el.classList.add("paused"); onState && onState("paused"); return; }
  if(curPlayEl === el && paused){ resumeAudio(); el.classList.remove("paused"); onState && onState("playing"); return; }
  stopAudio(); curPlayEl = el; el.classList.add("playing"); onState && onState("playing");
  const myStop = runId;
  try{ await playKey(k, onWord); }catch(e){}
  if(runId === myStop){ curPlayEl = null; }
  else if(curPlayEl === el) return;   // same element was restarted
  el.classList.remove("playing","paused"); onState && onState("idle");
}
function wait(ms, onTick){
  return new Promise((res, rej)=>{
    pendingReject = rej;
    let elapsed = 0, last = Date.now();
    pendingTimer = setInterval(()=>{
      const now = Date.now(); if(!paused) elapsed += now-last; last = now;
      const p = Math.min(1, elapsed/ms);
      if(onTick) onTick(p);
      if(p >= 1){ clearInterval(pendingTimer); pendingTimer = null; pendingReject = null; res(); }
    }, 50);
  });
}
// iOS/Safari: unlock the audio element on the first touch so later (async) plays are allowed
let audioUnlocked = false;
document.addEventListener("pointerdown", ()=>{
  if(audioUnlocked) return; audioUnlocked = true;
  if(audio.src) return;
  audio.src = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAykAWlpaWlpaWlpaWlpaWlpaWnt7e3t7e3t7e3t7e3t7e3t7nJycnJycnJycnJycnJycnL29vb29vb29vb29vb29vb293t7e3t7e3t7e3t7e3t7e3t7/////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCowAAAAAAAAMpso+sIAAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=";
  audio.play().catch(()=>{});
}, {capture:true});
const recent = [];   // the surahs whose audio is kept in memory (latest last)
function preload(s){
  const bk = S.reciter+"/"+pad(s.n), ps = [];
  const at = recent.indexOf(bk); if(at >= 0) recent.splice(at, 1); recent.push(bk);
  while(recent.length > 4){   // long sessions: let go of the audio of surahs opened a while ago
    const old = recent.shift();
    Object.keys(cache).filter(ck=>ck.startsWith(old) && !ck.endsWith("/"+BISM_KEY)).forEach(ck=>{ cache[ck].then(u=>URL.revokeObjectURL(u)).catch(()=>{}); delete cache[ck]; });
    delete bundles[old];
  }
  for(let i=1;i<=s.v.length;i++) ps.push(getSrc(key(s.n,i)));
  getSrc(BISM_KEY).catch(()=>{});
  Promise.all(ps).then(()=>{ delete bundles[bk]; }).catch(()=>{});   // the verses are copied out, so the whole-surah buffer can be freed
}

/* ---------- daily plan ---------- */
const dstr = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const todayStr = ()=>dstr(new Date());
const addDays = (s, k)=>{ const [y,m,d] = s.split("-").map(Number); return dstr(new Date(y, m-1, d+k)); };
const REV_GAPS = [1, 2, 4, 7, 14, 30];
function planToday(){
  const pl = P.plan, t = todayStr();
  if(!pl.today || pl.today.date !== t){
    const td = {date:t, newS:null, newFrom:0, newTo:0, newDone:false, revs:[], revDone:{}};
    if(pl.cur){
      const s = surah(pl.cur), L = pl.learned[pl.cur] || 0;
      if(s && L < s.v.length){ td.newS = pl.cur; td.newFrom = L+1; td.newTo = Math.min(s.v.length, L+pl.perDay); }
    }
    td.revs = Object.keys(pl.rev).map(Number).filter(n=>surah(n) && pl.rev[n].due <= t && n !== td.newS)
      .sort((a,b)=>pl.rev[a].due < pl.rev[b].due ? -1 : pl.rev[a].due > pl.rev[b].due ? 1 : b-a).slice(0, pl.revPerDay);
    pl.today = td; saveP();
  }
  return pl.today;
}
const planActive = ()=>!!(P.plan.cur || Object.keys(P.plan.rev).length);
const streakNow = ()=>{ const pl = P.plan, t = todayStr(); return (pl.last === t || pl.last === addDays(t,-1)) ? pl.streak : 0; };
function bumpStreak(){
  const pl = P.plan, t = todayStr();
  if(pl.last === t) return;
  pl.streak = pl.last === addDays(t,-1) ? pl.streak+1 : 1; pl.last = t;
}
function planNewDone(){
  const pl = P.plan, td = planToday();
  if(!td.newS || td.newDone) return false;
  td.newDone = true; pl.learned[td.newS] = Math.max(pl.learned[td.newS]||0, td.newTo);
  const s = surah(td.newS);
  if(pl.learned[td.newS] >= s.v.length){ pl.rev[td.newS] = {lvl:0, due:addDays(td.date,1)}; if(pl.cur === td.newS) pl.cur = null; }
  bumpStreak(); saveP(); return true;
}
function planRevDone(n){
  const pl = P.plan, td = planToday();
  if(!td.revs.includes(n) || td.revDone[n]) return false;
  td.revDone[n] = true;
  const r = pl.rev[n] || {lvl:0}; r.due = addDays(td.date, REV_GAPS[Math.min(r.lvl, REV_GAPS.length-1)]); r.lvl = Math.min(r.lvl+1, REV_GAPS.length-1); pl.rev[n] = r;
  bumpStreak(); saveP(); return true;
}
// Called by the modes when a child finishes something, so the plan ticks itself
function planNote(n, from, to, len, learning){
  if(!planActive()) return;
  const td = planToday(); let hit = false;
  if(learning && td.newS === n && !td.newDone && Math.max(from,1) <= td.newFrom && to >= td.newTo) hit = planNewDone() || hit;
  if(td.revs.includes(n) && from <= 1 && to >= len) hit = planRevDone(n) || hit;
  if(hit) setTimeout(()=>toast("✅ Ticked off in today's plan!"), 3000);
}
function planCardHTML(){
  if(!planActive()) return `<div class="plan promo"><div class="ptxt"><b>Daily plan</b><span>A few new verses and a little review every day.</span></div>
      <button class="btn small" id="planSetup" style="background:var(--accent)">Set up</button></div>`;
  const td = planToday(), st = streakNow(), pl = P.plan;
  let rows = "";
  if(td.newS){ const s = surah(td.newS);
    rows += `<div class="prow ${td.newDone?"done":""}"><div class="pt">${AR ? `🆕 جديد: ${sName(s)}، ${td.newFrom===td.newTo ? vName(s, td.newFrom) : (s.pt ? "المقاطع " : "الآيات ")+td.newFrom+"–"+td.newTo}` : `🆕 New: ${s.tr}, ${td.newFrom===td.newTo ? U(s)+" "+td.newFrom : U(s)+"s "+td.newFrom+"–"+td.newTo}`}</div>
      <button class="btn small" data-go="new" style="background:var(--accent)">Start</button><button class="tick ${td.newDone?"on":""}" data-tick="new" aria-label="Mark as done">✓</button></div>`; }
  td.revs.forEach(n=>{ const s = surah(n), d = td.revDone[n];
    rows += `<div class="prow ${d?"done":""}"><div class="pt">${AR ? "مراجعة: "+sName(s) : "Review: "+s.tr}</div>
      <button class="btn small" data-go="rev" data-n="${n}" style="background:var(--accent)">Start</button><button class="tick ${d?"on":""}" data-tick="rev" data-n="${n}" aria-label="Mark as done">✓</button></div>`; });
  const allDone = (!td.newS || td.newDone) && td.revs.every(n=>td.revDone[n]);
  if(!rows) rows = `<div class="prow"><div class="pt">Nothing is due today. 🌿</div></div>`;
  else if(allDone) rows += `<div class="prow"><div class="pt">All done for today, masha'Allah! 🎉</div></div>`;
  if(!pl.cur) rows += `<div class="prow"><div class="pt">Ready for a new surah?</div><button class="btn small" id="planSetup2" style="background:var(--accent)">Pick one</button></div>`;
  return `<div class="plan"><h3><span>Today's plan</span><span class="streak">🔥 ${AR ? arDays(st) : `${st} day${st===1?"":"s"}`}</span></h3>${rows}
    <button class="linkbtn" id="planSetup">Change plan</button></div>`;
}
function wirePlanCard(root){
  root.querySelectorAll("#planSetup,#planSetup2").forEach(b=>b.onclick = ()=>gate(openPlanSetup));
  root.querySelectorAll("[data-go]").forEach(b=>b.onclick = ()=>{
    const td = planToday();
    if(b.dataset.go === "new"){
      P.lrRange[td.newS] = [td.newFrom, td.newTo]; saveP(); S.lr.method = "build"; saveS();
      go(td.newS, "repeat");
    } else go(+b.dataset.n, S.hiddenTabs.includes("hide") ? "review" : "hide");
  });
  root.querySelectorAll("[data-tick]").forEach(b=>b.onclick = ()=>{
    const ok = b.dataset.tick === "new" ? planNewDone() : planRevDone(+b.dataset.n);
    if(ok){ toast("Well done! ✅", true); render(); }
  });
}
function openPlanSetup(){
  const pl = P.plan, list = ordered(DATA, true);
  let cur = pl.cur, startAt = cur ? (pl.learned[cur]||0)+1 : 1, perDay = pl.perDay, revPerDay = pl.revPerDay;
  const known = new Set(Object.keys(pl.rev).map(Number));
  const bg = openSheet(`<h3>Daily plan</h3>
    <div class="slbl">Surah I am learning now</div>
    <select id="pcur"><option value="">None right now</option>${list.map(s=>`<option value="${s.n}" ${s.n===cur?"selected":""}>${sLabel(s)}</option>`).join("")}</select>
    <div id="pstartw"><div class="slbl" id="pstartl">Start from verse</div><select id="pstart"></select></div>
    <div class="slbl">New verses each day</div>
    <div class="seg" id="pper">${[1,2,3,5].map(x=>`<button data-v="${x}">${x}</button>`).join("")}</div>
    <div class="slbl">Surahs I already know (they come back for review)</div>
    <div class="slist">${list.map(s=>`<label class="chk"><input type="checkbox" data-k="${s.n}" ${known.has(s.n)?"checked":""}> ${sLabel(s)}</label>`).join("")}</div>
    <div class="slbl">Reviews each day</div>
    <div class="seg" id="prev">${[1,2,3].map(x=>`<button data-v="${x}">${x}</button>`).join("")}</div>
    <button class="btn big" id="pdone" style="width:100%;margin-top:16px;background:var(--accent)">Save plan</button>
    <button class="linkbtn" id="poff" style="display:block;margin:6px auto 0">Turn the plan off</button>`);
  const q = s=>$(s, bg);
  const fillStart = ()=>{
    q("#pstartw").hidden = !cur; if(!cur) return;
    const n = surah(cur).v.length; startAt = Math.min(startAt, n); q("#pstartl").textContent = AR ? (surah(cur).pt ? "ابدأ من المقطع" : "ابدأ من الآية") : "Start from "+U(surah(cur));
    q("#pstart").innerHTML = Array.from({length:n}, (_,i)=>`<option value="${i+1}" ${i+1===startAt?"selected":""}>${i+1}</option>`).join("");
  };
  const seg = (id, v)=>q("#"+id).querySelectorAll("button").forEach(b=>b.classList.toggle("on", b.dataset.v===String(v)));
  fillStart(); seg("pper", perDay); seg("prev", revPerDay);
  q("#pcur").onchange = e=>{ cur = +e.target.value || null; startAt = cur ? (pl.learned[cur]||0)+1 : 1; fillStart(); };
  q("#pstart").onchange = e=>{ startAt = +e.target.value; };
  q("#pper").onclick = e=>{ const b = e.target.closest("button"); if(b){ perDay = +b.dataset.v; seg("pper", perDay); } };
  q("#prev").onclick = e=>{ const b = e.target.closest("button"); if(b){ revPerDay = +b.dataset.v; seg("prev", revPerDay); } };
  q("#pdone").onclick = ()=>{
    const t = todayStr(); let k = 0;
    bg.querySelectorAll("[data-k]").forEach(c=>{
      const n = +c.dataset.k;
      if(c.checked && n !== cur){ if(!pl.rev[n]){ pl.rev[n] = {lvl:2, due:addDays(t, Math.floor(k/revPerDay))}; k++; } }
      else delete pl.rev[n];
    });
    pl.cur = cur; pl.perDay = perDay; pl.revPerDay = revPerDay;
    if(cur) pl.learned[cur] = startAt-1;
    const old = pl.today; pl.today = null;
    const td = planToday();
    if(old && old.date === td.date){   // saved again on the same day: keep what was already ticked, don't hand out a second batch
      if(old.newDone && old.newS === cur && (pl.learned[cur]||0) >= old.newTo){ td.newS = old.newS; td.newFrom = old.newFrom; td.newTo = old.newTo; td.newDone = true; }
      const done = old.revs.filter(n=>old.revDone[n] && pl.rev[n]);
      td.revs = done.concat(td.revs.filter(n=>!done.includes(n))).slice(0, Math.max(pl.revPerDay, done.length));
      done.forEach(n=>{ td.revDone[n] = true; });
    }
    saveP(); bg.close(); render();
  };
  q("#poff").onclick = ()=>{ P.plan = Object.assign(planDef(), {streak:pl.streak, last:pl.last}); saveP(); bg.close(); render(); };
}

/* ---------- parent lock, settings, profiles ---------- */
function gate(fn){
  if(!S.lock) return fn();
  const a = 3+Math.floor(Math.random()*7), b = 3+Math.floor(Math.random()*7);
  const bg = openSheet(`<h3>Grown-ups only</h3><p class="hint">Ask a grown-up to answer: what is <b>${a} × ${b}</b>?</p>
    <input type="text" inputmode="numeric" id="gans" autocomplete="off" aria-label="Answer">
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" id="gno" style="flex:1">Cancel</button><button class="btn" id="gok" style="flex:1;background:var(--accent)">OK</button></div>`);
  const tryIt = ()=>{ if(+$("#gans", bg).value.replace(/[٠-٩]/g, d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim() === a*b){ bg.close(); fn(); } else { $("#gans", bg).value = ""; toast("Not quite. Try again."); } };
  $("#gok", bg).onclick = tryIt; $("#gno", bg).onclick = bg.close;
  $("#gans", bg).onkeydown = e=>{ if(e.key === "Enter") tryIt(); };
}
function rateLabel(){ return "Speed " + S.rate + "×"; }
function openSettings(s){
  const ck = (id, on, label)=>`<label class="chk"><input type="checkbox" id="${id}" ${on?"checked":""}> ${label}</label>`;
  const bg = openSheet(`<h3>Settings</h3>
    <div class="slbl">Reciter</div>
    <div class="rlist">${Object.entries(RECITERS).map(([id,r])=>`<button class="ropt ${id===S.reciter?"on":""}" data-r="${id}"><span>${r.name}</span><span class="ar rar">${r.ar}</span></button>`).join("")}</div>
    <div class="slbl">Recitation speed</div>
    <div class="seg" id="srate">${RATES.map(r=>`<button data-v="${r}">${r}×</button>`).join("")}</div>
    <div class="slbl">Arabic text size</div>
    <div class="fsrow"><button class="fsb" id="fsm" aria-label="Smaller text">A−</button><div class="ar fsprev">${BISM_TEXT}</div><button class="fsb" id="fsp" aria-label="Bigger text">A+</button></div>
    <div class="slbl">Design</div>
    <div class="seg" id="slook"><button data-v="andalus">Andalus</button><button data-v="clean">Clean</button></div>
    <div class="seg" id="stheme" style="margin-top:8px"><button data-v="light">Light</button><button data-v="dark">Dark</button></div>
    ${AR ? "" : `<div class="slbl">English meaning</div>
    ${meanSegHTML("smean")}
    <p class="hint" data-meannote style="margin:8px 0 0"></p>`}
    ${AR ? "" : `<div class="slbl">Show under each verse in Review</div>
    ${ck("cTr", S.showTr, "Transliteration")}${ck("cMn", S.showMn, "Meaning (English)")}`}
    <div class="slbl">Language</div>
    <a class="btn ghost small langlink" href="${OTHER_PAGE}">${AR ? "English" : "العربية"}</a>
    <div class="slbl">Tabs to show</div>
    ${MODES.filter(m=>m.id!=="review").map(m=>`<label class="chk"><input type="checkbox" data-tab="${m.id}" ${S.hiddenTabs.includes(m.id)?"":"checked"}> ${m.label}</label>`).join("")}
    <div class="slbl">Surahs</div>
    <button class="btn ghost small" id="spick"></button>
    <div class="seg" id="sorder" style="margin-top:8px"><button data-v="asc">78 → 114</button><button data-v="desc">114 → 78</button></div>
    <div class="slbl">Grown-ups</div>
    ${ck("cLock", S.lock, "Ask a sum before opening Settings, profiles and the plan")}
    <button class="btn big" id="sdone" style="width:100%;margin-top:14px;background:var(--accent)">Done</button>`, ()=>{ stopAudio(); onStopHooks = []; render(); });
  const q = x=>$(x, bg);
  const seg = (id, v)=>q("#"+id).querySelectorAll("button").forEach(b=>b.classList.toggle("on", b.dataset.v===String(v)));
  const pickLabel = ()=>{ q("#spick").textContent = AR ? `اختر السور (${DATA.length-S.hiddenSurahs.length} من ${DATA.length} ظاهرة)` : `Choose surahs (${DATA.length-S.hiddenSurahs.length} of ${DATA.length} shown)`; };
  seg("srate", S.rate); seg("stheme", S.theme); seg("slook", S.look); seg("sorder", S.order); pickLabel(); refreshMeans();
  const setFs = d=>{ S.fs = Math.round(Math.min(1.6, Math.max(0.8, S.fs+d))*10)/10; saveS(); applyTheme(); };
  q("#fsm").onclick = ()=>setFs(-0.1); q("#fsp").onclick = ()=>setFs(0.1);
  q(".rlist").onclick = e=>{
    const b = e.target.closest(".ropt"); if(!b) return;
    stopAudio(); S.reciter = b.dataset.r; saveS();
    bg.querySelectorAll(".ropt").forEach(x=>x.classList.toggle("on", x===b));
    if(s) preload(s);
    getSrc(key(s ? s.n : 112, 1)).catch(()=>null).then(src=>{ if(!src) return; audio.src = src; applyRate(); audio.play().catch(()=>{}); });
  };
  const segSet = (id, k, after)=>{ q("#"+id).onclick = e=>{ const b = e.target.closest("button"); if(!b) return; S[k] = k==="rate" ? +b.dataset.v : b.dataset.v; saveS(); seg(id, S[k]); if(after) after(); }; };
  segSet("srate", "rate", applyRate); segSet("stheme", "theme", applyTheme); segSet("slook", "look", applyTheme); segSet("sorder", "order");
  if(q("#cTr")){ q("#cTr").onchange = e=>{ S.showTr = e.target.checked; saveS(); }; q("#cMn").onchange = e=>{ S.showMn = e.target.checked; saveS(); }; }
  q("#cLock").onchange = e=>{ S.lock = e.target.checked; saveS(); };
  bg.querySelectorAll("[data-tab]").forEach(c=>c.onchange = ()=>{
    S.hiddenTabs = [...bg.querySelectorAll("[data-tab]")].filter(x=>!x.checked).map(x=>x.dataset.tab); saveS(); });
  q("#spick").onclick = ()=>openSurahPicker(pickLabel);
  q("#sdone").onclick = bg.close;
}
function openSurahPicker(after){
  const bg = openSheet(`<h3>Choose surahs</h3>
    <div style="display:flex;gap:8px;margin-bottom:8px"><button class="btn ghost small" id="pall">Show all</button><button class="btn ghost small" id="pnone">Hide all</button></div>
    <div class="slist">${ordered(DATA, false).map(s=>`<label class="chk"><input type="checkbox" data-n="${s.n}" ${S.hiddenSurahs.includes(s.n)?"":"checked"}> ${sLabel(s)}</label>`).join("")}</div>
    <button class="btn big" id="pk" style="width:100%;margin-top:14px;background:var(--accent)">Done</button>`, ()=>{
      S.hiddenSurahs = [...bg.querySelectorAll("[data-n]")].filter(x=>!x.checked).map(x=>+x.dataset.n);
      if(S.hiddenSurahs.length === DATA.length) S.hiddenSurahs = [];   // never hide everything
      saveS(); if(after) after(); });
  const all = v=>bg.querySelectorAll("[data-n]").forEach(x=>x.checked = v);
  $("#pall", bg).onclick = ()=>all(true); $("#pnone", bg).onclick = ()=>all(false); $("#pk", bg).onclick = bg.close;
}
const EMOJIS = ["🌟","🦁","🐱","🦋","🚀","🌈","⚽","🌸","🐬","🦉"];
function openProfiles(){
  let emo = EMOJIS[profiles.length % EMOJIS.length], armed = false;
  const bg = openSheet(`<h3>👧🧒 Who is learning?</h3>
    <div class="rlist" id="plist"></div>
    <div class="slbl">Add a child</div>
    <input type="text" id="pname" maxlength="20" placeholder="Name" autocomplete="off">
    <div class="emorow" id="pemo" style="margin-top:8px">${EMOJIS.map(e=>`<button data-e="${e}">${e}</button>`).join("")}</div>
    <button class="btn" id="padd" style="width:100%;margin-top:10px;background:var(--accent)">Add</button>
    <button class="linkbtn" id="pdel" style="display:block;margin:10px auto 0"></button>
    <button class="btn ghost big" id="pclose" style="width:100%;margin-top:6px">Close</button>`, render);
  const q = x=>$(x, bg);
  const draw = ()=>{
    q("#plist").innerHTML = profiles.map(p=>`<button class="ropt ${p.id===curId?"on":""}" data-p="${p.id}"><span>${p.emoji} ${esc(p.name)}</span><span>${p.id===curId?"✓":""}</span></button>`).join("");
    q("#pemo").querySelectorAll("button").forEach(b=>b.classList.toggle("on", b.dataset.e===emo));
    armed = false; q("#pdel").textContent = profiles.length > 1 ? (AR ? `حذف ${curProfile().name}` : `Remove ${curProfile().name}`) : ""; q("#pdel").hidden = profiles.length < 2;
  };
  q("#plist").onclick = e=>{ const b = e.target.closest("[data-p]"); if(!b) return; curId = b.dataset.p; store.set("cur", curId); loadP(); modeState = {}; draw(); };
  q("#pemo").onclick = e=>{ const b = e.target.closest("button"); if(b){ emo = b.dataset.e; draw(); } };
  q("#padd").onclick = ()=>{
    const name = q("#pname").value.trim(); if(!name){ toast("Type a name first."); return; }
    const id = "p"+Date.now().toString(36); profiles.push({id, name, emoji:emo}); store.set("profiles", profiles);
    curId = id; store.set("cur", curId); loadP(); saveP(); modeState = {}; q("#pname").value = ""; emo = EMOJIS[profiles.length % EMOJIS.length]; draw();
  };
  q("#pdel").onclick = ()=>{
    if(profiles.length < 2) return;
    if(!armed){ armed = true; q("#pdel").textContent = AR ? `اضغط مرة أخرى لحذف ${curProfile().name} ونجومه` : `Tap again to remove ${curProfile().name} and their stars`; return; }
    store.del("p_"+curId); profiles = profiles.filter(p=>p.id!==curId); store.set("profiles", profiles); curId = profiles[0].id; store.set("cur", curId); loadP(); modeState = {}; draw();
  };
  q("#pclose").onclick = bg.close;
  draw();
}

/* ---------- state & routing ---------- */
let state = { surah:null, mode:"review" };
let modeState = {};
const RENDER = {};

let homeY = 0;
function go(surahN, mode){
  stopAudio();
  onStopHooks = [];
  if(!state.surah && surahN) homeY = window.scrollY;   // come back to the same place in the list
  state.surah = surahN; state.mode = mode || "review";
  if(surahN) { location.hash = "s"+surahN+"-"+state.mode; }
  else if(location.hash){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){ location.hash = ""; } }
  render();
  window.scrollTo(0, surahN ? 0 : homeY);
}
// keep the surah name on one line: shrink it a little when a long name doesn't fit
function fitTitle(){
  const t = $("#t1"); if(!t) return;
  t.style.fontSize = ""; let fz = parseFloat(getComputedStyle(t).fontSize);
  while(t.scrollWidth > t.clientWidth + 1 && fz > 14){ fz -= 1; t.style.fontSize = fz+"px"; }
}
window.addEventListener("resize", fitTitle);
// More room to read: scrolling down slides the title row away (the tabs stay); scrolling up, or the top of the page, brings it back
let lastY = 0;
window.addEventListener("scroll", ()=>{
  const t = $(".top"); if(!t) return;
  const y = window.scrollY;
  if(y < 100 || y < lastY - 10){ t.style.top = "0px"; lastY = y; }
  else if(y > lastY + 10){ t.style.top = -(t.querySelector(".toprow").offsetHeight + 8) + "px"; lastY = y; }
}, {passive:true});
function fromHash(){
  const m = /^#s(\d+)-(\w+)$/.exec(location.hash||"");
  if(m && surah(+m[1]) && MODES.find(x=>x.id===m[2])){ state.surah=+m[1]; state.mode=m[2]; }
  else { state.surah=null; }
}
function render(){
  const app = $("#app");
  document.querySelectorAll(".sheet-bg").forEach(x=>x.remove());
  if(!state.surah){ renderHome(app); return; }
  const s = surah(state.surah), info = INFO[s.n];
  document.documentElement.style.setProperty("--sc", colorOf(s.n));
  preload(s);
  let modes = visibleModes(); if(!modes.find(m=>m.id===state.mode)) modes = modes.concat(MODES.filter(m=>m.id===state.mode));
  // tabs sit in two rows so none are cut off (one row when only a few are shown)
  const half = modes.length > 3 ? Math.ceil(modes.length/2) : modes.length;
  const speedBtn = `<button class="tab spd ${S.rate!==1?"slow":""}" id="speed" aria-label="Recitation speed">${rateLabel()}</button>`;
  const tabBtn = m=>`<button class="tab ${m.id===state.mode?"on":""}" data-m="${m.id}">${m.label.replace(" ", "\u00a0")}</button>`;
  app.innerHTML = `
    <div class="top">
      ${S.look === "clean" ? "" : `<div class="band" aria-hidden="true">${zelSVG("zt")}</div>`}
      <div class="toprow">
        <button class="back" id="back" aria-label="Home">${ICO.home}</button>
        <div class="title">
          <div class="t1" id="t1">${AR ? `<span class="ar">${sName(s)}</span>` : `${s.tr} <span class="ar">${s.ar}</span>`}</div>
          <div class="t2">${AR ? (s.pt ? "سورة البقرة، الآية ٢٥٥ · " : `السورة رقم ${s.n} · `) + countLbl(s) : `${s.pt ? "Al-Baqarah "+s.ref : "Surah "+s.n} · ${info.name} · ${countLbl(s)}`}</div>
        </div>
        <button class="back" id="gear" aria-label="Settings">${ICO.gear}</button>
      </div>
      <div class="tabs" id="tabs">
        ${modes.length > half
          ? `<div class="trow">${modes.slice(0, half).map(tabBtn).join("")}</div><div class="trow">${modes.slice(half).map(tabBtn).join("")}${speedBtn}</div>`
          : `<div class="trow">${modes.map(tabBtn).join("")}${speedBtn}</div>`}
      </div>
    </div>
    <div class="panel" id="panel"></div>
    <div class="foot">${AR ? `التلاوة: ${RECITERS[S.reciter].ar}` : `Recitation: ${RECITERS[S.reciter].name} · Meanings: <span data-meanfoot>${meanFoot()}</span>`} · <button class="linkbtn" id="about">About</button></div>`;
  $("#about").onclick = openAbout;
  $("#gear").onclick = ()=>gate(()=>openSettings(s));
  $("#back").onclick = ()=>go(null);
  $("#speed").onclick = ()=>{
    S.rate = RATES[(RATES.indexOf(S.rate)+1) % RATES.length]; saveS(); applyRate();
    const b = $("#speed"); b.textContent = rateLabel(); b.classList.toggle("slow", S.rate!==1);
  };
  $("#tabs").onclick = e=>{ const b=e.target.closest(".tab[data-m]"); if(b) go(s.n, b.dataset.m); };
  fitTitle(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
  RENDER[state.mode]($("#panel"), s);
  refreshMeans();
}
function openAbout(){
  if(AR){
    const bg = openSheet(`<h3>عن التطبيق</h3>
      <p class="about">تطبيق يساعد الأطفال على حفظ قصار السور: الفاتحة، وجزء عمّ، وآية الكرسي. لا يحتاج إلى حساب، ويُحفظ التقدّم على هذا الجهاز فقط.</p>
      <div class="slbl">المصادر</div>
      <p class="about"><b>النص القرآني:</b> بالرسم العثماني.<br>
        <b>التلاوات:</b> ${Object.values(RECITERS).map(r=>r.ar).join("، ")}.<br>
        <b>توقيت الكلمات:</b> Quran.com.</p>
      <div class="slbl">كُتب بالذكاء الاصطناعي</div>
      <p class="about">تشكيل أسماء السور على الصفحة الرئيسية كتبه الذكاء الاصطناعي (Claude)، فيُرجى مراجعته مع معلّم.</p>
      <button class="btn big" id="abclose" style="width:100%;margin-top:14px;background:var(--accent)">إغلاق</button>`);
    $("#abclose", bg).onclick = bg.close; return;
  }
  const bg = openSheet(`<h3>About this app</h3>
    <div class="slbl">Written by AI</div>
    <p class="about">The <b>simplified meanings</b>, the <b>word meanings</b>, and the <b>stories and lessons</b> were written by an AI (Claude) to help children understand. They are not an official translation and may contain mistakes. Please check them with a teacher.</p>
    <div class="slbl">Published sources</div>
    <p class="about"><b>Translation:</b> Maulana Wahiduddin Khan, <i>The Quran</i> (Goodword Books, 2009).<br>
      <b>Arabic text:</b> Uthmani script.<br>
      <b>Recitations:</b> ${Object.values(RECITERS).map(r=>r.name).join(", ")}.<br>
      <b>Word timings:</b> Quran.com.</p>
    <div class="slbl">English meaning shown</div>
    ${meanSegHTML()}
    <p class="hint" data-meannote style="margin:8px 0 0"></p>
    <button class="btn big" id="abclose" style="width:100%;margin-top:14px;background:var(--accent)">Close</button>`);
  $("#abclose", bg).onclick = bg.close; refreshMeans();
}

/* ---------- surah search ---------- */
// other common spellings and names, so a search finds the surah however it is typed
const ALIASES = {1:"fatiha fateha faatiha hamd alhamd opener", 2:"ayatulkursi ayatalkursi kursiy kursee throne baqarah baqara", 78:"amma nabaa", 79:"naziat", 80:"abas", 81:"takweer kuwwirat", 82:"infitaar", 83:"mutaffifeen tatfif", 84:"inshiqaaq", 85:"burooj", 86:"taariq",
  87:"ala aala sabbih", 88:"ghashiya", 89:"fajr", 90:"balad", 91:"shams", 92:"lail", 93:"dhuha zuha", 94:"inshirah alam nashrah", 95:"teen", 96:"iqra", 97:"qadr laylat",
  98:"bayyina bayinah", 99:"zilzal zalzala", 100:"adiyat", 101:"qaria", 102:"takasur", 103:"asr", 104:"humaza", 105:"feel", 106:"quraish", 107:"maoon", 108:"kausar kauthar",
  109:"kafiroon", 110:"nasr", 111:"lahab tabbat", 112:"ikhlas tawhid", 113:"falaq", 114:"naas"};
// forgiving about spelling: "mutaffifeen" finds Al-Mutaffifin. Each word is tidied on its own, then the words are joined.
const normEn = t => String(t).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(w=>w.replace(/oo|ou/g,"u").replace(/ee/g,"i").replace(/([a-z])\1+/g,"$1")).join("");
const normAr = t => String(t).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/\s+/g,"");
const searchKeys = {};
// How well a surah fits what was typed: 3 = exact name or number, 2 = starts with it, 1 = contains it, 0 = no match
function surahScore(s, q){
  q = String(q).replace(/[٠-٩]/g, d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim(); if(!q) return 1;
  if(!searchKeys[s.n]){
    const names = [s.tr.replace(/^[^-]*-/, ""), ...(ALIASES[s.n]||"").split(" ")].map(normEn).filter(Boolean), kid = INFO[s.n].name;
    const arName = normAr(s.ar);
    searchKeys[s.n] = {nums: s.pt ? [String(s.an), s.ref.replace(/\D/g, "")] : [String(s.n)], names, words:[normEn(kid), ...kid.split(/\s+/).map(normEn).filter(w=>w.length > 2)],
      all:[normEn(s.tr), normEn(s.tr.replace(/[^A-Za-z]/g, "")), ...names, normEn(kid)].join("|"), ar:[arName, arName.replace(/^ال/, "")]};
  }
  const k = searchKeys[s.n];
  if(/[\u0600-\u06FF]/.test(q)){
    const a = normAr(q).replace(/^سوره/, ""), a2 = a.replace(/^ال/, ""); if(!a) return 1;
    return k.ar.includes(a) || k.ar.includes(a2) ? 3 : k.ar.some(x=>x.startsWith(a) || x.startsWith(a2)) ? 2 : k.ar[0].includes(a) || k.ar[0].includes(a2) ? 1 : 0;
  }
  let words = q.toLowerCase().split(/[\s\-]+/).filter(Boolean);
  if(words.length > 1 && /^(surah?|surat|sorah?|soorah?)$/.test(words[0])) words = words.slice(1);
  const tries = [normEn(words.join(" "))];
  if(words.length > 1 && words[0].length <= 3) tries.push(normEn(words.slice(1).join(" ")));   // "al zalzalah" also looks for "zalzalah"
  let best = 0;
  for(const c of tries){
    if(!c) continue;
    const sc = /^\d+$/.test(c) ? (k.nums.includes(c) ? 3 : k.nums.some(x=>x.startsWith(c)) ? 2 : k.nums.some(x=>x.includes(c)) ? 1 : 0)
      : (k.names.includes(c) || k.words[0] === c) ? 3
      : (k.names.some(x=>x.startsWith(c)) || k.words.some(x=>x.startsWith(c))) ? 2
      : k.all.includes(c) ? 1 : 0;
    if(sc > best) best = sc;
  }
  return best;
}

/* ---------- Home ---------- */
function renderHome(app){
  document.documentElement.style.setProperty("--sc", "var(--accent)");
  const p = curProfile();
  app.innerHTML = `
    <div class="homebar"><button class="chip" id="who" aria-label="Change child">${p.emoji} ${esc(p.name)} ▾</button><span class="hbtns"><a class="speed langbtn" href="${OTHER_PAGE}" lang="${AR ? "en" : "ar"}">${AR ? "EN" : "عربي"}</a><button class="speed" id="lookbtn" aria-label="Switch design">${S.look === "clean" ? "Andalus" : "Clean"}</button><button class="speed" id="gear" aria-label="Settings">${ICO.gear}</button></span></div>
    <div class="hero">
      ${S.look === "clean" ? "" : arcadeSVG()}
      <h1>My Quran Garden</h1>
      <p>Pick a surah to learn today</p>
    </div>
    ${planCardHTML()}
    <div class="findrow">
      <input type="search" id="find" placeholder="Search surahs" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Find a surah">
      <button class="chip" id="ord" aria-label="Reverse the order of the surahs"></button>
    </div>
    <div class="grid" id="sgrid"></div>
    <p class="hint" id="nofind" style="text-align:center;margin-top:14px" hidden>No surah matches. Try another spelling, or type its number.</p>
    <p class="hint" style="text-align:center;margin-top:18px">Earn 3 stars per surah by finishing Memorize, Listen & Repeat, and Hide & Reveal.</p>
    <p style="text-align:center;margin:0"><button class="linkbtn" id="about">About the meanings and sources</button></p>
    ${S.look === "clean" ? "" : `<div class="dado" aria-hidden="true">${zelSVG("zd")}</div>`}`;
  $("#about").onclick = openAbout;
  const filter = ()=>{
    const q = $("#find").value, cards = [...app.querySelectorAll(".scard")];
    const sc = cards.map(c=>surahScore(surah(+c.dataset.n), q)), top = Math.max(0, ...sc);   // show only the closest matches
    cards.forEach((c,i)=>{ c.hidden = !(top > 0 && sc[i] === top); });
    $("#nofind").hidden = top > 0 || !cards.length;
  };
  const drawGrid = ()=>{
    $("#ord").textContent = S.order === "desc" ? "↑ 114 → 78" : "↓ 78 → 114";
    $("#sgrid").innerHTML = visibleSurahs().map(s=>{
      const i = INFO[s.n], st = starCount(s.n), c = colorOf(s.n);
      return `<button class="scard" data-n="${s.n}" style="--c:${c}" aria-label="${AR ? sName(s) : s.tr+", "+i.name}"><div class="sin">
        <span class="num${s.ref && !AR ? " long" : ""}">${AR && s.pt ? s.an : s.ref || s.n}</span>
        <div class="ar arname">${ARV[s.n] || s.ar}</div>
        <div class="sinfo">${AR ? "" : `<div class="enname">${s.tr}</div>`}
        <div class="sub">${AR ? countLbl(s) : `${i.name} · ${countLbl(s)}`}</div>
        <div class="stars" title="Stars for Memorize, Listen & Repeat, Hide & Reveal">${starsHTML(st)}</div></div>
      </div></button>`;}).join("");
    app.querySelectorAll(".scard").forEach(b=>b.onclick=()=>go(+b.dataset.n,"review"));
    filter();
  };
  $("#find").oninput = filter;
  $("#find").onkeydown = e=>{ if(e.key === "Enter"){ const one = [...app.querySelectorAll(".scard")].filter(c=>!c.hidden); if(one.length === 1) one[0].click(); else e.target.blur(); } };
  $("#ord").onclick = ()=>{ S.order = S.order === "desc" ? "asc" : "desc"; saveS(); drawGrid(); };
  drawGrid();
  $("#gear").onclick = ()=>gate(()=>openSettings(null));
  $("#lookbtn").onclick = ()=>{ S.look = S.look === "clean" ? "andalus" : "clean"; saveS(); applyTheme(); render(); };
  $("#who").onclick = ()=>gate(openProfiles);
  wirePlanCard(app);
}
