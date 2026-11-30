/* ---------- Review ---------- */
RENDER.review = function(panel, s){
  const n = s.v.length;
  const rs = modeState["rev"+s.n] = modeState["rev"+s.n] || {from:1, to:n};
  const opts = sel => s.v.map((_,i)=>`<option value="${i+1}" ${i+1===sel?"selected":""}>${i+1}</option>`).join("");
  panel.innerHTML = `
    ${foldHTML(`
      <div class="orow"><span class="lbl">View</span>
        <div class="seg" id="view"><button data-v="cards">Cards</button><button data-v="mushaf">Mushaf</button></div></div>
      <div class="orow"><span class="lbl">${Ups(s)}</span>
        <select id="from" aria-label="From ${U(s)}">${opts(rs.from)}</select><span class="lbl" style="min-width:0">to</span>
        <select id="to" aria-label="To ${U(s)}">${opts(rs.to)}</select>
        <button class="btn ghost small" id="allv">All</button></div>
      <div class="orow"><span class="lbl">Repeat</span>
        <div class="seg" id="reps">${[1,2,3,5,0].map(r=>`<button data-v="${r}">${r?r+"×":"∞"}</button>`).join("")}</div></div>
      <div class="orow"><span class="lbl">Loop</span>
        <div class="seg" id="loop"><button data-v="verse">Each ${U(s)}</button><button data-v="all">Whole selection</button></div></div>
      ${AR ? "" : `<div class="orow"><span class="lbl">Meaning</span>${meanSegHTML()}</div>`}`)}
    <p class="hint" id="rvhint"></p>
    <div id="rv"></div>
    <div class="player"><div class="pinner">
      <button class="pbtn" id="pp" aria-label="Play or pause">${ICO.play}</button>
      <div class="pinfo"><div id="pst1">Ready to play</div><div class="psub" id="pst2"></div></div>
      <button class="pbtn ghost" id="pstop" aria-label="Stop">${ICO.stop}</button>
    </div></div>`;

  const rangeLabel = ()=> (rs.from===1 && rs.to===n ? (s.pt ? "Whole verse" : "Whole surah") : AR ? `${s.pt ? "المقاطع" : "الآيات"} ${rs.from}–${rs.to}` : `${Uc(s)}s ${rs.from}–${rs.to}`) + ` · ${AR ? RECITERS[S.reciter].ar : RECITERS[S.reciter].name}`;
  function drawText(){
    const out = i => (i<rs.from || i>rs.to) ? " out" : "";
    const bism = hasBism(s) ? `<div class="ar bism tap" id="bism">${wordsHTML(BISM_V)}</div>` : "";
    if(S.view === "mushaf"){
      $("#rv").innerHTML = `<div class="mushaf">
        ${bism}
        <div class="ar mtext">${s.v.map((v,i)=>`<span class="mv${out(i+1)}" data-i="${i+1}">${wordsHTML(v)} ${mkHTML(s, i+1)}</span>`).join(" ")}</div>
      </div>`;
    } else {
      $("#rv").innerHTML = bism +
        s.v.map((v,i)=>`<div class="verse${out(i+1)}" data-i="${i+1}">
          <div class="vbody"><div class="ar">${wordsHTML(v)}</div>
            ${S.showTr && !AR?`<div class="translit ltr">${esc(v[2])}</div>`:""}
            ${AR ? "" : S.showMn?`<div class="vmean" ${meanAttr(i+1)}>${meanInner(v)}</div>`:`<div class="trbox" ${meanAttr(i+1)} hidden>${meanInner(v)}</div>`}
          </div><div class="vside"><div class="badge">${numLbl(s, i+1)}</div>${S.showMn || AR?"":`<button class="enbtn" aria-label="Show meaning">EN</button>`}</div></div>`).join("");
    }
    $("#rvhint").innerHTML = AR ? `اضغط على ${s.pt ? "مقطع لتسمعه" : "آية لتسمعها"}، واضغط مرة أخرى للإيقاف المؤقت.` : `Tap a ${U(s)} to hear it. Tap again to pause.` + (S.view === "mushaf" ? ` Tap its number for the meaning.` : S.showMn ? "" : ` Tap <b>EN</b> for the meaning.`);
  }
  const sumUp = foldOpts("review", ()=>[S.view === "mushaf" ? "Mushaf" : "Cards", rs.from===1 && rs.to===n ? "All" : `${rs.from}–${rs.to}`, S.reps ? S.reps+"×" : "∞"].join(" · "));
  function syncOpts(){ segOn("view", S.view); segOn("reps", S.reps); segOn("loop", S.loop); sumUp(); }

  let pstate = "idle";
  const setBar = ()=>{ const b=$("#pp"); if(b) b.innerHTML = pstate==="playing" ? ICO.pause : ICO.play; };
  const idle = ()=>{ if(!$("#pp")) return; pstate="idle"; setBar(); $("#pst1").textContent="Ready to play"; $("#pst2").textContent=rangeLabel(); };
  onStopHooks.push(idle);
  const elFor = i => i===0 ? $("#bism") : $("#rv").querySelector(`[data-i="${i}"]`);
  function hl(el){
    document.querySelectorAll(".playing").forEach(e=>e.classList.remove("playing"));
    document.querySelectorAll(".wd.on").forEach(e=>e.classList.remove("on"));
    if(!el) return;
    el.classList.add("playing");
    const r = el.getBoundingClientRect();
    if(r.top < topH()+10 || r.bottom > window.innerHeight-110) el.scrollIntoView({block:"center", behavior:"smooth"});
  }
  const wordCb = el => w => {
    el.querySelectorAll(".wd.on").forEach(x=>x.classList.remove("on"));
    if(w){ const x = el.querySelector(`.wd[data-w="${w}"]`); if(x) x.classList.add("on"); }
  };
  async function playOne(i, sub){
    const el = elFor(i); hl(el);
    $("#pst1").textContent = i ? (AR ? `${vName(s, i)} من ${n}` : `${Uc(s)} ${i} of ${n}`) : "Bismillah";
    $("#pst2").textContent = sub || rangeLabel();
    await playKey(i ? key(s.n,i) : BISM_KEY, el ? wordCb(el) : null);
  }
  async function run(list, withBism, whole){
    stopAudio(); const id = runId; pstate = "playing"; setBar();
    const R = S.reps || Infinity;
    const lab = r => R===1 ? "" : (R===Infinity ? `Repeat ${r} · ∞` : `Repeat ${r} of ${R}`);
    try{
      if(withBism) list = [0, ...list];
      if(list.length===1 || (S.loop==="verse" && R!==Infinity)){
        for(const i of list) for(let r=1; r<=R; r++){ if(id!==runId) return; await playOne(i, lab(r)); }
      } else {
        for(let r=1; r<=R; r++) for(const i of list){ if(id!==runId) return; await playOne(i, lab(r)); }
      }
      if(id===runId){ stopAudio(); if(whole) planNote(s.n, rs.from, rs.to, n); }
    }catch(e){}
  }
  const range = ()=>{ const a=[]; for(let i=rs.from;i<=rs.to;i++) a.push(i); return a; };

  $("#rv").onclick = e=>{
    const en = e.target.closest(".enbtn");
    if(en){ const tb = en.closest(".verse").querySelector(".trbox"); tb.hidden = !tb.hidden; en.classList.toggle("on", !tb.hidden); return; }
    const mk = e.target.closest(".mk");
    if(mk && !AR) return showTrans(s, +mk.closest("[data-i]").dataset.i);
    const hit = e.target.closest("#bism, [data-i]");
    if(hit && hit.classList.contains("playing") && pstate!=="idle"){ $("#pp").click(); return; }
    if(e.target.closest("#bism")) return run([], true);
    const v = e.target.closest("[data-i]");
    if(v) run([+v.dataset.i], false);
  };
  $("#pp").onclick = ()=>{
    if(pstate==="playing"){ pauseAudio(); pstate="paused"; setBar(); $("#pst2").textContent = "Paused · tap play to continue"; document.querySelectorAll("#rv .playing").forEach(x=>x.classList.add("paused")); }
    else if(pstate==="paused"){ resumeAudio(); pstate="playing"; setBar(); $("#pst2").textContent = rangeLabel(); document.querySelectorAll("#rv .paused").forEach(x=>x.classList.remove("paused")); }
    else run(range(), rs.from===1 && hasBism(s), true);
  };
  $("#pstop").onclick = stopAudio;
  $("#view").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; stopAudio(); S.view=b.dataset.v; saveS(); syncOpts(); drawText(); };
  $("#reps").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; S.reps=+b.dataset.v; saveS(); syncOpts(); };
  $("#loop").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; S.loop=b.dataset.v; saveS(); syncOpts(); };
  const fixRange = changed=>{
    rs.from = +$("#from").value; rs.to = +$("#to").value;
    if(rs.to < rs.from){ if(changed==="from") rs.to = rs.from; else rs.from = rs.to; }
    $("#from").value = rs.from; $("#to").value = rs.to;
    stopAudio(); drawText(); sumUp();
  };
  $("#from").onchange = ()=>fixRange("from");
  $("#to").onchange = ()=>fixRange("to");
  $("#allv").onclick = ()=>{ $("#from").value=1; $("#to").value=n; fixRange("from"); };
  syncOpts(); drawText(); idle();
};

