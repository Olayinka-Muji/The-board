{
/* ---------- Settings: change these ---------- */
// The board's WhatsApp number, digits only with the country code, e.g. "2348012345678":
const WHATSAPP = "";
// Put the address that should receive contact messages here:
const CONTACT_EMAIL = "";
// Home moves at PACE times the scroll: lower = slower (1 would be normal speed).
// Page and board are placed together from one smoothed value, so nothing can jerk or overshoot.
const PACE = .5;

const $ = id => document.getElementById(id);

const setHome = on => {
  document.documentElement.classList.toggle("home", on);
  for (const id of ["started","what","people","who","text","chalk","list","names","wall"]) $(id).hidden = !on;
  on ? $("stage").append($("motion")) : $("stage").after($("motion"));
};

/* ---------- Photo gallery ---------- */
// The photos sit in the block just above this script. WALL: the eight shown on the wall, in order (1 = first photo).
const PHOTOS = self.BOARD_PHOTOS || [];
const WALL = [1, 9, 4, 12, 6, 16, 17, 18];
const tile = n => {
  const p = PHOTOS[n-1], el = document.createElement("button"), img = new Image();
  el.className = "tile"; el.type = "button"; el.setAttribute("aria-label", "Open photo: " + p.alt);
  img.alt = ""; img.draggable = false; img.decoding = "async"; img.style.objectPosition = p.pos || "50% 50%"; img.src = p.src;
  el.append(img); el.onclick = () => openPhoto(n, el.closest("#crowd") ? CROWD : WALL);
  return el;
};
const column = (kind, ...tiles) => { const el = document.createElement("div"); el.className = kind; el.append(...tiles); return el; };
const place1 = document.createElement("div"), place2 = document.createElement("div"), label = document.createElement("div"), all = document.createElement("button");
place1.className = place2.className = "slot"; label.className = "tile label"; label.textContent = "our boards";
all.className = "tile label"; all.type = "button"; all.textContent = `see all ${WALL.length}`;
// First column: title and the board. Then tall, pair, tall, pair, pair. Last column: "see all" and the board again.
const slides = [column("home", label, place1)], rest = WALL.map(tile);
for (const n of [1, 2, 1, 2, 2]) slides.push(column(n === 1 ? "one" : "two", ...rest.splice(0, n)));
slides.push(column("home", all, place2));
$("photos").append(...slides);

/* ---------- People with the board ---------- */
// Two comments people posted with a photo of the board, word for word
const QUOTES = {q1: "Whoever set up this black board, you have my heart!", q2: "And stealing The Board was on someone To-Do List!"};
// The photos in this second gallery, read from the data-p lists in index.html
const CROWD = [...document.querySelectorAll("#crowd [data-p]")].flatMap(box => box.dataset.p.split(" ")).filter(k => !QUOTES[k]).map(Number);
for (const box of document.querySelectorAll("#crowd [data-p]")) for (const k of box.dataset.p.split(" ")) {
  if (!QUOTES[k]) { const t = tile(+k); if (k === "24" || k === "27") t.classList.add("low"); box.append(t); continue; }
  const q = document.createElement("blockquote"), by = document.createElement("small");
  q.className = "tile quote" + (k === "q1" ? " hot" : ""); q.textContent = `\u201c${QUOTES[k]}\u201d`; by.textContent = "on whatsapp status"; q.append(by); box.append(q);
}
const crowd = [...document.querySelectorAll("#crowd .tile")];

/* ---------- The photo viewer: shows only the photos of the gallery it was opened from ---------- */
const album = $("album"), big = $("big");
let open1 = 0, fromWall = false, set = [];
const fill = nums => {   // nums: photo numbers, 1 = first photo
  if (set === nums) return;
  set = nums;
  $("grid").replaceChildren(...nums.map((n, k) => {
    const p = PHOTOS[n-1], b = document.createElement("button"), img = new Image(p.w, p.h);
    b.type = "button"; img.alt = p.alt; img.loading = "lazy"; img.decoding = "async"; img.src = p.src;
    b.append(img); b.onclick = () => { fromWall = false; showPhoto(k); };
    return b;
  }));
};
const showPhoto = k => {
  open1 = (k+set.length)%set.length;
  const p = PHOTOS[set[open1]-1], img = big.querySelector("img");
  img.src = p.src; img.alt = p.alt; big.querySelector("span").textContent = `${open1+1} / ${set.length}`;
  album.classList.add("one-up");
};
const openPhoto = (n, nums) => { fromWall = true; fill(nums); if (!album.open) album.showModal(); showPhoto(nums.indexOf(n)); };
const back = () => fromWall ? album.close() : album.classList.remove("one-up");
all.onclick = () => { fromWall = false; fill(WALL); album.classList.remove("one-up"); album.showModal(); album.scrollTop = 0; };
$("shut").onclick = e => { album.close(); if (e.detail) document.activeElement?.blur(); };   // no focus ring after a tap or click
$("tiny").onclick = () => { fromWall = false; album.classList.remove("one-up"); };
$("before").onclick = () => showPhoto(open1-1);
$("after").onclick = () => showPhoto(open1+1);
album.addEventListener("cancel", e => { if (album.classList.contains("one-up") && !fromWall) { e.preventDefault(); back(); } });
album.addEventListener("keydown", e => { const d = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (d && album.classList.contains("one-up")) showPhoto(open1+d); });
{ let x0 = null;
  big.addEventListener("touchstart", e => x0 = e.touches.length === 1 ? e.touches[0].clientX : null, {passive:true});
  big.addEventListener("touchend", e => { if (x0 === null) return; const d = e.changedTouches[0].clientX-x0; if (Math.abs(d) > 45) showPhoto(open1+(d < 0 ? 1 : -1)); x0 = null; }, {passive:true}); }

/* ---------- Pages ---------- */
const titles = {home:"Welcome on board", about:"About us", contact:"Contact us"};
const show = () => {
  const v = titles[location.hash.slice(1)] ? location.hash.slice(1) : "home";
  $("title").textContent = titles[v];
  setHome(v === "home");
  for (const n of ["about","contact"]) $("v-"+n).hidden = n !== v;
  document.querySelectorAll("nav a").forEach(a =>
    a.hash === "#"+v ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
};
const root = document.documentElement;
const menu = open => {
  root.classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  $("menu").setAttribute("aria-label", open ? "Close menu" : "Menu");
};
$("menu").onclick = () => { const open = !root.classList.contains("open"); if (open) { scrollTo(0,0); travel(true); } menu(open); };
$("nav").onclick = e => { if (e.target.closest("a")) menu(false); };
addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
matchMedia("(max-width:700px)").addEventListener("change", () => menu(false));
addEventListener("hashchange", () => { show(); scrollTo(0,0); });
show();

/* ---------- Tilt ---------- */
const MAX = matchMedia("(prefers-reduced-motion:reduce)").matches ? 2 : 8; // degrees: raise or lower the 8 to change the tilt
const stage = $("stage"), board = $("board"), light = document.querySelector("#light i");
const clamp = n => Math.max(-1, Math.min(1, n));
// The journey: the page scrolls until the whole board is on screen, and waits while the board grows to
// this size (less if the window has no room). Then, section after section, the board rides down over the
// words and uncovers them, lands under the next heading, and the page waits while it is written on.
const BIGGER = innerWidth > 700 ? 1.15 : 1.07;
// The first board, under "Welcome on board", shrinks to FIRST times its size when you start scrolling: lower = smaller
const FIRST = innerWidth > 700 ? .8 : .88;
const FOLLOW = 15, SPRING = FOLLOW*FOLLOW, DAMPING = 2*FOLLOW;   // lower FOLLOW = slower, softer glide
let at = 0, vel = 0, goal = 0, lastT = 0, lastMouse = null;
// The words are uncovered by the board: hidden below its top edge, blurred just above it, then sharp
let start = 0, longest = 0, pageTop = 0, total = 1, grown = 1, landed = 1, words = [], ends = [], whatEnd = 0, stops = [], mids = [];
// stops: y = where the board lands on the page, m = how far the page has moved when the board is in full view
const RIDE = () => innerHeight*(innerWidth > 700 ? .52 : .58);    // board's height on screen while it uncovers words
const sections = ["started","people","who","text"].map($), lands = [place1, ...document.querySelectorAll(".land")];   // the first landing is in the photo row
const list = [...document.querySelectorAll("#list li")], names = [...document.querySelectorAll("#names li")], wall = document.querySelector("#wall .item");
const problem = document.querySelector(".problem");
for (const el of document.querySelectorAll(".story h2, .story p:not(.problem), .problem s, .problem b")) {
  const rgb = getComputedStyle(el).color.match(/\d+/g).slice(0,3).join(",");
  el.innerHTML = el.textContent.split(/\s+/).map(w => `<span data-rgb="${rgb}">${w}</span>`).join(" ");
}
const measure = () => {
  const vh = innerHeight, rect = el => el.getBoundingClientRect();
  $("page").style.transform = stage.style.transform = "";
  const h = stage.offsetHeight, inset = parseFloat(getComputedStyle($("page")).marginTop);
  grown = Math.min(BIGGER, (vh-16)/h);
  landed = Math.min(grown, (vh - 2*inset - 40)/h);                // size at the very end: leaves room for the white border
  $("photos").style.transform = "";
  lands.forEach((el, i) => { if (i && !el.classList.contains("fit")) el.style.height = h*(i === lands.length-1 ? landed : grown) + "px"; });
  $("page").style.paddingBottom = Math.max(18, (vh - h*landed)/2 - inset) + "px";   // the page ends with the board in the middle
  const page = rect($("page"));
  pageTop = page.top;
  longest = Math.max(1, page.bottom + page.top - vh);             // how far the page itself has to move
  start = rect(stage).top;
  ends = sections.map(el => rect(el).bottom); whatEnd = rect($("what")).bottom;
  const c = Math.min(start, (vh - h*FIRST)/2);
  const inRow = place1.offsetHeight/h;                         // board's size when it is one of the photos
  stops = [{y: start, c, m: start-c, wait: vh*.28, s: FIRST}];
  lands.forEach((el, i) => {
    const y = rect(el).top, fits = el.classList.contains("fit"), s = !i ? inRow : fits ? el.offsetHeight/h : i === lands.length-1 ? landed : grown, fit = i ? (vh - h*s)/2 : (vh - rect($("gallery")).height)/2 + y - rect($("gallery")).top;   // in the wall: the whole wall is centred
    stops.push({y, c: fit, s, round: !i || fits, m: Math.min(longest, y-fit), wait: vh*(!i ? .32*(slides.length-1) + .12 : i === lands.length-1 ? .3 : .55)});
  });
  stops.forEach((p, i) => { p.brake = Math.min(vh*.12, i ? p.m - Math.max(stops[i-1].m, p.y - RIDE()) : p.m); p.brake = Math.max(0, p.brake); });
  const middle = rect(stage).left + rect(stage).width/2;
  mids = slides.map(el => { const r = rect(el); return r.left + r.width/2 - middle; });   // distance from the board's own centre line
  let lost = 0;
  stops.forEach(p => {                                            // brake, wait, set off again
    p.off = vh*.12;
    p.from = p.m - p.brake/2 + lost; p.still = p.from + p.brake; p.go = p.still + p.wait;
    lost += p.brake/2 + p.wait + p.off/2;
  });
  total = stops[stops.length-1].go;
  $("track").style.height = vh + total/PACE + "px";
  problem.y0 = rect(problem).top;
  words = [...document.querySelectorAll(".story span")].map(el => {
    const r = el.getClientRects()[0];
    return r ? {el, y: r.top + r.height*(1 + (r.left-page.left)/page.width), top: r.top, early: !!el.closest("#what .land ~ p"), stop: stops.findIndex((p, i) => i && p.y > r.top), was: -1, rgb: el.dataset.rgb, shown: innerWidth <= 700 && !!el.closest("#started h2")} : null;
  }).filter(Boolean);   // left to right along each line
  [label, ...slides.slice(1)].forEach((el, i) => words.push({el, stop: 1, was: -1, photo: true, late: Math.min(i, 3)*.15}));
  // people: tiles above the landing place are uncovered by the board, the rest appear as it lands
  const k = 1 + lands.findIndex(el => el.classList.contains("fit"));
  crowd.forEach((el, n) => { const r = rect(el); words.push({el, stop: k, was: -1, photo: true, late: (n%4)*.12, y: r.bottom <= stops[k].y+4 ? r.top + r.height*.5 : null}); });
};
const clamp01 = t => Math.max(0, Math.min(1, t));
const smooth = t => { t = clamp01(t); return t*t*(3-2*t); };
// How far the page has moved, with the waits taken out
const moved = () => {
  let m = at;
  for (const p of stops) {
    if (at <= p.from) break;
    const b = Math.min(at-p.from, p.brake), o = Math.max(0, Math.min(at-p.go, p.off));
    if (p.brake) m -= b*b/(2*p.brake);
    m -= Math.max(0, Math.min(at-p.still, p.wait)) + o - o*o/(2*p.off);
  }
  return Math.max(0, Math.min(longest, m));
};
// The stop the board is heading for, or waiting at
const target = () => { const i = stops.findIndex(p => at < p.go); return i < 0 ? stops.length-1 : i; };
// Where the board's top edge is on the page
const boardY = () => {
  const i = target(), m = moved();
  if (!i) return start;
  const a = stops[i-1], b = stops[i];
  return Math.min(b.y, m + a.c + (RIDE()-a.c)*smooth((m-a.m)/(innerHeight*1.1)));
};
// While travelling between sections the board shrinks to TRAVEL times its full size: raise it (up to 1) to shrink less
const TRAVEL = innerWidth > 700 ? .6 : .72;
const size = () => {
  const i = target(), m = moved(), vh = innerHeight;
  if (!i) return 1 + (FIRST-1)*smooth((at-stops[0].still)/(stops[0].wait*.8));
  const a = stops[i-1], b = stops[i], near = b.y - RIDE() - vh*.25;
  if (i === 1) return a.s + (b.s-a.s)*smooth((m-near)/(b.m-near));   // into the photo row
  // leaving a section it zooms out, travels small, and zooms back in as it lands
  const small = grown*TRAVEL, out = a.s + (small-a.s)*smooth((m-a.m)/(vh*.3));
  return out + (b.s-out)*smooth((m-near)/(b.m-near));
};
// Which photo is in the middle: 0 = the board, then the photos, then the board again
const spot = () => {
  const p = stops[1], last = slides.length-1;
  const f = clamp01(((at-p.still)/p.wait - .06)/.88)*last, k = Math.min(last-1, Math.floor(f));
  return k + (f-k)*.35 + smooth(f-k)*.65;                         // lingers a little on each one
};
const rowX = f => { const k = Math.min(slides.length-2, Math.floor(f)); return mids[k] + (mids[k+1]-mids[k])*(f-k); };
const reveal = () => {
  if (MAX < 3 || !document.documentElement.classList.contains("home")) return;
  const vh = innerHeight, band = vh*.3, i = target(), y = boardY(), m = moved();   // band: how long a word takes to come into focus
  const boost = i ? smooth((m - (stops[i].y - RIDE() - vh*.12))/(vh*.24))*(band+120) : 0;   // as it lands, the last lines become sharp too
  const after = i >= 2 && at >= stops[2].still;   // the board has landed in "What we do"
  for (const w of words) {
    let q = w.stop < i ? 1 :w.photo && w.y == null ? (i < w.stop ? 0 : Math.round(clamp01((m - (stops[w.stop].y-RIDE()))/(stops[w.stop].m - (stops[w.stop].y-RIDE()))*1.45 - w.late)*50)/50) : Math.round(clamp01((y + (w.stop === i ? boost : 0) - w.y)/band)*50)/50;
    // the words under the "What we do" board come into focus as they scroll into view, before the board moves on
    if (w.early && after) q = Math.max(q, Math.round(clamp01((vh*.94 - (w.top - m))/(vh*.16))*50)/50);
    if (w.shown) { if (w.was !== 1) { w.was = 1; w.el.style.color = `rgb(${w.rgb})`; w.el.style.textShadow = "none"; } continue; }
    if (q === w.was) continue;
    w.was = q;
    if (w.photo) { w.el.style.opacity = q; w.el.style.filter = q < 1 && q ? `blur(${(1-q)*14}px)` : ""; w.el.style.visibility = q ? "" : "hidden"; continue; }
    const sharp = Math.max(0, (q-.5)*2), haze = Math.min(1, q*1.5)*(1-sharp);
    w.el.style.color = `rgba(${w.rgb},${sharp})`;
    w.el.style.textShadow = haze ? `0 0 ${(1-q)*16+1}px rgba(${w.rgb},${haze})` : "none";
  }
};
const place = () => {
  const m = moved(), y = boardY(), vh = innerHeight, css = document.documentElement.classList;
  $("page").style.transform = m ? `translate3d(0,${-m}px,0)` : "";
  // In the photo row the board slides away with it on one side, and comes back at the other end
  const i = target(), g = stops[i];
  const soft = g.round ? smooth((m-(g.y-RIDE()-vh*.25))/(vh*.25)) : i && stops[i-1].round ? 1-smooth((m-stops[i-1].m)/(vh*.4)) : 0;
  board.style.setProperty("--soft", soft ? (soft/size()).toFixed(3) : 0);
  const f = spot(), x = rowX(f), side = f < (slides.length-1)/2 ? mids[0] : mids[mids.length-1];
  $("photos").style.transform = `translate3d(${-x}px,0,0)`;
  stage.style.transform = at > .05 ? `translate3d(${side-x}px,${y-start}px,0) scale(${size()})` : "";
  css.toggle("away", at > 4);
  // What is written on the board. n: which section the board is in; done: 0..1, half on the way down, half while the page waits
  const n = ends.findIndex(e => y < e - vh*.1), here = n < 0 ? ends.length-1 : n;
  const done = k => {
    if (here !== k || at < .05) return 0;
    const top = ends[k-1] - vh*.1, s = [0, 2, 4, 5][k], p = stops[s];
    return target() > s ? 1 : clamp01((y-top)/(p.y-top))*.5 + clamp01((at-p.still)/p.wait)*.5;
  };
  // the first message goes while the board is out of sight behind the photos, so it comes back blank
  css.toggle("written", at > stops[0].still + stops[0].wait*.5 && target() < 2 && f < (slides.length-1)/2);
  const d1 = done(1), d2 = done(2), d3 = done(3);
  list.forEach((el, i) => el.classList.toggle("on", d1 > [.25,.49,.56,.7][i] && y < whatEnd - vh*.1));
  names.forEach((el, i) => el.classList.toggle("on", d2 > [.3,.49,.62][i]));
  wall.classList.toggle("on", d3 > .35);
  css.toggle("bare", !css.contains("written") && !list.some(el => el.classList.contains("on")) && !names.some(el => el.classList.contains("on")) && !wall.classList.contains("on"));
  problem.classList.toggle("struck", y > problem.y0 + vh*.42 || i >= 2 && at >= stops[2].still && problem.y0 - m < vh*.76);
};
const travel = jump => {
  if (!document.documentElement.classList.contains("home")) { goal = at = vel = 0; $("page").style.cssText = stage.style.cssText = ""; return; }
  if (jump) measure();
  goal = Math.max(0, Math.min(total, scrollY*PACE));
  if (jump || MAX < 3) { at = goal; vel = 0; }
  if (jump) reveal();
  place();
  raf ||= requestAnimationFrame(frame);
};
let tx = 0, ty = 0, x = 0, y = 0, raf = 0;   // -1..1; right and down are positive
const frame = now => {
  const dt = Math.min(.033, (now-lastT)/1000 || .016); lastT = now;
  for (let i = 0; i < 4; i++) { vel += ((goal-at)*SPRING - vel*DAMPING)*dt/4; at += vel*dt/4; }
  x += (tx-x)*.12; y += (ty-y)*.12;
  const done = Math.abs(tx-x)+Math.abs(ty-y) < .001 && Math.abs(goal-at) < .1 && Math.abs(vel) < 3;
  if (done) { at = goal; vel = 0; }
  place();
  reveal();
  if (lastMouse && !done) point(lastMouse);
  board.style.transform = `rotateX(${-y*MAX}deg) rotateY(${x*MAX}deg)`;
  light.style.transform = `translate(${x*25}%,${y*25}%)`;
  raf = done ? 0 : requestAnimationFrame(frame);
};
const aim = (nx, ny) => {
  // Hold the board nearly still while someone is typing on it
  const k = board.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName) ? .15 : 1;
  tx = clamp(nx)*k; ty = clamp(ny)*k;
  raf ||= requestAnimationFrame(frame);
};

// Mouse or finger, only while it is on the board; elsewhere the board goes back to flat
const point = e => {
  const r = stage.getBoundingClientRect();
  const nx = (e.clientX-r.left)/r.width*2-1, t = Math.max(r.top,0), b = Math.min(r.bottom,innerHeight), ny = (e.clientY-t)/(b-t)*2-1;
  Math.abs(nx) <= 1 && Math.abs(ny) <= 1 ? aim(nx, ny) : aim(0, 0);
};
addEventListener("pointermove", e => { lastMouse = e.pointerType === "mouse" ? {clientX:e.clientX, clientY:e.clientY} : null; point(e); });
addEventListener("scroll", () => { travel(); if (lastMouse) point(lastMouse); }, {passive:true});
let width = innerWidth;   // a phone's address bar changes only the height: ignore that
addEventListener("resize", () => { if (innerWidth !== width || matchMedia("(pointer:fine)").matches) { width = innerWidth; travel(true); } });
addEventListener("hashchange", () => travel(true));
addEventListener("load", () => travel(true));
document.fonts?.ready.then(() => travel(true));
travel(true);
document.documentElement.addEventListener("pointerleave", () => { lastMouse = null; aim(0,0); });
for (const t of ["pointerup","pointercancel"]) addEventListener(t, e => { if (e.pointerType !== "mouse") aim(0,0); });

// Phone movement, measured from however the phone is being held
let base = null, live = false;
const RANGE = 25; // degrees of phone movement for a full tilt
const turn = e => {
  if (e.beta == null || e.gamma == null) return;
  if (!live) { live = true; $("motion").hidden = true; }
  const d = Math.PI/180, b = e.beta*d, g = e.gamma*d;
  const roll = Math.asin(Math.cos(b)*Math.sin(g))/d;
  const pitch = Math.atan2(Math.sin(b), Math.cos(b)*Math.cos(g))/d;
  base ||= {roll, pitch};
  const wrap = a => ((a+540)%360)-180;
  let dx = roll-base.roll, dy = wrap(pitch-base.pitch);
  base.roll += dx*.002; base.pitch += dy*.002;   // slowly settle into a new hold
  const a = screen.orientation?.angle ?? ((window.orientation||0)+360)%360;
  if (a === 90) [dx,dy] = [dy,-dx]; else if (a === 270) [dx,dy] = [-dy,dx]; else if (a === 180) [dx,dy] = [-dx,-dy];
  aim(dx/RANGE, dy/RANGE);
};
addEventListener("orientationchange", () => base = null);
addEventListener("deviceorientation", turn);

let perms = null, state = "";
(async () => {
  try { perms = await window.claude?.use?.("permissions"); state = await perms?.state("motion") || ""; } catch {}
})();
if (matchMedia("(pointer:coarse)").matches) setTimeout(() => { if (!live) $("motion").hidden = false; }, 700);
$("enable").onclick = async () => {
  const no = () => { if (!live) $("say").textContent = "Phone movement isn't available here. Drag a finger across the board to tilt it."; };
  try {
    if (perms && state !== "granted") await perms.request(["motion"]);
    const asks = [window.DeviceOrientationEvent, window.DeviceMotionEvent].filter(E => E?.requestPermission).map(E => E.requestPermission());
    if ((await Promise.all(asks)).includes("denied")) return no();
    base = null; setTimeout(no, 1500);
  } catch { no(); }
};

/* ---------- Photo row controls: they move the scroll ---------- */
const flip = d => {
  const p = stops[1], last = slides.length-1, k = Math.max(0, Math.min(last, Math.round(spot()) + d));
  scrollTo({top: (p.still + (k/last*.88 + .06)*p.wait)/PACE, behavior: MAX < 3 ? "auto" : "smooth"});
};
$("gallery").onkeydown = e => { const d = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (d) { e.preventDefault(); flip(d); } };
let swipe = null;
for (const el of [$("gallery"), stage]) {
  el.addEventListener("touchstart", e => swipe = [e.touches[0].clientX, e.touches[0].clientY], {passive:true});
  el.addEventListener("touchend", e => {
    if (!swipe || target() !== 1 || at < stops[1].still) return;
    const dx = e.changedTouches[0].clientX-swipe[0], dy = e.changedTouches[0].clientY-swipe[1];
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)*1.5) flip(dx < 0 ? 1 : -1);
  }, {passive:true});
}

