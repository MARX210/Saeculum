import { STORE, PRODUCTS, FITS, SIZES, LOOKS } from "./data.js?v=8";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FRONT = "assets/camisas2/front.webp";
const PLUS = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const wa = text => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

/* ===== Cabeçalho: transparente sobre a foto, creme depois ===== */
{ const h = $("#hdr"), hero = $("#topo");
  const set = () => h.classList.toggle("solid", hero.getBoundingClientRect().bottom < h.offsetHeight + 4);
  addEventListener("scroll", set, { passive: true }); set(); }

/* ===== Menu lateral ===== */
{ const d = $("#drawer"), btn = $("#menuBtn"), scrim = document.createElement("div"); scrim.className = "scrim"; document.body.append(scrim);
  const open = v => { if (v) d.hidden = false; requestAnimationFrame(() => d.classList.toggle("open", v)); scrim.classList.toggle("on", v); btn.setAttribute("aria-expanded", v);
    document.documentElement.style.overflow = v ? "hidden" : ""; if (v) setTimeout(() => $("#menuClose").focus(), 50); else { setTimeout(() => { if (!d.classList.contains("open")) d.hidden = true; }, 450); } };
  btn.onclick = () => open(true); $("#menuClose").onclick = () => open(false); scrim.onclick = () => open(false);
  $$("#drawer > a").forEach(a => a.onclick = () => open(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && d.classList.contains("open")) { open(false); btn.focus(); } }); }