/* ---------- Memorize ---------- */
RENDER.memorize = function(panel, s){
  const ms = modeState["mem"+s.n] = modeState["mem"+s.n] || {i:1, earlier:false, auto:true};
  ms.shown = 0;
  panel.innerHTML = `
    <div class="bar">
      <span class="lbl">Auto-play</span>
      <div class="seg" id="auto"><button data-v="1">On</button><button data-v="0">Off</button></div>
      <button class="btn ghost small" id="earl"></button>
    </div>
    <div class="bigcard" id="card">
      <div class="count" id="cnt"></div>
      <div class="prog"><div id="pg"></div></div>
      <div class="ar" id="vt"></div>
      <div class="translit" id="tl"></div>
      <div style="margin-top:8px"><button class="enbtn" id="en">EN Meaning</button></div>
      <div class="trbox" id="mtr" hidden></div>
      <div class="nav">
        <button class="arrow ghost" id="prev" aria-label="Previous ${U(s)}">${ICO.prev}</button>
        <button class="speak" id="say" aria-label="Listen">${ICO.sound}</button>
        <button class="arrow" id="next" aria-label="Next ${U(s)}">${ICO.next}</button>
      </div>
    </div>
    <div class="earlier" id="early"></div>`;
  const segSet = ()=>segOn("auto", ms.auto ? 1 : 0);
  $("#auto").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; ms.auto = b.dataset.v==="1"; segSet(); };
  segSet();
  const sayIcon = st => { const b=$("#say"); if(b) b.innerHTML = sayIco(st); };
  const tapSay = ()=> tapPlay($("#card"), key(s.n,ms.i), null, sayIcon);
  const say = ()=>{ stopAudio(); tapSay(); };
  onStopHooks.push(()=>sayIcon("idle"));
  function show(play){
    const n = s.v.length, v = s.v[ms.i-1];
    $("#cnt").textContent = AR ? `${vName(s, ms.i)} من ${n}` : `${Uc(s)} ${ms.i} of ${n}`;
    $("#pg").style.width = (ms.i/n*100)+"%";
    $("#vt").innerHTML = `${v[0]} <span style="font-size:.7em">${vMark(s, ms.i)}</span>`;
    if(ms.shown !== ms.i){ if(ms.shown) pageTurn($("#vt"), ms.i < ms.shown); ms.shown = ms.i; }
    $("#tl").textContent = AR ? "" : v[2]; if(AR){ $("#tl").hidden = true; $("#en").parentNode.hidden = true; }
    fillMean($("#mtr"), s, ms.i); $("#mtr").hidden = !ms.en; $("#en").classList.toggle("on", !!ms.en);
    $("#prev").disabled = ms.i===1;
    $("#next").innerHTML = ms.i===n ? "🎉" : ICO.next;
    $("#earl").textContent = AR ? (ms.earlier ? "إخفاء ما سبق" : "إظهار ما سبق") : (ms.earlier ? "Hide earlier " : "Show earlier ") + U(s) + "s";
    $("#early").innerHTML = ms.earlier && ms.i>1 ? s.v.slice(0, ms.i-1).map((x,j)=>`<div class="ar">${x[0]} ${vMark(s, j+1)}</div>`).join("") : "";
    if(play && ms.auto && play !== "keep") say(); else if(play !== "keep") stopAudio();
  }
  $("#prev").onclick = ()=>{ if(ms.i>1){ ms.i--; show(true);} };
  $("#next").onclick = ()=>{
    if(ms.i < s.v.length){ ms.i++; show(true); }
    else { const first = markDone(s.n,"memorize"); toast(first? "Masha'Allah! You earned a ⭐ for Memorize!" : "Masha'Allah! Great job! 🎉", true); ms.i=1; show(false); planNote(s.n, 1, s.v.length, s.v.length); }
  };
  $("#say").onclick = tapSay;
  $("#en").onclick = ()=>{ ms.en = !ms.en; $("#mtr").hidden = !ms.en; $("#en").classList.toggle("on", ms.en); };
  $("#earl").onclick = ()=>{ ms.earlier=!ms.earlier; show("keep"); };
  show(false);
};

