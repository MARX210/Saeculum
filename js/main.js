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
function load(i) { if (frames[i]) return; const im = new Image(); im.decoding = "async"; im.src = `assets/giro7/${String(i).padStart(3, "0")}.webp`; frames[i] = im; im.onload = () => { if (Math.abs(i - want) < 3) draw(); }; }
// primeiro quadro na hora; o resto só depois dele, em lotes pequenos (celular tem poucas conexões)
let next = 1; function more() { let busy = 0; for (let i = 1; i < next; i++) if (!frames[i].complete) busy++;
  for (let k = busy; k < 4 && next < N; k++) load(next++); if (next < N) setTimeout(more, 90); }
load(0); frames[0].addEventListener("load", () => { draw(); more(); }); frames[0].addEventListener("error", () => setTimeout(more, 300));
// se por algum motivo o primeiro desenho falhar, tenta de novo até conseguir
(function retry() { if (shown < 0) { draw(); requestAnimationFrame(retry); } })();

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
  if (mobile) { h = H * .78; w = h * ar; x = (W - w) / 2; y = H * .03; } // fundo creme do quadro = fundo da página, não precisa cobrir
  else { // computador: camiseta abaixo do nome, sem encostar nas letras
    const top = parseFloat(getComputedStyle(document.querySelector(".spec")).top) || H * .34;
    h = Math.min(H * 1.06, (H - top) / .62); w = h * ar; x = W * .64 - w / 2; y = Math.max(top - h * .25, H - h * .9);
  }
  ctx.drawImage(im, x, y, w, h);
  if (!mobile) { // o fundo do quadro some no creme da página: nenhuma borda ou caixa
    // as laterais do quadro já têm a cor exata da página; só o alto e o pé precisam sumir
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.2, "#000"); g.addColorStop(.86, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
  }
  shown = want;
}
function onScroll() {
  const p = clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  want = Math.round(p * (N - 1));
  if (want !== shown) draw();
  const t = p * 12, ci = t < 1.45 ? 0 : t < 2.9 ? 1 : t < 5.2 ? 2 : t < 6.95 ? 3 : t < 9.7 ? 4 : 5;
  if (ci !== capIdx) { caps[capIdx].classList.remove("on"); caps[ci].classList.add("on"); capIdx = ci; $("#specNum").textContent = `0${ci + 1}/06`; }
  $("#barFill").style.transform = `scaleX(${p})`;
  if (!reduce) $("#word").style.transform = `translateX(${(.5 - p) * 6}%)`;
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
  // cada sala para de frente por um tempo; o giro acontece entre uma e outra
  const seg = p * 3, i = Math.min(2, Math.floor(seg)), f = seg - i, k = clamp((f - .28) / .44), e = k * k * (3 - 2 * k);
  const step = p >= 1 ? 3 : i + e, deg = reduce ? 0 : -step * 90;
  // cada cartão calcula sua própria posição em 3D (funciona igual no Safari do iPhone)
  const R = faces[0].offsetWidth * 1.05;
  faces.forEach((f, j) => {
    const a = (j * 90 + deg) * Math.PI / 180, c = Math.cos(a), x = Math.sin(a) * R, z = (c - 1) * R;
    f.style.transform = `perspective(1100px) translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(j * 90 + deg).toFixed(2)}deg)`;
    f.style.opacity = c < -.05 ? 0 : Math.min(1, (c + .05) * 2.2).toFixed(3);
    f.style.zIndex = Math.round((c + 1) * 10);
    f.style.visibility = c < -.05 ? "hidden" : "visible";
  });
  ringInfo(Math.min(3, Math.round(step)));
}
addEventListener("scroll", ringScroll, { passive: true }); addEventListener("resize", ringScroll); ringScroll();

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
  for (const s of $$(".stone, #topo")) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { light = true; break; } }
  topEl.classList.toggle("light", light);
  const heroEnd = hero.offsetTop + hero.offsetHeight - 40;
  topEl.classList.toggle("dim", !light && scrollY > heroEnd);
}
addEventListener("scroll", headerTone, { passive: true }); headerTone();

