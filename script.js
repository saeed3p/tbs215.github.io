// Hot Seat Lite
// Wrapped in a block so variables stay out of the global scope.
{
const $ = id => document.getElementById(id);
const EDITION = {key:"hotseat-lite", placeholders:true, maxTeams:2, maxWords:10, packName:""};
const DEFAULT_WORDS = ["Word 1","Word 2","Word 3","Word 4"];
const POINTS = [5,10,20];

// Each line is "word" or "word, points"
let words = [], wordPoints = {};
function parseList(lines){
  const ws = [], pts = {}, bad = [];
  for (const raw of lines) {
    const line = String(raw).trim();
    if (!line) continue;
    const m = line.match(/^(.*?)\s*,\s*(\d+)$/);
    const w = (m ? m[1] : line).trim();
    if (!w) continue;
    if (!ws.includes(w)) ws.push(w); // Drop duplicate words
    if (m && pts[w] == null) { // First entry for a word wins
      const n = parseInt(m[2], 10);
      if (POINTS.includes(n)) pts[w] = n; else bad.push(w); // Only 5, 10 or 20 allowed
    }
  }
  return {ws, pts, bad};
}
function useList(lines){ const p = parseList(lines); words = p.ws; wordPoints = p.pts; return p; }
function listText(){ return words.map(w => wordPoints[w] != null ? w + ", " + wordPoints[w] : w).join("\n"); }
useList(DEFAULT_WORDS);
try { const saved = JSON.parse(localStorage.getItem(EDITION.key + "-words")); if (Array.isArray(saved) && saved.length) useList(saved); } catch (e) {}

let roundLen = 120, time = roundLen, timerId = null, paused = true;
let teamCount = 2, scores = [0,0], awarded = false, current = null;
let randomOrder = true, allowRepeat = false, listPos = -1, fxOn = true;
try {
  const o = JSON.parse(localStorage.getItem(EDITION.key + "-options"));
  if (o) { fxOn = o.fxOn !== false; randomOrder = o.randomOrder !== false; allowRepeat = !!o.allowRepeat; if ([2,3,4].includes(o.teamCount) && o.teamCount <= EDITION.maxTeams) teamCount = o.teamCount; }
} catch (e) {}

const pad = n => String(n).padStart(2,"0");

// ---------- Inferno effects ----------
// Embers rise behind the game; sparks and confetti burst on top.
// Everything turns off for "reduced motion" users or with the Ember effects setting.
const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FX = (() => {
  const back = $("embers"), front = $("burst");
  const bctx = back.getContext("2d"), fctx = front.getContext("2d");
  let W = 0, H = 0, dpr = 1, embers = [], bits = [], running = false, frontRunning = false;
  function size(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    for (const c of [back, front]) { c.width = W * dpr; c.height = H * dpr; }
    bctx.setTransform(dpr,0,0,dpr,0,0); fctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const enabled = () => fxOn && !reduceMotion;
  function newEmber(anyY){
    return { x: Math.random() * W, y: anyY ? Math.random() * H : H + 10,
      r: 1 + Math.random() * 2.6, vy: 0.35 + Math.random() * 0.9, vx: (Math.random() - 0.5) * 0.3,
      life: 0, max: 240 + Math.random() * 360, hue: 18 + Math.random() * 28, sway: Math.random() * 6.28 };
  }
  function loopBack(){
    if (!enabled() || document.hidden) { running = false; bctx.clearRect(0,0,W,H); return; }
    const hot = document.body.classList.contains("lastten");
    const target = hot ? 110 : 60, speed = hot ? 2.2 : 1;
    const firstFill = embers.length === 0;
    while (embers.length < target) embers.push(newEmber(firstFill)); // First batch fills the whole screen
    bctx.clearRect(0,0,W,H);
    bctx.globalCompositeOperation = "lighter";
    embers.forEach((e, i) => {
      e.life++; e.sway += 0.03;
      e.y -= e.vy * speed; e.x += e.vx + Math.sin(e.sway) * 0.35;
      const fade = Math.min(1, e.life / 40) * Math.max(0, 1 - e.life / e.max) * (0.6 + Math.random() * 0.4);
      const g = bctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
      g.addColorStop(0, `hsla(${e.hue + 20},100%,75%,${fade})`);
      g.addColorStop(0.4, `hsla(${e.hue},100%,55%,${fade * 0.6})`);
      g.addColorStop(1, "hsla(10,100%,40%,0)");
      bctx.fillStyle = g; bctx.beginPath(); bctx.arc(e.x, e.y, e.r * 4, 0, 6.283); bctx.fill();
      if (e.y < -20 || e.life > e.max) embers[i] = newEmber(false);
    });
    if (embers.length > target) embers.length = target;
    bctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(loopBack);
  }
  function startBack(){ if (enabled() && !running) { running = true; requestAnimationFrame(loopBack); } }
  function loopFront(){
    fctx.clearRect(0,0,W,H);
    bits = bits.filter(b => b.life < b.max);
    bits.forEach(b => {
      b.life++; b.vy += b.g; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.rot += b.vr;
      const a = Math.max(0, 1 - b.life / b.max);
      if (b.kind === "spark") {
        fctx.globalCompositeOperation = "lighter";
        fctx.strokeStyle = `hsla(${b.hue},100%,65%,${a})`; fctx.lineWidth = b.r;
        fctx.beginPath(); fctx.moveTo(b.x, b.y); fctx.lineTo(b.x - b.vx * 3, b.y - b.vy * 3); fctx.stroke();
      } else {
        fctx.globalCompositeOperation = "source-over";
        fctx.save(); fctx.translate(b.x, b.y); fctx.rotate(b.rot);
        fctx.fillStyle = b.color; fctx.globalAlpha = a; fctx.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); fctx.restore();
      }
    });
    fctx.globalCompositeOperation = "source-over";
    if (bits.length) requestAnimationFrame(loopFront); else frontRunning = false;
  }
  function kick(){ if (!frontRunning) { frontRunning = true; requestAnimationFrame(loopFront); } }
  function sparks(x, y, n, hue){
    if (!enabled()) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = 2 + Math.random() * 6;
      bits.push({ kind: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.12, r: 1.5 + Math.random() * 1.5,
        life: 0, max: 35 + Math.random() * 30, hue: hue + Math.random() * 25, rot: 0, vr: 0 });
    }
    kick();
  }
  function confetti(colors){
    if (!enabled()) return;
    for (let i = 0; i < 160; i++) {
      bits.push({ kind: "paper", x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 3, g: 0.03, r: 5 + Math.random() * 5, life: 0, max: 260 + Math.random() * 120,
        color: colors[i % colors.length], rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 0.25 });
    }
    kick();
  }
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", startBack);
  size(); startBack();
  return {
    refresh(){ size(); if (enabled()) startBack(); else { embers = []; bits = []; bctx.clearRect(0,0,W,H); fctx.clearRect(0,0,W,H); } },
    burstAt(el, hue){ const b = el.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + b.height / 2, 46, hue); },
    win(colors){
      const w = $("word").getBoundingClientRect();
      sparks(w.left + w.width / 2, w.top + w.height / 2, 120, 20);
      confetti(colors);
    }
  };
})();
const TEAM_COLORS = ["#4db5ff", "#ff5c7a", "#4ee08f", "#c38bff"];
const TEAM_HUES = [200, 345, 145, 270];
function ignite(){ const w = $("word"); w.classList.remove("ignite"); void w.offsetWidth; w.classList.add("ignite"); }
function showTime(){
  const t = Math.max(time,0);
  $("timer").textContent = pad(Math.floor(t/60)) + ":" + pad(t%60);
  $("timer").classList.toggle("low", t > 0 && t <= 10);
  document.body.classList.toggle("lastten", !paused && t > 0 && t <= 10); // Embers burn hotter
}
function setHidden(h){
  const wasHidden = $("word").classList.contains("hidden");
  $("word").classList.toggle("hidden", h);
  if (!h && wasHidden) ignite(); // Word bursts into flame as it appears
  $("hide-word").textContent = h ? "Show" : "Hide";
  $("hide-word").setAttribute("aria-pressed", String(!h));
}
function stopTimer(){
  clearInterval(timerId); timerId = null; paused = true;
  document.body.classList.remove("lastten");
  $("start-timer").textContent = "Start Countdown";
}
function startPause(){
  if (time <= 0 || gameOver) return;
  if (!paused) { stopTimer(); return; }
  paused = false;
  setHidden(false); // Word appears when the countdown starts
  $("start-timer").textContent = "Pause Countdown";
  timerId = setInterval(() => {
    time--; showTime();
    if (time <= 0) { stopTimer(); document.body.classList.add("timeup"); $("start-timer").disabled = true; }
  }, 1000);
}
function resetTimer(){
  stopTimer(); time = roundLen; showTime();
  setHidden(true); // New round: hide until Start
  document.body.classList.remove("timeup");
  $("start-timer").disabled = false;
}

