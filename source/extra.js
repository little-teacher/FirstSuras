/* ---------- Words: tap a word to hear it and see what it means ---------- */
RENDER.words = function(panel, s){
  const ms = modeState["wrd"+s.n] = modeState["wrd"+s.n] || {all:false};
  const card = (i)=>{ const v = vOf(s, i), gl = v[4].split(";");
    return `<div class="wcard" data-i="${i}">
      <button class="mini" data-say="${i}" aria-label="Listen to ${i ? U(s)+" "+i : "Bismillah"}">${ICO.sound}</button>
      <div class="wtiles">${v[0].split(/\s+/).map((w,j)=>`<button class="wt ${ms.all?"show":""}" data-w="${j+1}"><span class="ar">${w}</span>${AR ? "" : `<span class="wg">${esc(gl[j]||"")}</span>`}</button>`).join("")}
        ${i && vMark(s, i) ? `<span class="ar" style="font-size:20px;align-self:center">${vMark(s, i)}</span>` : ""}</div>
    </div>`; };
  panel.innerHTML = `
    <div class="bar" ${AR ? "hidden" : ""}><button class="btn ghost small" id="wall"></button></div>
    <p class="hint">Tap a word to hear it and see what it means. Tap the speaker to hear the whole ${U(s)}. ${AR ? "" : `<span class="ainote">Word meanings are written by AI.</span>`}</p>
    <div id="wv">${hasBism(s) ? card(0) : ""}${s.v.map((_,i)=>card(i+1)).join("")}</div>`;
  const lab = ()=>{ $("#wall").textContent = ms.all ? "Hide all meanings" : "Show all meanings"; };
  lab();
  $("#wall").onclick = ()=>{ ms.all = !ms.all; lab(); $("#wv").querySelectorAll(".wt").forEach(t=>t.classList.toggle("show", ms.all)); };
  const kOf = i => i ? key(s.n, i) : BISM_KEY;
  onStopHooks.push(()=>document.querySelectorAll("#wv [data-say]").forEach(x=>x.innerHTML=ICO.sound));
  $("#wv").onclick = async e=>{
    const c = e.target.closest(".wcard"); if(!c) return;
    const i = +c.dataset.i, t = e.target.closest(".wt"), b = e.target.closest("[data-say]");
    if(t){
      stopAudio(); t.classList.add("show", "on"); const id = runId;
      try{ await playWord(kOf(i), +t.dataset.w); }catch(err){}
      if(id === runId) t.classList.remove("on");
    } else if(b){
      tapPlay(c, kOf(i), w=>{ c.querySelectorAll(".wt.on").forEach(x=>x.classList.remove("on")); if(w){ const x = c.querySelector(`.wt[data-w="${w}"]`); if(x) x.classList.add("on"); } },
        st=>{ b.innerHTML = sayIco(st); });
    }
  };
};