/* ---------- Text the board ---------- */
$("wall").onsubmit = e => {
  e.preventDefault();
  if (!WHATSAPP) { $("wallsay").textContent = "The board's WhatsApp number isn't set up yet, so nothing was sent."; return; }
  const a = document.createElement("a");
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent($("idea").value)}`; a.target = "_blank"; a.rel = "noopener"; a.click();
  $("wallsay").textContent = "Press send in WhatsApp to finish.";
};

/* ---------- Contact form ---------- */
$("form").onsubmit = e => {
  e.preventDefault();
  if (!CONTACT_EMAIL) { $("status").textContent = "This form isn't connected to an inbox yet, so nothing was sent."; return; }
  const body = `${$("message").value}\n\n${$("name").value}\n${$("email").value}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Message from "+$("name").value)}&body=${encodeURIComponent(body)}`;
  $("status").textContent = `Finish sending in your email app, or write to ${CONTACT_EMAIL}.`;
};
const VISITS = "https://xdydlsdbcruwqsezmsvr.supabase.co/rest/v1/", VISITS_KEY = "sb_publishable_99pl9Z5YulY4EccejAeDKg_-DVi97Cj";
/* ---------- Visits: counted once per browser session, with a random id kept in this browser (no names, no IP) ---------- */
try {
  if (!window.claude && !sessionStorage.getItem("board-visit")) {
    sessionStorage.setItem("board-visit", "1");
    let who = localStorage.getItem("board-visitor");
    if (!who) { who = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); localStorage.setItem("board-visitor", who); }
    fetch(VISITS + "board_visits", {method:"POST", headers:{apikey:VISITS_KEY, "Content-Type":"application/json", Prefer:"return=minimal"}, body:JSON.stringify({page:"site", visitor:who}), keepalive:true}).catch(() => {});
  }
} catch {}

const ids = ["name","email","message","idea"], hot = window.claude?.hot;
hot?.snapshot?.(() => Object.fromEntries(ids.map(i => [i, $(i).value])));
hot?.ready?.(d => ids.forEach(i => { if (d?.[i]) $(i).value = d[i]; }));
}