function showScores(){
  scores.forEach((v,i) => { $("score-"+i).textContent = pad3(v); });
}
function pad3(n){ return String(n).padStart(3,"0"); }
// Builds the team panels: Teams 1 and 3 on the left, 2 and 4 on the right
function buildTeams(){
  const L = $("side-left"), R = $("side-right");
  L.innerHTML = ""; R.innerHTML = "";
  for (let i = 0; i < teamCount; i++) {
    const sec = document.createElement("section");
    sec.className = "team"; sec.dataset.t = i;
    sec.innerHTML = '<h2>TEAM ' + (i+1) + '</h2><div class="score" id="score-' + i + '" aria-live="polite">000</div>' +
      '<button type="button" class="award" id="award-' + i + '">+ Points</button>';
    sec.querySelector("button").addEventListener("click", () => award(i));
    (i % 2 === 0 ? L : R).appendChild(sec);
  }
  L.classList.toggle("stacked", L.children.length > 1);
  R.classList.toggle("stacked", R.children.length > 1);
  scores = new Array(teamCount).fill(0);
  showScores();
}
function setAwardButtons(off){ document.querySelectorAll(".award").forEach(b => b.disabled = off); }
function award(team){
  if (awarded || gameOver || team >= teamCount) return;
  const p = parseInt($("points").textContent,10);
  scores[team] += p; awarded = true; showScores();
  setAwardButtons(true);
  $("awarded").textContent = "+" + p + " to Team " + (team+1);
  const el = document.querySelector('.team[data-t="' + team + '"]');
  el.classList.remove("lead"); void el.offsetWidth; el.classList.add("lead");
  FX.burstAt($("score-" + team), TEAM_HUES[team]);
  if (!allowRepeat) {
    scored.add(current);
    showProgress();
    if (scored.size >= words.length) endGame();
  }
}
function nextWord(){
  if (gameOver) return;
  document.body.classList.remove("timeup");
  if (time > 0) $("start-timer").disabled = false;
  const w = pickWord();
  current = w;
  $("word").textContent = w;
  setHidden(paused); // Hidden if the countdown isn't running
  $("points").textContent = wordPoints[w] != null ? wordPoints[w] : POINTS[Math.floor(Math.random()*POINTS.length)];
  awarded = false; $("awarded").textContent = "";
  setAwardButtons(false);
}
// When repeats are off, a word leaves the game once a team scores on it.
// Skipped words (no points given) come back later.
let scored = new Set(), gameOver = false;
function pickWord(){
  const pool = allowRepeat ? words : words.filter(w => !scored.has(w));
  if (randomOrder) {
    const choices = pool.length > 1 ? pool.filter(w => w !== current) : pool;
    return choices[Math.floor(Math.random()*choices.length)];
  }
  // In list order: move forward to the next word still in play
  for (let step = 1; step <= words.length; step++) {
    const i = (listPos + step) % words.length;
    if (pool.includes(words[i]) && (words[i] !== current || pool.length === 1)) { listPos = i; return words[i]; }
  }
  return pool[0];
}
function showProgress(){
  $("progress").textContent = allowRepeat ? "" : "Words left: " + (words.length - scored.size) + " of " + words.length;
}
function endGame(){
  gameOver = true;
  stopTimer();
  $("start-timer").disabled = true;
  $("next-word").disabled = true;
  const top = Math.max(...scores);
  const winners = scores.map((v,i) => v === top ? i+1 : 0).filter(Boolean);
  $("word").textContent = winners.length === 1 ? "Team " + winners[0] + " Wins!" : "Tie Game!";
  $("word").classList.add("winner");
  setHidden(false);
  ignite();
  FX.win(winners.length === 1 ? [TEAM_COLORS[winners[0]-1], "#ffd23f", "#ff7a1a", "#ffffff"] : ["#ffd23f", "#ff7a1a", "#ff2d3d", "#ffffff"]);
  document.body.classList.remove("timeup");
  $("awarded").textContent = (winners.length > 1 ? "Tied: Teams " + winners.slice(0,-1).join(", ") + " and " + winners[winners.length-1] + ". " : "") + "All words scored. Press Play Again or New Game.";
}
function restartWords(){
  scored = new Set(); listPos = -1; current = null; gameOver = false;
  $("word").classList.remove("winner");
  $("next-word").disabled = false;
  showProgress();
}
function saveOptions(){
  try { localStorage.setItem(EDITION.key + "-options", JSON.stringify({randomOrder, allowRepeat, teamCount, fxOn})); } catch (e) {}
}
// New Game button: clear scores, timer and bring back the placeholder words.
// keepWords is used when only the number of teams changes.
function newGame(keepWords){
  scores = new Array(teamCount).fill(0); showScores(); resetTimer();
  if (keepWords !== true) {
    useList(DEFAULT_WORDS);
    saveWords(); renderWords();
    $("list-msg").textContent = EDITION.placeholders ? "New game. Add your words to replace Word 1 to Word 4." : "New game with the " + EDITION.packName + " words.";
  }
  restartWords(); nextWord();
}
function toggleHide(){ setHidden(!$("word").classList.contains("hidden")); }