/* ===== Lookbook ===== */
const FIG = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
/* fotos do lookbook vivem no túnel 3D abaixo */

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
  let pos = 0, vel = 0, drag = null, seen = false, vis = false, cw = 0, ch = 0;
  const get = i => { i = ((i % M) + M) % M; if (!imgs[i]) { const im = new Image(); im.src = `assets/giro360/${String(i).padStart(2, "0")}.webp`; im.onload = paint; imgs[i] = im; } return imgs[i]; };
  function fit() { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cw = r.width; ch = r.height; c.width = cw * d; c.height = ch * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }
  function paint() {
    const i = Math.round(pos), want = ((i % M) + M) % M; let im = get(want);
    if (!im.complete || !im.naturalWidth) { for (let k = 1; k < M; k++) { const j = imgs[(want + k) % M]; if (j && j.complete && j.naturalWidth) { im = j; break; } } }
    if (!im.complete || !im.naturalWidth) return;
    g.clearRect(0, 0, cw, ch); const h = ch * 1.02, w = h * .5625; g.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    const rr = Math.min(w * .5, ch * .46), grd = g.createRadialGradient(cw / 2, ch * .5, rr * .5, cw / 2, ch * .5, rr); grd.addColorStop(0, "#000"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-in"; g.fillStyle = grd; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = "source-over";
    const deg = Math.round(want / M * 360); $("#deg").textContent = String(deg).padStart(3, "0") + "°"; box.setAttribute("aria-valuenow", deg);
    const a = want / M * Math.PI * 2; $("#orbDot").setAttribute("cx", 200 + Math.sin(a) * 196); $("#orbDot").setAttribute("cy", 40 + Math.cos(a) * 36);
  }
  function loop() { if (vis) { if (!drag) { vel *= .94; pos += vel + (!reduce ? .12 : 0); } paint(); } requestAnimationFrame(loop); }
  box.addEventListener("pointerdown", e => { drag = { x: e.clientX, p: pos, t: performance.now() }; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", e => { if (!drag) return; const np = drag.p - (e.clientX - drag.x) / 6; vel = np - pos; pos = np; });
  ["pointerup", "pointercancel"].forEach(t => box.addEventListener(t, () => { drag = null; }));
  box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { pos -= 3; e.preventDefault(); } if (e.key === "ArrowRight") { pos += 3; e.preventDefault(); } });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !seen) { seen = true; for (let i = 0; i < M; i++) get(i); fit(); requestAnimationFrame(loop); } }, { rootMargin: "1200px" }).observe(box);
  new ResizeObserver(() => seen && fit()).observe(box);
  addEventListener("resize", () => seen && fit());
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

