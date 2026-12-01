import { STORE, PRODUCTS, LOOKS } from "./data.js?v=8";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FRONT = "assets/camisas2/front.webp";
const ROM = ["I", "II", "III", "IV", "V", "VI"];

/* ===== Abertura: camiseta real girando com a rolagem ===== */
const N = 180, frames = new Array(N);
const cv = $("#seq"), ctx = cv.getContext("2d"), hero = $("#topo"), caps = $$(".cap");
let want = 0, shown = -1, capIdx = 0, W = 0, H = 0;
function load(i) { if (frames[i]) return; const im = new Image(); im.decoding = "async"; im.src = `assets/giro5/${String(i).padStart(3, "0")}.webp`; frames[i] = im; im.onload = () => { if (Math.abs(i - want) < 3) draw(); }; }
load(0); // primeiro quadro na hora; o resto em ordem, sem travar a página
let next = 1; (function more() { for (let k = 0; k < 6 && next < N; k++) load(next++); if (next < N) setTimeout(more, 60); })();

function size() {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); shown = -1; draw();
}
function pick(i) { for (let d = 0; d < N; d++) { for (const j of [i - d, i + d]) if (j >= 0 && j < N && frames[j] && frames[j].complete && frames[j].naturalWidth) return frames[j]; } return null; }
function draw() {
  const im = pick(want); if (!im) return;
  ctx.clearRect(0, 0, W, H); ctx.imageSmoothingQuality = "high";
  const mobile = W / H < .8, ar = im.naturalWidth / im.naturalHeight;
  let w, h, x, y;
  if (mobile) { w = Math.max(W, H * ar); h = w / ar; x = (W - w) / 2; y = Math.min(0, (H - h) * .35); }
  else { h = H; w = h * ar; x = W * .64 - w / 2; y = 0; }
  ctx.drawImage(im, x, y, w, h);
  if (!mobile) { // bordas do quadro somem no fundo, sem "caixa" em volta da camiseta
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.1, "#000"); g.addColorStop(.9, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
  }
  shown = want;
}
function onScroll() {
  const p = clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  want = Math.round(p * (N - 1));
  if (want !== shown) draw();
  const t = p * 12, ci = t < 1.45 ? 0 : t < 2.9 ? 1 : t < 5.2 ? 2 : t < 6.95 ? 3 : t < 9.7 ? 4 : 5;
  if (ci !== capIdx) { caps[capIdx].classList.remove("on"); caps[ci].classList.add("on"); capIdx = ci; $("#specNum").textContent = `${ROM[ci]} / VI`; }
  $("#barFill").style.transform = `scaleX(${p})`;
  if (!reduce) $("#word").style.transform = `translateX(${(.5 - p) * 40}%)`;
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => { size(); onScroll(); });
size(); onScroll();

/* ===== Catálogo: anel 3D que gira com a rolagem ===== */
const ROMAN = ["I", "II", "III", "IV"];
const titleOf = p => { const [a, ...b] = p.name.split(" "); return b.length ? `${a} <em>${b.join(" ")}</em>` : `<em>${a}</em>`; };
$("#plates").innerHTML = PRODUCTS.map(p => `<li><a href="#colecao" data-look="${p.id}">${p.n} ${p.name}: ${p.theme}</a></li>`).join("");
$("#ring").innerHTML = PRODUCTS.map((p, i) => `<a class="face" style="--i:${i}" href="#colecao" data-look="${p.id}" data-cursor="Montar" tabindex="-1" aria-hidden="true">
  <img src="${p.back}" alt="" loading="lazy" width="1100" height="1400"><b>${ROMAN[i]}</b><i>INV. Nº ${p.n}</i></a>`).join("");
const cat = $("#catalogo"), faces = $$(".face"); let ringOn = -1;
function ringInfo(i) {
  if (i === ringOn) return; ringOn = i; const p = PRODUCTS[i];
  faces.forEach((f, j) => f.classList.toggle("on", j === i));
  $("#ringIdx").textContent = `Sala ${ROMAN[i]}`;
  $("#ringInfo").innerHTML = `<div class="ringdots">${PRODUCTS.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>
    <h3>${titleOf(p)}</h3><p>${p.theme}</p><a class="go ul" href="#colecao" data-look="${p.id}">Montar esta peça →</a>`;
}
function ringScroll() {
  const r = cat.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
  const deg = reduce ? 0 : -p * 270; $("#ring").style.setProperty("--ry", `${deg}deg`);
  ringInfo(Math.min(3, Math.round(p * 3)));
}
addEventListener("scroll", ringScroll, { passive: true }); ringScroll();