/* ---------- Listen & Repeat (one by one, or build-up) ---------- */
RENDER.repeat = function(panel, s){
  const n = s.v.length, L = S.lr, lo = hasBism(s) ? 0 : 1;
  const ms = modeState["rep"+s.n] = modeState["rep"+s.n] || {i:lo};
  const saved = P.lrRange[s.n];
  ms.from = saved ? Math.min(Math.max(saved[0], lo), n) : lo; ms.to = saved ? Math.min(Math.max(saved[1], ms.from), n) : n;
  ms.running = false; ms.paused = false;
  if(ms.i < ms.from || ms.i > ms.to) ms.i = ms.from;
  let disp = ms.i, shownV = null;
  const opts = sel => (lo ? "" : `<option value="0" ${sel===0?"selected":""}>Bismillah</option>`) + s.v.map((_,i)=>`<option value="${i+1}" ${i+1===sel?"selected":""}>${i+1}</option>`).join("");
  panel.innerHTML = `
    ${foldHTML(`
      <div class="orow"><span class="lbl">View</span>
        <div class="seg" id="rview"><button data-v="cards">Card</button><button data-v="mushaf">Mushaf</button></div></div>
      <div class="orow"><span class="lbl">${Ups(s)}</span>
        <select id="from" aria-label="From ${U(s)}">${opts(ms.from)}</select><span class="lbl" style="min-width:0">to</span>
        <select id="to" aria-label="To ${U(s)}">${opts(ms.to)}</select>
        <button class="btn ghost small" id="allv">All</button></div>
      <div class="orow"><span class="lbl">Method</span>
        <div class="seg" id="method"><button data-v="one">One by one</button><button data-v="build">Build up</button></div></div>
      <div class="orow"><span class="lbl">Repeat</span>
        <div class="seg" id="reps">${[1,3,5].map(r=>`<button data-v="${r}">${r}×</button>`).join("")}</div></div>
      <div class="orow"><span class="lbl">Your turn</span>
        <div class="seg" id="turn"><button data-v="0">Off</button>${[0.5,0.75,1,1.5].map(p=>`<button data-v="${p}">${p*100}%</button>`).join("")}</div></div>
      <div class="orow"><span class="lbl">Loop</span>
        <div class="seg" id="loopSec"><button data-v="0">Once</button><button data-v="1">Keep looping</button></div></div>`)}
    <div id="rmush"></div>
    <div class="bigcard" id="card">
      <div class="count" id="cnt"></div>
      <div class="prog"><div id="pg"></div></div>
      <div class="ar" id="vt"></div>
      <div id="renw" style="margin-top:4px"><button class="enbtn" id="ren">EN Meaning</button></div>
      <div class="trbox" id="rtr" hidden></div>
      <div id="st"></div>
      <div class="tbar" id="tbw" style="visibility:hidden"><div id="tb"></div></div>
      <div class="nav">
        <button class="arrow ghost" id="prev" aria-label="Previous ${U(s)}">${ICO.prev}</button>
        <button class="btn big" id="go">Start</button>
        <button class="arrow ghost" id="next" aria-label="Next ${U(s)}">${ICO.next}</button>
      </div>
      <button class="linkbtn" id="rstop" style="visibility:hidden">Stop</button>
    </div>
    <p class="hint" style="margin-top:14px" id="rhint"></p>`;
  const sync = ()=>{ segOn("reps", L.reps); segOn("turn", L.turnPct); segOn("loopSec", L.loopSec?1:0); segOn("rview", S.repView); segOn("method", L.method); sumUp();
    $("#rhint").textContent = L.method==="build"
      ? `Build up: learn a ${U(s)}, then say it together with the ones before it (1, then 1+2, then 1+2+3…).`
      : `Listen to each ${U(s)}, then say it yourself when you see “Your turn!”. The app moves on by itself.`; };
  const isMush = ()=>S.repView === "mushaf";
  function drawMushaf(){
    const m = $("#rmush"), card = $("#card");
    if(!isMush()){ m.innerHTML = ""; card.classList.remove("stick"); $("#vt").style.display=""; return; }
    card.classList.add("stick"); $("#vt").style.display="none";
    m.innerHTML = `<div class="mushaf" style="margin-bottom:12px">
      ${lo ? "" : `<div class="ar bism mv${ms.from>0?" out":""}" data-i="0">${wordsHTML(BISM_V)}</div>`}
      <div class="ar mtext">${s.v.map((v,i)=>`<span class="mv${(i+1<ms.from||i+1>ms.to)?" out":""}" data-i="${i+1}">${wordsHTML(v)} ${mkHTML(s, i+1)}</span>`).join(" ")}</div></div>`;
  }
  const curEl = ()=> isMush() ? $("#rmush").querySelector(`[data-i="${disp}"]`) : $("#vt");
  const wordCb = ()=>{ const el = curEl(); return w=>{ if(!el) return; el.querySelectorAll(".wd.on").forEach(x=>x.classList.remove("on")); if(w){ const x=el.querySelector(`.wd[data-w="${w}"]`); if(x) x.classList.add("on"); } }; };
  const setStatus = (cls, txt)=>{ $("#st").innerHTML = txt ? `<span class="status ${cls || "idle"}">${txt}</span>` : ""; };
  const whole = ()=> ms.from<=1 && ms.to===n;
  const nameOf = i => i===0 ? "Bismillah" : vName(s, i);
  const rangeName = ()=> AR ? (ms.to===0 ? "البسملة" : ms.from===0 ? `البسملة إلى ${vName(s, ms.to)}` : ms.from===ms.to ? vName(s, ms.from) : `${s.pt ? "المقاطع" : "الآيات"} ${ms.from}–${ms.to}`)
    : ms.to===0 ? "Bismillah" : ms.from===0 ? `Bismillah to ${U(s)} ${ms.to}` : ms.from===ms.to ? `${U(s)} ${ms.from}` : `${U(s)}s ${ms.from}–${ms.to}`;
  const vkey = i => i===0 ? BISM_KEY : key(s.n, i);
  const sumUp = foldOpts("repeat", ()=>[whole() ? "All" : rangeName().replace(/^(verse|part)s? /, ""), L.method==="build" ? "Build up" : "One by one", L.reps+"×"].join(" · "));
  const vtHTML = i => i===0 ? `<span>${wordsHTML(BISM_V)}</span>` : `<span>${wordsHTML(s.v[i-1])} <span style="font-size:.7em">${vMark(s, i)}</span></span>`;
  function show(){
    const tot = ms.to-ms.from+1, pos = ms.i-ms.from+1;
    const nm = ms.i===0 ? "Bismillah" : AR ? vName(s, ms.i) : `${Uc(s)} ${ms.i}`;
    $("#cnt").textContent = AR ? (whole() ? (ms.i===0 ? nm : `${nm} من ${n}`) : (tot===1 ? nm : `${nm} · ${pos} من ${tot} (${rangeName()})`))
      : whole() ? (ms.i===0 ? "Bismillah" : `${Uc(s)} ${ms.i} of ${n}`) : (tot===1 ? nm : `${nm} · ${pos} of ${tot} (${rangeName()})`);
    $("#pg").style.width = (pos/tot*100)+"%";
    fillMean($("#rtr"), s, disp);
    $("#renw").style.display = isMush() || AR ? "none" : ""; $("#rtr").hidden = isMush() || !ms.en; $("#ren").classList.toggle("on", !!ms.en);
    $("#vt").className = "ar"; $("#vt").innerHTML = vtHTML(disp);
    if(shownV !== disp){ if(shownV !== null && !isMush()) pageTurn($("#vt"), disp < shownV); shownV = disp; }
    if(isMush()){
      $("#rmush").querySelectorAll(".mv.cur").forEach(x=>x.classList.remove("cur"));
      const el = curEl();
      if(el){ el.classList.add("cur"); const r = el.getBoundingClientRect();
        const cardTop = $("#card").getBoundingClientRect().top;
        if(r.top < topH()+10 || r.bottom > cardTop - 10) el.scrollIntoView({block:"center", behavior:"smooth"}); }
    }
    $("#prev").disabled = ms.i===ms.from; $("#next").disabled = ms.i===ms.to;
  }
  function idle(){
    ms.running=false; ms.paused=false; disp = ms.i; $("#go").textContent="Start"; setStatus("", "Press Start"); $("#tbw").style.visibility="hidden"; $("#rstop").style.visibility="hidden";
    $("#card").classList.remove("playing"); show();
  }
  onStopHooks.push(()=>{ if($("#go")) idle(); });
  async function run(){
    stopAudio(); const id = runId; ms.running = true; ms.paused = false; $("#go").textContent = "Pause"; $("#rstop").style.visibility = "visible";
    if(!isMush()){   // on small screens the card can be below the options: bring it fully into view
      const r = $("#card").getBoundingClientRect(), top = ($(".top") ? $(".top").getBoundingClientRect().bottom : 0) + 8;
      if(r.bottom > window.innerHeight - 8) window.scrollBy({top: Math.min(r.bottom - window.innerHeight + 12, r.top - top), behavior:"smooth"});
      else if(r.top < top) window.scrollBy({top: r.top - top, behavior:"smooth"});
    }
    const listen = async (i, label)=>{
      disp = i; show(); setStatus("listen", label);
      $("#card").classList.add("playing"); $("#tbw").style.visibility="hidden";
      const ce = curEl(); if(isMush() && ce) ce.classList.add("playing");
      await playKey(vkey(i), wordCb());
      $("#card").classList.remove("playing"); if(ce) ce.classList.remove("playing");
      return isFinite(audio.duration) ? audio.duration : 4;
    };
    const turn = async (secs, label)=>{
      if(!L.turnPct) return wait(500);
      setStatus("turn", label); $("#tbw").style.visibility="visible";
      await wait(secs/S.rate*L.turnPct*1000 + 800, p=>{ const b=$("#tb"); if(b) b.style.width=(p*100)+"%"; });
      $("#tbw").style.visibility="hidden";
    };
    try{
      while(id===runId){
        for(let r=1; r<=L.reps; r++){
          const d = await listen(ms.i, `🎧 ${AR ? "استمع" : "Listen"}${L.reps>1?` (${r}/${L.reps})`:""}`);
          await turn(d, "🗣️ Your turn!");
        }
        if(L.method==="build" && ms.i > ms.from){
          let total = 0;
          for(let j=ms.from; j<=ms.i; j++) total += await listen(j, AR ? `🔗 معًا: من ${nameOf(ms.from)} إلى ${nameOf(ms.i)}` : `🔗 All together: ${nameOf(ms.from)} to ${ms.i}`);
          if(!isMush()){ const a=[]; for(let j=ms.from; j<=ms.i; j++) a.push(vtHTML(j)); $("#vt").className = "ar chain"; $("#vt").innerHTML = a.join(" "); }
          await turn(total, "🗣️ Your turn: all together!");
        }
        if(ms.i < ms.to){ ms.i++; }
        else if(L.loopSec){ ms.i = ms.from; }
        else {
          const first = whole() ? markDone(s.n,"repeat") : false;
          const a = ms.from, b = ms.to, nm = rangeName(), wh = whole();
          ms.i = ms.from; runId++; idle();
          toast(first? "Amazing! You earned a ⭐ for Listen & Repeat!" : (wh? "Amazing work! 🎉" : AR ? `أحسنت في ${nm}! 🎉` : `Great job on ${nm}! 🎉`), true);
          planNote(s.n, a, b, n, true);
          return;
        }
      }
    }catch(e){}
  }
  const restart = fn=>{ const was = ms.running; stopAudio(); fn(); disp = ms.i; show(); if(was) run(); };
  const fixRange = changed=>{
    ms.from = +$("#from").value; ms.to = +$("#to").value;
    if(ms.to < ms.from){ if(changed==="from") ms.to = ms.from; else ms.from = ms.to; }
    $("#from").value = ms.from; $("#to").value = ms.to;
    P.lrRange[s.n] = [ms.from, ms.to]; saveP();
    stopAudio(); ms.i = disp = ms.from; drawMushaf(); show(); sumUp();
  };
  $("#from").onchange = ()=>fixRange("from");
  $("#to").onchange = ()=>fixRange("to");
  $("#allv").onclick = ()=>{ $("#from").value=lo; $("#to").value=n; fixRange("from"); };
  $("#rview").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; restart(()=>{ S.repView=b.dataset.v; saveS(); sync(); drawMushaf(); }); };
  $("#method").onclick = e=>{ const b=e.target.closest("button"); if(!b) return; restart(()=>{ L.method=b.dataset.v; saveS(); sync(); }); };
  $("#reps").onclick = e=>{ const b=e.target.closest("button"); if(b){ L.reps=+b.dataset.v; saveS(); sync(); } };
  $("#turn").onclick = e=>{ const b=e.target.closest("button"); if(b){ L.turnPct=+b.dataset.v; saveS(); sync(); } };
  $("#loopSec").onclick = e=>{ const b=e.target.closest("button"); if(b){ L.loopSec=b.dataset.v==="1"; saveS(); sync(); } };
  $("#go").onclick = ()=>{
    if(!ms.running) return run();
    if(!ms.paused){ pauseAudio(); ms.paused = true; $("#go").textContent = "Continue"; $("#card").classList.add("paused"); }
    else { resumeAudio(); ms.paused = false; $("#go").textContent = "Pause"; $("#card").classList.remove("paused"); }
  };
  $("#rstop").onclick = stopAudio;
  $("#prev").onclick = ()=>{ if(ms.i>ms.from) restart(()=>{ ms.i--; }); };
  $("#next").onclick = ()=>{ if(ms.i<ms.to) restart(()=>{ ms.i++; }); };
  $("#ren").onclick = ()=>{ ms.en = !ms.en; $("#rtr").hidden = !ms.en; $("#ren").classList.toggle("on", ms.en); };
  $("#rmush").onclick = e=>{ const mk=e.target.closest(".mk"); if(mk) return showTrans(s, +mk.closest("[data-i]").dataset.i);
    const v=e.target.closest("[data-i]"); if(!v) return; const i=+v.dataset.i; if(i<ms.from||i>ms.to) return; restart(()=>{ ms.i=i; }); };
  sync(); drawMushaf(); idle();
};