/* ===== Grade de produtos com inclinação 3D ===== */
{ const g = $("#grid");
  g.innerHTML = PRODUCTS.map((p, i) => `<article class="card rv" data-i="${i}">
    <div class="pic"><span class="num">Nº ${p.n}</span>${i === 0 ? '<span class="tag">Destaque</span>' : ""}
      <img class="b" src="${p.back}" alt="Camiseta ${p.name}, costas" loading="lazy" width="800" height="1000">
      <img class="f" src="${FRONT}" alt="" loading="lazy" width="800" height="1000">
      <button class="plus" aria-label="Ver ${p.name}">${PLUS}</button></div>
    <h3>${p.name}</h3><p>${p.theme}</p>
    <div class="sw"><i title="Preto"></i><span>Preto</span></div></article>`).join("");
  if (matchMedia("(hover:hover)").matches && !reduce) $$(".card").forEach(c => {
    const pic = c.querySelector(".pic");
    c.addEventListener("pointermove", e => { const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      pic.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(0)`; });
    c.addEventListener("pointerleave", () => pic.style.transform = "");
  });
  $$(".card").forEach(c => c.addEventListener("click", e => { if (e.target.closest(".plus") || e.target.closest(".pic")) openQV(+c.dataset.i); }));
}

/* ===== Visualização rápida: costas e frente em 3D, modelagem, tamanho e pedido ===== */
let openQV;
{ const qv = $("#qv"), card = $("#qvCard"), stage = $("#qvStage"); let cur = 0, fit = 0, sz = 2, ang = 0, last = null;
  const fits = $("#qvFits"), sizes = $("#qvSizes"); sizes.classList.add("sz");
  fits.innerHTML = FITS.map((f, i) => `<button data-f="${i}">${f.name}</button>`).join("");
  sizes.innerHTML = SIZES.map((s, i) => `<button data-s="${i}">${s}</button>`).join("");
  const rot = (a, anim = true) => { ang = a; card.style.transition = anim ? "" : "none"; card.style.transform = `rotateY(${a}deg)`;
    const front = Math.abs(((a % 360) + 360) % 360 - 180) < 90; $("#qvFront").style.opacity = front ? 1 : 0; $("#qvBack").style.opacity = front ? 0 : 1; $$(".qvside .seg").forEach(b => b.classList.toggle("on", (b.dataset.side === "front") === front)); };
  const sync = () => { const p = PRODUCTS[cur];
    fits.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === fit)); sizes.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === sz));
    $("#qvOrder").href = wa(`Olá, Saeculum! Quero a camiseta ${p.name} (Nº ${p.n}), modelagem ${FITS[fit].name}, tamanho ${SIZES[sz]}.`); };
  fits.onclick = e => { const b = e.target.closest("button"); if (b) { fit = +b.dataset.f; sync(); } };
  sizes.onclick = e => { const b = e.target.closest("button"); if (b) { sz = +b.dataset.s; sync(); } };
  $$(".qvside .seg").forEach(b => b.onclick = () => rot(b.dataset.side === "front" ? 180 : 0));
  stage.addEventListener("pointerdown", e => { last = { x: e.clientX, a: ang }; stage.setPointerCapture(e.pointerId); card.style.transition = "none"; });
  stage.addEventListener("pointermove", e => { if (last) rot(last.a + (e.clientX - last.x) * .6, false); });
  ["pointerup", "pointercancel"].forEach(t => stage.addEventListener(t, () => { if (!last) return; last = null; rot(Math.round(ang / 180) * 180); }));
  let opener = null;
  openQV = i => { cur = i; const p = PRODUCTS[i]; opener = document.activeElement;
    $("#qvBack").src = p.back; $("#qvBack").alt = `${p.name}, costas`; $("#qvFront").src = FRONT; $("#qvFront").alt = `${p.name}, frente`;
    $("#qvNum").textContent = `Nº ${p.n} · Coleção Æternvm`; $("#qvName").textContent = p.name; $("#qvTheme").textContent = p.theme;
    qv.hidden = false; qv.classList.remove("out"); document.documentElement.style.overflow = "hidden"; rot(-24, false); requestAnimationFrame(() => requestAnimationFrame(() => rot(0)));
    sync(); setTimeout(() => qv.querySelector(".qvx").focus(), 60); };
  const close = () => { qv.classList.add("out"); setTimeout(() => { qv.hidden = true; document.documentElement.style.overflow = ""; opener && opener.focus && opener.focus(); }, 280); };
  qv.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !qv.hidden) close(); });
}

/* ===== Lookbook em carrossel com profundidade ===== */
{ const NAMES = ["O Encontro + O Portal", "O Encontro", "O Portal", "A Palavra", "Nas ruas", "Na arara", "A Palavra", "As três", "Saeculum"];
  const SRC = [0, 3, 4, 8, 6, 7, 5, 2, 1];
  const rail = $("#rail"), fill = $("#rbarFill");
  rail.innerHTML = SRC.map((n, k) => `<figure class="shot"><img src="assets/lookbook/${n}.webp" alt="Lookbook Saeculum: ${NAMES[k]}" loading="lazy" width="960" height="960"><b>${NAMES[k]}</b></figure>`).join("");
  const shots = $$(".shot");
  let raf = 0;
  const paint = () => { raf = 0; const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2;
    shots.forEach(s => { const b = s.getBoundingClientRect(), d = Math.max(-1.4, Math.min(1.4, (b.left + b.width / 2 - mid) / b.width));
      s.style.transform = reduce ? "" : `rotateY(${-d * 18}deg) scale(${1 - Math.abs(d) * .08})`; s.style.opacity = 1 - Math.abs(d) * .25; });
    const max = rail.scrollWidth - rail.clientWidth, vis = rail.clientWidth / rail.scrollWidth;
    fill.style.width = vis * 100 + "%"; fill.style.transform = `translateX(${max ? rail.scrollLeft / max * (1 / vis - 1) * 100 : 0}%)`; };
  rail.addEventListener("scroll", () => raf ||= requestAnimationFrame(paint), { passive: true });
  addEventListener("resize", paint); paint();
}

/* ===== Faixa: a foto se move devagar ao rolar ===== */
{ const img = $("#banner img"), band = $("#banner"); let on = false;
  new IntersectionObserver(([e]) => on = e.isIntersecting).observe(band);
  if (!reduce) addEventListener("scroll", () => { if (!on) return; const r = band.getBoundingClientRect(), p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; img.style.transform = `translateY(${p * -8}%)`; }, { passive: true }); }

/* ===== Provador: o + manda a estampa para o provador ===== */
$$("[data-look]").forEach(a => a.addEventListener("click", () => $("#studioFrame").contentWindow?.postMessage({ look: a.dataset.look }, "*")));

/* ===== Revelar ao rolar ===== */
{ const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv,.shead,.tablewrap,.cloth,.studio,.spinbox").forEach(el => { el.classList.add("rv"); io.observe(el); }); }

/* ===== WhatsApp e horário ===== */
$$(".wa").forEach(a => a.href = wa("Olá, Saeculum! Vi o site e quero saber mais sobre a coleção Æternvm."));
{ const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
  const wd = p.find(x => x.type === "weekday").value, h = +p.find(x => x.type === "hour").value;
  $("#nowOpen").textContent = !["Sat", "Sun"].includes(wd) && h >= 9 && h < 18 ? "Aberta agora" : "Fechada agora"; }

import("./chat.js?v=8");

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