/* leva a escolha para o provador */
const frame = $("#studioFrame");
document.addEventListener("click", e => {
  const a = e.target.closest("[data-look]"); if (!a) return;
  const send = () => frame.contentWindow && frame.contentWindow.postMessage({ look: a.dataset.look }, "*");
  if (frame.getAttribute("loading") === "lazy") { frame.removeAttribute("loading"); }
  send(); frame.addEventListener("load", send, { once: true }); setTimeout(send, 900);
});

/* ===== Letreiro fatiado: a metade de baixo desliza com a rolagem da própria seção ===== */
const slices = $$(".slice");
function slide() {
  if (reduce) return;
  for (const el of slices) {
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
    const p = clamp(1 - (r.top + r.height / 2) / innerHeight, 0, 1);
    el.style.setProperty("--s", `${(p - .5) * -8}vw`);
  }
}
addEventListener("scroll", slide, { passive: true }); slide();

/* ===== Cabeçalho claro sobre a pedra ===== */
const topEl = $("#top");
function headerTone() {
  const y = 34; let light = false;
  for (const s of $$(".stone")) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { light = true; break; } }
  topEl.classList.toggle("light", light);
  const heroEnd = hero.offsetTop + hero.offsetHeight - 40;
  topEl.classList.toggle("dim", !light && scrollY > heroEnd);
}
addEventListener("scroll", headerTone, { passive: true }); headerTone();

/* ===== Lookbook ===== */
const FIG = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
$("#lgrid").innerHTML = LOOKS.map((src, i) => `<figure data-fig="FIG. ${FIG[i]}"><img src="${src}" alt="Campanha Saeculum Æternvm, foto ${i + 1}" loading="lazy" width="960" height="960"></figure>`).join("");

/* ===== WhatsApp e horário ===== */
const wa = text => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
$$(".wa").forEach(a => a.href = wa("Olá, Saeculum! Vi o site e quero saber mais sobre a coleção Æternvm."));
{ const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
  const wd = p.find(x => x.type === "weekday").value, h = +p.find(x => x.type === "hour").value;
  $("#nowOpen").textContent = !["Sat", "Sun"].includes(wd) && h >= 9 && h < 18 ? "Aberta" : "Fechada"; }

import("./chat.js?v=8");

/* ===== Abertura: o nome sobe letra por letra enquanto o vídeo carrega ===== */
{ const intro = $("#intro");
  if (reduce || sessionStorage.getItem("sae-intro")) intro.classList.add("gone");
  else {
    document.documentElement.style.overflow = "hidden"; const t0 = performance.now();
    (function tick() { // no máximo ~1,4 s: o contador anda pelo tempo, os quadros carregam por trás
      const k = Math.min(1, (performance.now() - t0) / 1300), pct = Math.round((1 - Math.pow(1 - k, 2)) * 100);
      $("#introNum").textContent = String(pct).padStart(3, "0");
      if (k < 1) return requestAnimationFrame(tick);
      setTimeout(() => { intro.classList.add("out"); document.documentElement.style.overflow = ""; sessionStorage.setItem("sae-intro", 1); setTimeout(() => intro.classList.add("gone"), 1200); }, 120);
    })();
  }
}

