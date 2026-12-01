import { STORE, PRODUCTS, FITS, SIZES, LOOKS } from "./data.js?v=6";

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

/* ===== Coleção ===== */
$("#cards").innerHTML = PRODUCTS.map((p, i) => `<button type="button" class="pcard" data-i="${i}">
  <span class="pimg"><img src="${p.back}" alt="${p.name}, costas" loading="lazy" width="1100" height="1400"><img class="alt" src="${FRONT}" alt="" loading="lazy" width="1100" height="1400"></span>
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

$("#lgrid").innerHTML = LOOKS.map((src, i) => `<figure><img src="${src}" alt="Foto da campanha Saeculum Æternvm ${i + 1}" loading="lazy" width="960" height="960"></figure>`).join("");
setFit(2);
import("./chat.js?v=6");

/* quando o provador ocupa a tela, o cabeçalho e o chat do site saem da frente */
{ const st = document.getElementById("studio");
  if (st) new IntersectionObserver(([e]) => document.body.classList.toggle("in-studio", e.intersectionRatio > .6), { threshold: [0, .6, 1] }).observe(st); }