// ---------- Word editor ----------
const PT_CHOICES = ["5","10","20","r"];
function makeSeg(selected, onPick, label){
  const g = document.createElement("div");
  g.className = "seg"; g.setAttribute("role","group"); g.setAttribute("aria-label", label);
  for (const v of PT_CHOICES) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.v = v; b.textContent = v === "r" ? "Random" : v;
    b.setAttribute("aria-pressed", String(v === selected));
    b.addEventListener("click", () => {
      g.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      onPick(v);
    });
    g.appendChild(b);
  }
  return g;
}
function saveWords(){
  try { localStorage.setItem(EDITION.key + "-words", JSON.stringify(listText().split("\n"))); } catch (e) {}
}
function setPoints(w, v){
  if (v === "r") delete wordPoints[w]; else wordPoints[w] = parseInt(v,10);
  saveWords();
  // If this word is on screen and not yet scored, update its points now
  if (w === current && !awarded && !gameOver) $("points").textContent = v === "r" ? $("points").textContent : v;
}
function renderWords(){
  const ul = $("word-items");
  ul.innerHTML = "";
  for (const w of words) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "wname"; name.textContent = w; // textContent keeps typed text safe
    const del = document.createElement("button");
    del.type = "button"; del.className = "del"; del.textContent = "\u00d7";
    del.setAttribute("aria-label", "Remove " + w);
    del.disabled = words.length <= 1;
    del.addEventListener("click", () => removeWord(w));
    li.append(name, makeSeg(wordPoints[w] != null ? String(wordPoints[w]) : "r", v => setPoints(w, v), "Points for " + w), del);
    ul.appendChild(li);
  }
  $("word-count").textContent = "(" + words.length + ")";
}
function removeWord(w){
  if (words.length <= 1) return;
  words = words.filter(x => x !== w);
  delete wordPoints[w];
  scored.delete(w);
  saveWords(); renderWords(); showProgress();
  $("list-msg").textContent = "Removed \u201c" + w + "\u201d.";
  if (!allowRepeat && !gameOver && scored.size > 0 && scored.size >= words.length) endGame();
}
let newPts = "r";
$("new-pts").replaceWith(makeSeg("r", v => { newPts = v; }, "Points for the new word"));
$("add-form").addEventListener("submit", e => {
  e.preventDefault();
  const w = $("new-word").value.trim().replace(/\s+/g, " ");
  if (!w) { $("list-msg").textContent = "Type a word first."; $("new-word").focus(); return; }
  if (words.includes(w)) { $("list-msg").textContent = "\u201c" + w + "\u201d is already in the list."; $("new-word").select(); return; }
  // First real word replaces the placeholder words (Word 1 to Word 4)
  const hadPlaceholders = EDITION.placeholders && words.some(x => DEFAULT_WORDS.includes(x));
  if (hadPlaceholders) {
    words = words.filter(x => !DEFAULT_WORDS.includes(x));
    for (const x of DEFAULT_WORDS) { delete wordPoints[x]; scored.delete(x); }
  }
  if (EDITION.maxWords && words.length >= EDITION.maxWords) {
    $("list-msg").textContent = "The Lite edition holds up to " + EDITION.maxWords + " words. The full version (payhip.com/KruSaeed) has no word limit.";
    return;
  }
  words.push(w);
  if (newPts !== "r") wordPoints[w] = parseInt(newPts,10);
  saveWords(); renderWords(); showProgress();
  if (hadPlaceholders) { restartWords(); nextWord(); } // Put a real word on screen
  $("list-msg").textContent = "Added \u201c" + w + "\u201d (" + (newPts === "r" ? "Random" : newPts + " points") + ").";
  $("new-word").value = ""; $("new-word").focus();
  const ul = $("word-items"); ul.scrollTop = ul.scrollHeight;
});
renderWords();
$("opt-random").checked = randomOrder;
$("opt-repeat").checked = allowRepeat;
$("opt-fx").checked = fxOn;
$("opt-fx").addEventListener("change", e => { fxOn = e.target.checked; saveOptions(); FX.refresh(); });
$("opt-random").addEventListener("change", e => { randomOrder = e.target.checked; saveOptions(); restartWords(); });
$("opt-repeat").addEventListener("change", e => { allowRepeat = e.target.checked; saveOptions(); restartWords(); });
$("team-count").value = String(teamCount);
$("team-count").addEventListener("change", e => { teamCount = Math.min(parseInt(e.target.value,10), EDITION.maxTeams); e.target.value = String(teamCount); saveOptions(); buildTeams(); newGame(true); });
$("round-len").addEventListener("change", e => { roundLen = parseInt(e.target.value,10); resetTimer(); });

