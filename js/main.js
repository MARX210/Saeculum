import { STORE, PRODUCTS, FITS, SIZES, LOOKS } from "./data.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FRONT = "assets/shirts/front.webp";
const ROM = ["I", "II", "III"];

/* ===== Abertura: camiseta real girando com a rolagem ===== */
const N = 95, frames = new Array(N);
const cv = $("#seq"), ctx = cv.getContext("2d"), hero = $("#topo"), caps = $$(".cap");
let want = 0, shown = -1, capIdx = 0, W = 0, H = 0;
function load(i) { if (frames[i]) return; const im = new Image(); im.decoding = "async"; im.src = `assets/giro/${String(i).padStart(3, "0")}.webp`; frames[i] = im; im.onload = () => { if (Math.abs(i - want) < 3) draw(); }; }
load(0); // primeiro quadro na hora; o resto em ordem, sem travar a página
let next = 1; (function more() { for (let k = 0; k < 6 && next < N; k++) load(next++); if (next < N) setTimeout(more, 60); })();

function size() {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); shown = -1; draw();
}
function pick(i) { for (let d = 0; d < N; d++) { for (const j of [i - d, i + d]) if (j >= 0 && j < N && frames[j] && frames[j].complete && frames[j].naturalWidth) return frames[j]; } return null; }
function draw() {
  const im = pick(want); if (!im) return;
  ctx.clearRect(0, 0, W, H);
  const mobile = W / H < .8, ar = im.naturalWidth / im.naturalHeight;
  const h = mobile ? Math.min(H * .66, W / ar * 1.05) : H * .94, w = h * ar;
  const x = mobile ? (W - w) / 2 : W * .63 - w / 2, y = mobile ? H * .115 : H - h;
  ctx.drawImage(im, x, y, w, h);
  shown = want;
}
function onScroll() {
  const p = clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  want = Math.round(p * (N - 1));
  if (want !== shown) draw();
  const ci = p < .3 ? 0 : p < .78 ? 1 : 2;
  if (ci !== capIdx) { caps[capIdx].classList.remove("on"); caps[ci].classList.add("on"); capIdx = ci; $("#specNum").textContent = `${ROM[ci]} / III`; }
  $("#barFill").style.transform = `scaleX(${p})`;
  if (!reduce) $("#word").style.transform = `translateX(${(.5 - p) * 40}%)`;
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => { size(); onScroll(); });
size(); onScroll();

/* ===== Coleção ===== */
$("#cards").innerHTML = PRODUCTS.map((p, i) => `<button type="button" class="pcard" data-i="${i}">
  <span class="pimg"><img src="${p.back}" alt="${p.name}, costas" loading="lazy" width="1000" height="1000"><img class="alt" src="${FRONT}" alt="" loading="lazy" width="1000" height="1000"></span>
  <span class="pinfo"><span class="pn">${p.n}</span><strong>${p.name}</strong><span class="pt">${p.theme}</span></span>
</button>`).join("");
$("#cards").addEventListener("click", e => { const b = e.target.closest(".pcard"); if (b) openSheet(+b.dataset.i); });

/* ===== Gaveta da peça ===== */
let cur = 0, fit = 2, size_ = null;
const sheet = $("#sheet");
function side(back) {
  $("#gBack").classList.toggle("off", !back); $("#gFront").classList.toggle("off", back);
  $("#vBack").setAttribute("aria-pressed", back); $("#vFront").setAttribute("aria-pressed", !back);
}
function openSheet(i) {
  cur = i; const p = PRODUCTS[i];
  $("#gBack").src = p.back; $("#gBack").alt = `${p.name}, costas`; $("#gFront").src = FRONT; $("#gFront").alt = `${p.name}, frente`;
  $("#sTag").textContent = `${p.n} · Coleção Æternvm`; $("#sTitle").textContent = p.name; $("#sDesc").textContent = p.theme;
  $("#err").textContent = ""; side(true); orderLink();
  sheet.showModal(); sheet.scrollTop = 0;
}
$("#vBack").onclick = () => side(true); $("#vFront").onclick = () => side(false);
let sx0 = null; $(".gal").addEventListener("pointerdown", e => sx0 = e.clientX);
$(".gal").addEventListener("pointerup", e => { if (sx0 !== null && Math.abs(e.clientX - sx0) > 40) side($("#gBack").classList.contains("off")); sx0 = null; });
$("#sClose").onclick = () => sheet.close();
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });

function setFit(i) { fit = i; if ($("#orderBtn")) orderLink(); $$(".fit").forEach((b, j) => b.setAttribute("aria-checked", j === i)); $("#fitDesc").textContent = FITS[i].desc; }
$("#fits").innerHTML = FITS.map(f => `<button type="button" class="opt fit" role="radio">${f.name}</button>`).join("");
$$(".fit").forEach((b, i) => b.onclick = () => setFit(i));
$("#sizes").innerHTML = SIZES.map(s => `<button type="button" class="opt sz" role="radio" aria-checked="false">${s}</button>`).join("");
$("#sizes").setAttribute("role", "radiogroup"); $("#sizes").setAttribute("aria-label", "Tamanho");
$$(".sz").forEach(b => b.onclick = () => { size_ = b.textContent; $$(".sz").forEach(x => x.setAttribute("aria-checked", x === b)); $("#err").textContent = ""; orderLink(); });

const wa = text => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
function orderLink() {
  const p = PRODUCTS[cur];
  $("#orderBtn").href = wa(`Olá, Saeculum! Quero a camiseta ${p.name} (Coleção Æternvm), modelagem ${FITS[fit].name}, tamanho ${size_ || "a definir"}.`);
}
$("#orderBtn").addEventListener("click", e => {
  if (!size_) { e.preventDefault(); $("#err").textContent = "Escolha um tamanho para continuar."; $("#sizes .sz").focus(); }
});
$$(".wa").forEach(a => a.href = wa("Olá, Saeculum! Vi o site e quero saber mais sobre a coleção Æternvm."));

$("#lgrid").innerHTML = LOOKS.map((src, i) => `<figure><img src="${src}" alt="Foto da campanha Saeculum Æternvm ${i + 1}" loading="lazy" width="720" height="720"></figure>`).join("");
setFit(2);