/* ===== Lookbook: túnel 3D — a rolagem move a câmera para dentro das fotos ===== */
{ const cam = $("#tcam"), sec = $("#lookbook"), title = $(".ttitle"), GAP = 520;
  const POS = [[-.62,-.28],[.6,.22],[-.5,.32],[.55,-.3],[-.66,.05],[.62,.02],[-.42,-.36],[.48,.36],[0,0]];
  cam.innerHTML = LOOKS.map((src, i) => `<figure class="tph" data-fig="FIG. ${FIG[i]}"><img src="${src}" alt="Campanha Saeculum Æternvm, foto ${i + 1}" loading="lazy" width="960" height="960"></figure>`).join("");
  const ph = $$(".tph", cam); let mx = 0, my = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let tvis = false; new IntersectionObserver(([e]) => tvis = e.isIntersecting, { rootMargin: "200px" }).observe(sec);
  function frame() {
    const r = tvis ? sec.getBoundingClientRect() : null;
    if (r && !reduce) {
      const p = clamp(-r.top / (r.height - innerHeight)), depth = p * (GAP * (ph.length - 1) + 900) - 200;
      const W = innerWidth, H = innerHeight; let near = 0;
      ph.forEach((el, i) => {
        const z = depth - i * GAP - 600, [px, py] = POS[i];
        const op = z < -2600 ? 0 : z < -1800 ? (z + 2600) / 800 : z > 420 ? Math.max(0, 1 - (z - 420) / 260) : 1;
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(${px * W * .5}px,${py * H * .5}px,${z}px) rotateY(${-px * 18 + mx * 10}deg) rotateX(${py * 10 - my * 8}deg)`;
        if (z > -900 && z < 500) near = i;
      });
      title.style.opacity = clamp(1 - p * 9);
      $("#tfig").textContent = `Fig. ${FIG[near]}`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ===== Medidas: camiseta em WebGL que balança como tecido e muda de tamanho ===== */
{ const cv = $("#clothGl"), box = $("#cloth"), gl = cv.getContext("webgl", { premultipliedAlpha: false, antialias: true });
  const SRC = PRODUCTS.map(p => p.back); let cur = 1, tex = null, size = 1, target = 1, rot = 0, rv = 0, drag = null, t0 = performance.now(), visible = false;
  if (gl) try {
    const vs = `attribute vec2 a;uniform float t,ry,sc,asp;varying vec2 uv;varying float sh;
      void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);
        float w=sin(a.x*3.2+t*1.6)*.045+sin(a.y*4.1+t*1.1+a.x*1.7)*.035;
        float dx=cos(a.x*3.2+t*1.6)*.144+cos(a.y*4.1+t*1.1+a.x*1.7)*.06;
        sh=.82+dx*1.6;
        vec3 p=vec3(a.x*.78*sc,a.y*.78*1.2727*sc,w*sc);
        float c=cos(ry),s=sin(ry);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
        float w2=2.3-p.z;gl_Position=vec4(p.x*2.1/asp,p.y*2.1,0.0,w2);}`;
    const fs = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tx;varying vec2 uv;varying float sh;
      void main(){vec4 c=texture2D(tx,uv);if(c.a<.04)discard;gl_FragColor=vec4(c.rgb*sh,c.a);}`;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0;
    gl.useProgram(pr);
    const N = 48, M = 60, v = [], idx = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) v.push(i / N * 2 - 1, 1 - j / M * 2);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; idx.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), uT = U("t"), uR = U("ry"), uS = U("sc"), uA = U("asp");
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    function load(i) { const im = new Image(); im.onload = () => { tex = tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = SRC[i]; }
    load(cur);
    function fit() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; gl.viewport(0, 0, cv.width, cv.height); }
    function draw() {
      if (visible) {
        const t = reduce ? 0 : (performance.now() - t0) / 1000;
        if (!drag) { rv *= .95; rot += rv; rot += (Math.sin(t * .4) * .25 - rot) * .01; }
        size += (target - size) * .12;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (tex) { gl.uniform1f(uT, t); gl.uniform1f(uR, rot); gl.uniform1f(uS, size); gl.uniform1f(uA, cv.width / cv.height); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }
      }
      requestAnimationFrame(draw);
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) fit(); }).observe(box);
    addEventListener("resize", fit); requestAnimationFrame(draw);
    box.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; drag = { x: e.clientX, r: rot }; box.setPointerCapture(e.pointerId); });
    box.addEventListener("pointermove", e => { if (!drag) return; const nr = Math.max(-1.1, Math.min(1.1, drag.r + (e.clientX - drag.x) / 160)); rv = nr - rot; rot = nr; });
    ["pointerup", "pointercancel"].forEach(t => box.addEventListener(t, () => drag = null));
    $("#clothNext").onclick = () => { cur = (cur + 1) % SRC.length; load(cur); $("#clothName").textContent = PRODUCTS[cur].name; rv = .12; };
  } catch (e) { flat(); }
  function flat() { cv.style.display = "none"; const set = () => box.style.background = `center 42%/${78 * target}% no-repeat url(${SRC[cur]}),radial-gradient(70% 60% at 50% 45%,#2f2d2b,#1d1c1b)`; set();
    $("#clothNext").onclick = () => { cur = (cur + 1) % SRC.length; $("#clothName").textContent = PRODUCTS[cur].name; set(); }; box.dataset.flat = 1; box._set = set; }
  if (!gl) flat();
  const SCALE = { P: .86, M: .93, G: 1, GG: 1.07, XG: 1.14 };
  const rows = $$("#medidas tbody tr");
  function pick(sz) { target = SCALE[sz]; if (box._set) box._set(); $$(".sizepick button").forEach(b => b.classList.toggle("on", b.dataset.sz === sz)); rows.forEach(r => r.classList.toggle("hi", r.querySelector("th").textContent.trim() === sz)); }
  $$(".sizepick button").forEach(b => b.onclick = () => pick(b.dataset.sz)); pick("G");
  $("#clothName").textContent = PRODUCTS[cur].name;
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
    const t = e.target.closest("[data-cursor], #spinbox, .tph");
    const label = !t ? "" : t.id === "spinbox" ? "Girar" : t.dataset.cursor || "Ver";
    cu.classList.toggle("big", !!label); tx.textContent = label; });
  (function mv() { cx += (x - cx) * .2; cy += (y - cy) * .2; cu.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(mv); })();
}

/* quando o provador ocupa a tela, o cabeçalho e o chat do site saem da frente */
new IntersectionObserver(([e]) => document.body.classList.toggle("in-studio", e.intersectionRatio > .6), { threshold: [0, .6, 1] }).observe($("#studio"));