$("start-timer").addEventListener("click", startPause);
$("reset-timer").addEventListener("click", resetTimer);
$("next-word").addEventListener("click", nextWord);
$("new-game").addEventListener("click", () => newGame());
$("play-again").addEventListener("click", () => {
  newGame(true); // Same words, fresh scores and timer
  $("list-msg").textContent = "Play again with the same " + words.length + " words.";
});
$("hide-word").addEventListener("click", toggleHide);

// How to Play panel
let lastFocus = null;
function openHelp(){ lastFocus = document.activeElement; $("help").hidden = false; $("close-help").focus(); }
function closeHelp(){ $("help").hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
$("open-help").addEventListener("click", openHelp);
$("close-help").addEventListener("click", closeHelp);
$("close-help-2").addEventListener("click", closeHelp);
$("help").addEventListener("click", e => { if (e.target === $("help")) closeHelp(); });

document.addEventListener("keydown", e => {
  if (!$("help").hidden) { if (e.key === "Escape") closeHelp(); return; } // Game keys off while reading
  if (e.target.closest && e.target.closest("textarea, select, input")) return;
  if (e.code === "Space") { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); startPause(); }
  else if (e.key === "n" || e.key === "N" || e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); nextWord(); }
  else if (e.key === "h" || e.key === "H") toggleHide();
  else if (["1","2","3","4"].includes(e.key)) award(parseInt(e.key,10) - 1);
});

buildTeams(); showTime();
restartWords(); nextWord(); // First word, hidden until Start
}