/* ---------- Hide & Reveal ---------- */
RENDER.hide = function(panel, s){
  const ms = modeState["hid"+s.n] = modeState["hid"+s.n] || {level:"verse"};
  panel.innerHTML = `
    <div class="bar">
      <span class="lbl">Level</span>
      <div class="seg" id="lvl">
        <button data-v="verse">${Uc(s)}</button><button data-v="easy">Easy</button><button data-v="medium">Medium</button><button data-v="hard">Hard</button>
      </div>
    </div>
    <div class="bar">
      <button class="btn ghost small" id="hideAll">Hide again</button>
      <button class="btn ghost small" id="showAll">Show all</button>
    </div>
    <p class="hint">Say what is hidden, then tap it to check. Tap again to hide it. The speaker plays the ${U(s)}.</p>
    <div id="hv"></div>`;
  let celebrated = false;
  function build(){
    celebrated = false;
    $("#hv").innerHTML = s.v.map((v,i)=>{
      const words = v[0].split(/\s+/);
      return `<div class="verse hverse" data-i="${i+1}">
        <div class="vside"><button class="mini" data-say="${i+1}" aria-label="Listen to ${U(s)} ${i+1}">${ICO.sound}</button>${AR ? "" : `<button class="enbtn" data-en="1" aria-label="Show meaning">EN</button>`}</div>
        <div class="words">${ms.level==="verse" ? `<span class="w hw hid wv">${v[0]}</span>` : words.map((w,j)=>{
          let hide = true;
          if(ms.level==="easy") hide = (j % 2 === 1) || (words.length===1);
          if(ms.level==="medium") hide = j>0 || words.length===1;
          return `<span class="w ${hide?"hw hid":""}">${w}</span>`;
        }).join("")}${vMark(s, i+1) ? `<span class="w" style="font-size:22px;cursor:default">${vMark(s, i+1)}</span>` : ""}<div class="trbox" ${meanAttr(i+1)} hidden style="flex-basis:100%">${meanInner(v)}</div></div>
      </div>`;
    }).join("");
  }
  function checkDone(){
    if(!celebrated && !$("#hv").querySelector(".w.hid")){
      celebrated = true;
      const first = markDone(s.n,"hide");
      toast(first? "You found them all! ⭐ earned for Hide & Reveal!" : "You found them all! 🎉", true);
      planNote(s.n, 1, s.v.length, s.v.length);
    }
  }
  $("#hv").onclick = e=>{
    const w = e.target.closest(".w.hw");
    if(w){
      if(w.classList.contains("hid")){ w.classList.remove("hid"); w.classList.remove("pop"); void w.offsetWidth; w.classList.add("pop"); checkDone(); }
      else { w.classList.add("hid"); w.classList.remove("pop"); }
      return;
    }
    const en = e.target.closest("[data-en]");
    if(en){ const tb = en.closest(".verse").querySelector(".trbox"); tb.hidden = !tb.hidden; en.classList.toggle("on", !tb.hidden); return; }
    const b = e.target.closest("[data-say]");
    if(b) tapPlay(b.closest(".verse"), key(s.n, +b.dataset.say), null, st=>{ b.innerHTML = sayIco(st); });
  };
  $("#lvl").onclick = e=>{ const b=e.target.closest("button"); if(b){ ms.level=b.dataset.v; segOn("lvl", ms.level); build(); } };
  $("#hideAll").onclick = build;
  onStopHooks.push(()=>document.querySelectorAll("#hv [data-say]").forEach(x=>x.innerHTML=ICO.sound));
  $("#showAll").onclick = ()=>{ $("#hv").querySelectorAll(".w.hid").forEach(w=>w.classList.remove("hid")); celebrated = true; };
  segOn("lvl", ms.level); build();
};