/* ===== Giro 360: as fotos reais do manequim, arrastando ===== */
{ const M = 90, imgs = [], box = $("#spinbox"), c = $("#spin"), g = c.getContext("2d");
  let pos = 0, vel = 0, drag = null, seen = false, cw = 0, ch = 0;
  const get = i => { i = ((i % M) + M) % M; if (!imgs[i]) { const im = new Image(); im.src = `assets/giro360/${String(i).padStart(2, "0")}.webp`; im.onload = paint; imgs[i] = im; } return imgs[i]; };
  function fit() { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cw = r.width; ch = r.height; c.width = cw * d; c.height = ch * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }
  function paint() {
    const i = Math.round(pos), want = ((i % M) + M) % M; let im = get(want);
    if (!im.complete || !im.naturalWidth) { for (let k = 1; k < M; k++) { const j = imgs[(want + k) % M]; if (j && j.complete && j.naturalWidth) { im = j; break; } } }
    if (!im.complete || !im.naturalWidth) return;
    g.clearRect(0, 0, cw, ch); const h = ch * 1.02, w = h * .5625; g.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    const rr = Math.min(w * .62, ch * .5), grd = g.createRadialGradient(cw / 2, ch * .5, rr * .55, cw / 2, ch * .5, rr); grd.addColorStop(0, "#000"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-in"; g.fillStyle = grd; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = "source-over";
    const deg = Math.round(want / M * 360); $("#deg").textContent = String(deg).padStart(3, "0") + "°"; box.setAttribute("aria-valuenow", deg);
    const a = want / M * Math.PI * 2; $("#orbDot").setAttribute("cx", 200 + Math.sin(a) * 196); $("#orbDot").setAttribute("cy", 40 + Math.cos(a) * 36);
  }
  function loop() { if (!drag) { vel *= .94; pos += vel + (seen && !reduce ? .12 : 0); } paint(); requestAnimationFrame(loop); }
  box.addEventListener("pointerdown", e => { drag = { x: e.clientX, p: pos, t: performance.now() }; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", e => { if (!drag) return; const np = drag.p - (e.clientX - drag.x) / 6; vel = np - pos; pos = np; });
  ["pointerup", "pointercancel"].forEach(t => box.addEventListener(t, () => { drag = null; }));
  box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { pos -= 3; e.preventDefault(); } if (e.key === "ArrowRight") { pos += 3; e.preventDefault(); } });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; for (let i = 0; i < M; i++) get(i); fit(); requestAnimationFrame(loop); } }, { rootMargin: "300px" }).observe(box);
  addEventListener("resize", fit);
}

/* ===== Manifesto: as palavras acendem com a rolagem ===== */
{ const big = $("#manBig");
  big.querySelectorAll("em").forEach(e => e.classList.add("w"));
  for (const n of [...big.childNodes]) if (n.nodeType === 3) {
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) f.append(t); else { const sp = document.createElement("span"); sp.className = "w"; sp.textContent = t; f.append(sp); } });
    n.replaceWith(f);
  }
  big.querySelectorAll(".chip").forEach(c => c.classList.add("w"));
  const ws = [...big.querySelectorAll(".w")];
  const lit = () => { const line = innerHeight * .72; ws.forEach(w => w.classList.toggle("lit", reduce || w.getBoundingClientRect().top < line)); };
  addEventListener("scroll", lit, { passive: true }); lit();
}

/* ===== Lookbook: cada foto se revela ao entrar, com leve profundidade ===== */
{ const figs = $$(".lgrid figure");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .2 });
  figs.forEach(f => io.observe(f));
  addEventListener("scroll", () => { if (reduce) return; for (const f of figs) { const r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; f.style.setProperty("--py", `${((r.top + r.height / 2) / innerHeight - .5) * -24}px`); } }, { passive: true });
}

/* ===== Loja: o arco se desenha com a rolagem ===== */
{ const path = $("#arch path"), len = Math.ceil(path.getTotalLength()), st = $("#loja");
  path.style.setProperty("--len", len);
  const draw = () => { const r = st.getBoundingClientRect(); path.style.setProperty("--draw", reduce ? 1 : clamp((innerHeight - r.top) / (innerHeight * 1.1))); };
  addEventListener("scroll", draw, { passive: true }); draw();
}

/* ===== Cursor que avisa o que dá para fazer (computador) ===== */
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
  const cu = $("#cursor"), tx = $("#cursorTxt"); let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("pointermove", e => { x = e.clientX; y = e.clientY;
    const t = e.target.closest("[data-cursor], #spinbox, .lgrid figure");
    const label = !t ? "" : t.id === "spinbox" ? "Girar" : t.dataset.cursor || "Ver";
    cu.classList.toggle("big", !!label); tx.textContent = label; });
  (function mv() { cx += (x - cx) * .2; cy += (y - cy) * .2; cu.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(mv); })();
}

/* quando o provador ocupa a tela, o cabeçalho e o chat do site saem da frente */
new IntersectionObserver(([e]) => document.body.classList.toggle("in-studio", e.intersectionRatio > .6), { threshold: [0, .6, 1] }).observe($("#studio"));