/* ---------- Games ---------- */
const GAMES = [
  {id:"next",   icon:"➡️", name:"What comes next?",   desc:"Pick the verse that comes after."},
  {id:"before", icon:"⬅️", name:"What comes before?", desc:"Pick the verse that comes before."},
  {id:"listen", icon:"👂", name:"Listen and find",    desc:"Hear a verse, then find it."},
  {id:"finish", icon:"🏁", name:"Finish the verse",   desc:"Pick the right ending."},
  {id:"word",   icon:"❓", name:"Missing word",       desc:"Find the word that is missing."},
  {id:"build",  icon:"🧩", name:"Build the verse",    desc:"Put the words in order."},
  {id:"order",  icon:"🔢", name:"Put in order",       desc:"Put the verses in order."},
  {id:"mean",   icon:"💡", name:"Match the meaning",  desc:"Match a verse with its meaning."},
  {id:"vocab",  icon:"🔤", name:"Word meanings",      desc:"What does this word mean?"},
  {id:"pairs",  icon:"🃏", name:"Memory pairs",       desc:"Find each word and its meaning."}
].filter(g=>!(AR && ["mean","vocab","pairs"].includes(g.id)));
RENDER.games = function(panel, s){
  const n = s.v.length, G = S.games, half = Math.ceil(n/2);
  const ms = modeState["gam"+s.n] = modeState["gam"+s.n] || {part:"all", from:1, to:n};
  const lvl = ()=>({easy:0, normal:1, hard:2})[G.diff];
  const nOpt = ()=>[2,3,4][lvl()];
  const span = ()=> ms.part==="h1" ? [1, half] : ms.part==="h2" ? [half+1, n] : ms.part==="custom" ? [ms.from, ms.to] : [1, n];
  const V = ()=>{ const [a,b] = span(), r = []; for(let i=a;i<=b;i++) r.push(i); return r; };
  const ALL = s.v.map((_,j)=>j+1);
  const vt = i => s.v[i-1][0];
  const ws = i => vt(i).split(/\s+/);
  const lead = i => { const w = ws(i); return w.length > 10 ? w.slice(0, 8).join(" ")+" …" : vt(i); };   // long verses: the opening words are enough to choose by
  const say = i => { if(G.sound){ stopAudio(); playKey(key(s.n, i)).catch(()=>{}); } };
  const sayWord = x => { if(G.sound){ stopAudio(); playWord(key(s.n, x.i), x.j).catch(()=>{}); } };
  const shake = b => { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); };
  const uniq = (arr, f)=>{ const seen = new Set(); return arr.filter(x=>{ const k = f(x); if(seen.has(k)) return false; seen.add(k); return true; }); };
  const take = pool => shuffle(pool).slice(0, G.count);
  const bestKey = id => s.n+":"+id+":"+G.diff;
  // Ayat al-Kursi is one verse in parts, so the games talk about "parts" there
  const T = t => !s.pt ? t : AR ? t.replace(/الآيات/g, "المقاطع").replace(/الآية/g, "المقطع").replace(/آيات/g, "مقاطع").replace(/آية/g, "مقطع")
    : t.replace(/\bverses\b/g, "parts").replace(/\bverse\b/g, "part").replace(/\bVerses\b/g, "Parts").replace(/\bVerse\b/g, "Part");
  const tooFew = ()=>toast(T("Choose more verses to play this game."));
  panel.innerHTML = `<div id="garea"></div>`;
  const area = $("#garea");

  /* the games menu, with the filters */
  function hub(){
    stopAudio();
    const [a, b] = span();
    const opts = sel => s.v.map((_,i)=>`<option value="${i+1}" ${i+1===sel?"selected":""}>${i+1}</option>`).join("");
    const stars = id => { const p = (P.best||{})[bestKey(id)]; return p == null ? "&nbsp;" : starsHTML(p >= 100 ? 3 : p >= 60 ? 2 : 1); };
    area.innerHTML = `
      ${foldHTML(`
        <div class="orow"><span class="lbl">Level</span><div class="seg" id="gdiff"><button data-v="easy">Easy</button><button data-v="normal">Normal</button><button data-v="hard">Hard</button></div></div>
        ${n >= 6 ? `<div class="orow"><span class="lbl">${Ups(s)}</span><div class="seg" id="gpart"><button data-v="all">All</button><button data-v="h1">1st half</button><button data-v="h2">2nd half</button><button data-v="custom">Choose</button></div></div>
        <div class="orow" id="gcust" ${ms.part==="custom"?"":"hidden"}><span class="lbl"></span><select id="gfrom" aria-label="From ${U(s)}">${opts(ms.from)}</select><span class="lbl" style="min-width:0">to</span><select id="gto" aria-label="To ${U(s)}">${opts(ms.to)}</select></div>` : ""}
        <div class="orow"><span class="lbl">Questions</span><div class="seg" id="gcount">${[5,10,20].map(c=>`<button data-v="${c}">${c}</button>`).join("")}</div></div>
        <div class="orow"><span class="lbl">Sound</span><div class="seg" id="gsound"><button data-v="1">On</button><button data-v="0">Off</button></div></div>`)}
      <p class="hint">${AR ? (a===1 && b===n ? `اللعب ب${s.pt ? "الآية كاملة" : "السورة كاملة"} (${countLbl(s, n)}).` : a===b ? `اللعب ب${vName(s, a)} فقط.` : `اللعب ب${s.pt ? "المقاطع" : "الآيات"} ${a}–${b}.`) : a===1 && b===n ? `Playing with the whole ${s.pt ? "verse" : "surah"} (${n} ${U(s)}s).` : a===b ? `Playing with ${U(s)} ${a} only.` : `Playing with ${U(s)}s ${a}–${b}.`} Stars show your best score at this level.</p>
      <div class="ggrid">${GAMES.map(g=>`<button class="gtile" data-g="${g.id}"><div class="gi">${g.icon}</div><div class="gn">${T(g.name)}</div><div class="gd">${T(g.desc)}</div><div class="gb">${stars(g.id)}</div></button>`).join("")}</div>`;
    segOn("gdiff", G.diff); segOn("gpart", ms.part); segOn("gcount", G.count); segOn("gsound", G.sound ? 1 : 0);
    foldOpts("games", ()=>[({easy:"Easy", normal:"Normal", hard:"Hard"})[G.diff], a===1 && b===n ? "All" : a===b ? String(a) : `${a}–${b}`, G.count+" questions"].concat(G.sound ? [] : ["sound off"]).join(" · "));
    const segClick = (id, fn)=>{ const el = $("#"+id); if(el) el.onclick = e=>{ const x = e.target.closest("button"); if(!x) return; fn(x.dataset.v); saveS(); hub(); }; };
    segClick("gdiff", v=>{ G.diff = v; }); segClick("gcount", v=>{ G.count = +v; }); segClick("gsound", v=>{ G.sound = v === "1"; });
    segClick("gpart", v=>{ ms.part = v; });
    const fix = which => { ms.from = +$("#gfrom").value; ms.to = +$("#gto").value; if(ms.to < ms.from){ if(which==="from") ms.to = ms.from; else ms.from = ms.to; } hub(); };
    if($("#gfrom")){ $("#gfrom").onchange = ()=>fix("from"); $("#gto").onchange = ()=>fix("to"); }
    area.querySelectorAll(".gtile").forEach(t=>t.onclick = ()=>play(t.dataset.g));
  }
  const head = (g, sub)=>`<div class="ghead"><button class="btn ghost small" id="gback">← Games</button><div class="gtitle">${g.icon} ${T(g.name)}</div></div>${sub ? `<div class="gscore">${sub}</div>` : ""}`;
  const wireHead = ()=>{ $("#gback").onclick = hub; };
  function finish(g, score, total, note, pctFixed){
    stopAudio();
    const pct = pctFixed != null ? pctFixed : (total ? Math.round(score/total*100) : 0), st = pct >= 100 ? 3 : pct >= 60 ? 2 : 1;
    P.best = P.best || {}; const k = bestKey(g.id); if(!(P.best[k] >= pct)) P.best[k] = pct; saveP();
    area.innerHTML = head(g) + `<div class="gq"><div>${starsHTML(st, true)}</div>
      <h3 style="margin:6px 0">${note || (AR ? `أجبت عن ${score} من ${total} صحيحًا من أول محاولة!` : `You got ${score} of ${total} right the first time!`)}</h3>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px"><button class="btn big" id="again">Play again</button><button class="btn ghost big" id="gother">Other games</button></div></div>`;
    wireHead(); $("#again").onclick = ()=>play(g.id); $("#gother").onclick = hub;
    toast(st === 3 ? "Perfect! Masha'Allah! 🎉" : "Well done! 🎉", true);
    const [a, b] = span(); planNote(s.n, a, b, n);
  }
  // Wrong answers for verse i: never the same text as a right answer. On Hard they are the nearest verses.
  function distract(vs, i, k, bad){
    let pool = uniq(shuffle(vs.filter(j=>!bad.has(vt(j)))), vt);
    if(pool.length < k) pool = uniq(shuffle(ALL.filter(j=>!bad.has(vt(j)))), vt);
    if(G.diff === "hard") pool.sort((x,y)=>Math.abs(x-i)-Math.abs(y-i));
    return pool.slice(0, k);
  }
  // one multiple-choice question after another
  function runMC(g, qs){
    let qi = 0, score = 0;
    const ask = ()=>{
      if(qi >= qs.length) return finish(g, score, qs.length);
      const q = qs[qi]; let first = true;
      area.innerHTML = head(g, `Question ${qi+1} of ${qs.length} · ⭐ ${score}`) + `<div class="gq">
        <div class="hint">${T(q.ask)}</div>${q.prompt}
        <div class="${q.wordOpts ? "gwords" : ""}">${q.opts.map((o,j)=>`<button class="gopt ${q.optCls || "ar"}" data-j="${j}" data-ok="${o.ok?1:0}">${o.html}</button>`).join("")}</div>
        <button class="btn" id="gnext" style="margin-top:12px" hidden>${qi+1 < qs.length ? "Next" : "Finish"}</button></div>`;
      wireHead();
      const hear = ()=>{ stopAudio(); playKey(key(s.n, q.hear)).catch(()=>{}); };
      if($("#ghear")) $("#ghear").onclick = hear;
      if(q.auto) hear();
      area.querySelectorAll(".gopt").forEach(b=>b.onclick = ()=>{
        if(!$("#gnext").hidden) return;
        if(q.opts[+b.dataset.j].ok){ b.classList.add("ok"); if(first) score++; $("#gnext").hidden = false; if(q.onRight) q.onRight(); }
        else { first = false; shake(b); }
      });
      $("#gnext").onclick = ()=>{ stopAudio(); qi++; ask(); };
    };
    ask();
  }

  /* question makers */
  const mkSeq = dir => vs => take(vs.filter(i=>vs.includes(i+dir))).map(i=>{
    const r = i+dir, right = vt(r);
    const bad = new Set([right, vt(i), ...ALL.filter(j=>vt(j)===vt(i) && j+dir>=1 && j+dir<=n).map(j=>vt(j+dir))]);   // a repeated verse can have more than one right answer
    return {ask: dir > 0 ? "Which verse comes <b>after</b> this one?" : "Which verse comes <b>before</b> this one?",
      prompt:`<div class="ar big">${vt(i)}${G.diff==="hard" ? "" : " "+vMark(s, i)}</div><button class="mini" id="ghear" aria-label="Listen">${ICO.sound}</button>`, hear:i,
      opts: shuffle([{html:lead(r), ok:true}, ...distract(vs, r, nOpt()-1, bad).map(j=>({html:lead(j)}))]), onRight:()=>say(r)};
  });
  const mkListen = vs => take(uniq(vs, vt)).map(i=>({ask:"Listen. Which verse did you hear?",
    prompt:`<button class="speak" id="ghear" aria-label="Listen again">${ICO.sound}</button>`, hear:i, auto:true,
    opts: shuffle([{html:lead(i), ok:true}, ...distract(vs, i, nOpt()-1, new Set([vt(i)])).map(j=>({html:lead(j)}))])}));
  const cut = i => { const w = ws(i), k = Math.ceil(w.length/2); return [w.slice(0,k).join(" "), w.slice(k).join(" ")]; };
  const mkFinish = vs => { const two = i => ws(i).length >= 2;
    return take(vs.filter(two)).map(i=>{
      const [st, en] = cut(i), pick = src => uniq(shuffle(src.filter(j=>two(j) && cut(j)[1] !== en)), j=>cut(j)[1]);
      let pool = pick(vs); if(pool.length < nOpt()-1) pool = pick(ALL);
      if(G.diff === "hard") pool.sort((x,y)=>Math.abs(x-i)-Math.abs(y-i));
      return {ask:"How does this verse end?", prompt:`<div class="ar big" id="gline">${st} <span class="blank">&nbsp;</span></div>`,
        opts: shuffle([{html:en, ok:true}, ...pool.slice(0, nOpt()-1).map(j=>({html:cut(j)[1]}))]),
        onRight:()=>{ $("#gline").innerHTML = `${st} <span class="wd on">${en}</span> ${vMark(s, i)}`; say(i); }};
    }); };
  const mkWord = vs => { const spots = shuffle(vs.flatMap(i=>ws(i).map((_,j)=>[i,j]))), one = uniq(spots, p=>p[0]);
    const picks = one.concat(spots.filter(p=>!one.includes(p))).slice(0, G.count);   // a different verse each time, while there are enough verses
    const wordsOf = src => uniq(src.flatMap(i=>ws(i)), x=>x);
    return picks.map(([i, j])=>{
      const w = ws(i), right = w[j];
      let pool = shuffle(wordsOf(vs).filter(x=>x !== right)); if(pool.length < nOpt()-1) pool = shuffle(wordsOf(ALL).filter(x=>x !== right));
      if(G.diff === "hard") pool = uniq(shuffle(wordsOf([i-1,i,i+1].filter(x=>x>=1 && x<=n)).filter(x=>x !== right)).concat(pool), x=>x);
      const line = done => w.map((x,k)=>k===j ? (done ? `<span class="wd on">${x}</span>` : `<span class="blank">&nbsp;</span>`) : x).join(" ");
      return {ask:"Which word is missing?", prompt:`<div class="ar big" id="gline">${line(false)} ${vMark(s, i)}</div>`, wordOpts:true,
        opts: shuffle([{html:right, ok:true}, ...pool.slice(0, nOpt()-1).map(x=>({html:x}))]),
        onRight:()=>{ $("#gline").innerHTML = line(true)+" "+vMark(s, i); say(i); }};
    }); };
  const mkMean = vs => take(uniq(vs, vt)).map(i=>{
    const m = j => mean(s.v[j-1]), ds = uniq(distract(vs, i, nOpt()-1, new Set([vt(i)])).filter(j=>m(j) !== m(i)), m);
    return G.diff === "hard"
      ? {ask:"Which verse has this meaning?", prompt:`<div class="trbox gbox">${esc(m(i))}</div>`, opts: shuffle([{html:lead(i), ok:true}, ...ds.map(j=>({html:lead(j)}))]), onRight:()=>say(i)}
      : {ask:"What does this verse mean?", prompt:`<div class="ar big">${vt(i)} ${vMark(s, i)}</div><button class="mini" id="ghear" aria-label="Listen">${ICO.sound}</button>`, hear:i, optCls:"gen",
         opts: shuffle([{html:esc(m(i)), ok:true}, ...ds.map(j=>({html:esc(m(j))}))])};
  });
  const vocab = vs => uniq(vs.flatMap(i=>{ const g = s.v[i-1][4].split(";"); return ws(i).map((w,j)=>({w, g:g[j]||"", i, j:j+1})); }).filter(x=>x.g), x=>x.w);
  const mkVocab = vs => { const pool = vocab(vs), src = pool.length > nOpt() ? pool : vocab(ALL);
    return take(pool).map(x=>{
      const ds = uniq(shuffle(src.filter(y=>y.w !== x.w && y.g.toLowerCase() !== x.g.toLowerCase())), y=>y.g.toLowerCase()).slice(0, nOpt()-1);
      return G.diff === "hard"
        ? {ask:"Which word means this?", prompt:`<div class="trbox gbox">${esc(x.g)}</div>`, wordOpts:true, opts: shuffle([{html:x.w, ok:true}, ...ds.map(y=>({html:y.w}))]), onRight:()=>sayWord(x)}
        : {ask:"What does this word mean?", prompt:`<div class="ar bigword">${x.w}</div>`, optCls:"gen", opts: shuffle([{html:esc(x.g), ok:true}, ...ds.map(y=>({html:esc(y.g)}))]), onRight:()=>sayWord(x)};
    }); };

  /* games with their own boards */
  function playBuild(g, vs){
    const maxW = [4,6,9][lvl()], pool = take(vs.filter(i=>ws(i).length >= 2)); let qi = 0, score = 0;
    if(!pool.length) return tooFew();
    const ask = ()=>{
      if(qi >= pool.length) return finish(g, score, pool.length);
      const i = pool[qi], all = ws(i), want = all.slice(0, maxW), part = all.length > maxW; let pos = 0, slips = 0;
      let cards = shuffle(want.map((_,k)=>k)); if(cards.every((c,k)=>c===k)) cards.reverse();
      area.innerHTML = head(g, AR ? `${vName(s, qi+1)} من ${pool.length} · ⭐ ${score}` : `${Uc(s)} ${qi+1} of ${pool.length} · ⭐ ${score}`) + `<div class="gq">
        <div class="hint">${AR ? `اضغط الكلمات بالترتيب الصحيح${part ? " (هذه بداية آية طويلة)" : ""}.` : `Tap the words in the right order${part ? ` (this is the start of a long ${U(s)})` : ""}.`}</div>
        ${G.diff === "hard" ? "" : `<button class="mini" id="ghear" aria-label="Listen">${ICO.sound}</button>`}
        <div class="bline ar" id="gbl"></div>
        <div class="gwords" id="gws">${cards.map(k=>`<button class="gopt ar" data-k="${k}">${want[k]}</button>`).join("")}</div>
        <button class="btn" id="gnext" style="margin-top:12px" hidden>${qi+1 < pool.length ? "Next" : "Finish"}</button></div>`;
      wireHead(); if($("#ghear")) $("#ghear").onclick = ()=>{ stopAudio(); playKey(key(s.n, i)).catch(()=>{}); };
      $("#gws").onclick = e=>{ const b = e.target.closest(".gopt"); if(!b) return;
        if(want[+b.dataset.k] === want[pos]){
          b.remove(); $("#gbl").insertAdjacentHTML("beforeend", `<span>${want[pos]}</span> `); pos++;
          if(pos === want.length){ if(!slips) score++; $("#gbl").insertAdjacentHTML("beforeend", part ? "…" : vMark(s, i)); $("#gbl").classList.add("done"); $("#gnext").hidden = false; say(i); }
        } else { slips++; shake(b); } };
      $("#gnext").onclick = ()=>{ stopAudio(); qi++; ask(); };
    };
    ask();
  }
  function playOrder(g, vs){
    const k = Math.min([3,5,7][lvl()], vs.length), rounds = Math.max(1, Math.round(G.count/5)); let ri = 0, score = 0;
    if(k < 2) return tooFew();
    const round = ()=>{
      if(ri >= rounds) return finish(g, score, rounds, AR ? `أنهيت ${score} من ${rounds} بلا أخطاء!` : `You got ${score} of ${rounds} round${rounds===1?"":"s"} with no mistakes!`);
      const a = vs[Math.floor(Math.random()*(vs.length-k+1))], want = Array.from({length:k}, (_,j)=>a+j); let pos = 0, slips = 0;
      let cards = shuffle(want); if(cards.every((c,j)=>vt(c)===vt(want[j]))) cards.reverse();
      area.innerHTML = head(g, `Round ${ri+1} of ${rounds} · ⭐ ${score}`) + `<div class="gq">
        <div class="hint">${AR ? T(`اضغط الآيات بالترتيب الصحيح، ابتداءً من ${vName(s, a)}.`) : `Tap the ${U(s)}s in the right order, starting with ${U(s)} ${a}.`}</div>
        <div id="gplaced"></div><div id="gcards">${cards.map(i=>`<button class="gopt ar" data-i="${i}">${lead(i)}</button>`).join("")}</div>
        <button class="btn" id="gnext" style="margin-top:12px" hidden>${ri+1 < rounds ? "Next round" : "Finish"}</button></div>`;
      wireHead();
      $("#gcards").onclick = e=>{ const b = e.target.closest(".gopt"); if(!b) return; const need = want[pos];
        if(vt(+b.dataset.i) === vt(need)){
          b.remove(); pos++; $("#gplaced").insertAdjacentHTML("beforeend", `<div class="placed ar">${lead(need)} ${vMark(s, need)}</div>`);
          if(pos === want.length){ if(!slips) score++; $("#gnext").hidden = false; }
        } else { slips++; shake(b); } };
      $("#gnext").onclick = ()=>{ ri++; round(); };
    };
    round();
  }
  function playPairs(g, vs){
    const want = [4,6,8][lvl()], short = src => uniq(shuffle(vocab(src).filter(x=>x.g.length <= 22 && x.w.replace(/[^\u0621-\u064A\u0671]/g, "").length <= 7)), x=>x.g.toLowerCase());
    let pool = short(vs); if(pool.length < want) pool = short(ALL);
    const pairs = pool.slice(0, want); if(pairs.length < 2) return tooFew();
    const cards = shuffle(pairs.flatMap((p,k)=>[{k, t:"arw", html:p.w}, {k, t:"en", html:esc(p.g)}]));
    let open = [], found = 0, tries = 0, lock = false;
    area.innerHTML = head(g, `<span id="gtries">Tries: 0</span>`) + `<div class="gq"><div class="hint">Turn over two cards. Find each Arabic word and its meaning.</div>
      <div class="mgrid">${cards.map((_,j)=>`<button class="mcard" data-j="${j}" aria-label="Card ${j+1}">?</button>`).join("")}</div></div>`;
    wireHead();
    $(".mgrid", area).onclick = e=>{
      const b = e.target.closest(".mcard"); if(!b || lock || b.classList.contains("up")) return;
      const c = cards[+b.dataset.j]; b.classList.add("up", c.t); b.innerHTML = c.html; open.push([b, c]);
      if(open.length < 2) return;
      tries++; $("#gtries").textContent = "Tries: "+tries;
      const [[b1,c1],[b2,c2]] = open; open = [];
      if(c1.k === c2.k){
        b1.classList.add("done"); b2.classList.add("done"); found++; sayWord(pairs[c1.k]);
        if(found === pairs.length) setTimeout(()=>{ if(b1.isConnected) finish(g, pairs.length, tries, `You found all ${pairs.length} pairs in ${tries} tries!`, tries <= pairs.length*2 ? 100 : tries <= pairs.length*3 ? 70 : 40); }, 1100);
      } else { lock = true; setTimeout(()=>{ [b1,b2].forEach(x=>{ x.classList.remove("up","arw","en"); x.textContent = "?"; }); lock = false; }, 1000); }
    };
  }
  function play(id){
    const g = GAMES.find(x=>x.id===id), vs = V();
    const mk = {next:mkSeq(1), before:mkSeq(-1), listen:mkListen, finish:mkFinish, word:mkWord, mean:mkMean, vocab:mkVocab}[id];
    if(mk){ const qs = mk(vs).filter(q=>q.opts.length >= 2); if(!qs.length) return tooFew(); return runMC(g, qs); }
    ({build:playBuild, order:playOrder, pairs:playPairs})[id](g, vs);
  }
  hub();
};

/* ---------- boot ---------- */
window.addEventListener("hashchange", ()=>{
  const prev = state.surah+"-"+state.mode; fromHash();
  if(prev !== state.surah+"-"+state.mode){
    if(state.surah && prev.startsWith("null")) homeY = window.scrollY;
    stopAudio(); onStopHooks=[]; render(); window.scrollTo(0, state.surah ? 0 : homeY);
  }
});
fromHash(); render();
</script>
</body>
</html>