/* ---------- Meaning ---------- */
RENDER.meaning = function(panel, s){
  const i = INFO[s.n];
  panel.innerHTML = `
    <div class="bar" style="margin-bottom:10px"><button class="btn ghost small" id="mjump">↓ Meaning of each ${U(s)}</button></div>
    <div class="story">
      <div class="emo">${i.emoji}</div>
      <h3>${s.tr}: ${i.name}</h3>
      ${i.story.map(p=>`<p>${p}</p>`).join("")}
      <div class="lesson">💡 Lesson: ${i.lesson}</div>
      <div class="ainote">Story and lesson written by AI. Please check with a teacher.</div>
    </div>
    <div class="opts" id="mlist"><div class="orow"><span class="lbl">Meaning</span>${meanSegHTML()}</div><p class="hint" data-meannote style="margin:0"></p></div>
    <p class="hint">Tap a ${U(s)} to hear it. Tap again to pause.</p>
    ${s.v.map((v,j)=>`<div class="verse mverse" data-i="${j+1}">
        <div class="row"><div class="badge">${numLbl(s, j+1)}</div><div class="ar" style="flex:1;font-size:calc(26px*var(--fs));text-align:right">${v[0]}</div></div>
        <div class="en" ${meanAttr(j+1)}>${meanInner(v)}</div>
      </div>`).join("")}`;
  panel.querySelectorAll(".mverse").forEach(el=>el.onclick = ()=> tapPlay(el, key(s.n, +el.dataset.i)));
  $("#mjump").onclick = ()=>window.scrollTo({top: $("#mlist").getBoundingClientRect().top + window.scrollY - 130, behavior:"smooth"});
};
