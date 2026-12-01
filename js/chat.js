// Atendimento automático que leva para o WhatsApp da Saeculum
import { STORE, PRODUCTS, FITS, SIZES } from "./data.js?v=8";

const $ = s => document.querySelector(s);
const fab = $("#cfab"), panel = $("#cpanel"), body = $("#cbody"), nudge = $("#cnudge"), dot = $("#cdot");
const wa = t => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(t)}`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Loja aberta de segunda a sexta, 9h às 18h (horário de Brasília)
function aberta() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const h = +p.hour % 24;
  return !["Sat", "Sun"].includes(p.weekday) && h >= 9 && h < 18;
}
const now = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const scroll = () => body.scrollTo({ top: body.scrollHeight, behavior: reduce ? "auto" : "smooth" });

function say(text, who = "bot") {
  const m = document.createElement("div"); m.className = "msg " + who;
  m.innerHTML = `${esc(text)}<time>${now()}</time>`; body.appendChild(m); scroll();
}
async function bot(...lines) {
  for (const l of lines) {
    const t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>";
    body.appendChild(t); scroll();
    await new Promise(r => setTimeout(r, reduce ? 150 : Math.min(1300, 450 + l.length * 12)));
    t.remove(); say(l);
  }
}
function options(list) {
  const q = document.createElement("div"); q.className = "quick";
  for (const o of list) {
    const el = document.createElement(o.href ? "a" : "button");
    el.textContent = o.label; if (o.go) el.className = "go";
    if (o.href) { el.href = o.href; el.target = "_blank"; el.rel = "noopener"; el.addEventListener("click", () => { if (o.after) o.after(); }); }
    else { el.type = "button"; el.addEventListener("click", () => { q.remove(); say(o.label, "me"); o.run(); }); }
    q.appendChild(el);
  }
  body.appendChild(q); scroll();
}

const pedido = {};
const menu = () => options([
  { label: "Quero comprar uma camiseta", run: comprar },
  { label: "Tamanhos e modelagens", run: tamanhos },
  { label: "Endereço e horário", run: loja },
  { label: "Falar com atendente", run: atendente }
]);
async function inicio() {
  await bot("Olá! Bem-vindo à Saeculum Supply.", "Veja além. Vista Saeculum. Como posso te ajudar?");
  menu();
}
async function comprar() {
  await bot("Ótimo! Qual estampa da coleção Æternvm você quer?");
  options(PRODUCTS.map(p => ({ label: `${p.n} · ${p.name}`, run: async () => { pedido.p = p; await escolherFit(); } })));
}
async function escolherFit() {
  await bot(`${pedido.p.name}: ${pedido.p.theme}`, "Qual modelagem?");
  options(FITS.map(f => ({ label: f.name, run: async () => { pedido.f = f; await escolherTam(); } })));
}
async function escolherTam() {
  await bot("E o tamanho?");
  options(SIZES.map(s => ({ label: s, run: async () => { pedido.s = s; await fechar(); } })));
}
async function fechar() {
  const { p, f, s } = pedido;
  await bot(`Perfeito! ${p.name}, ${f.name}, tamanho ${s}.`, "Toque abaixo para enviar o pedido. A gente confirma estoque, pagamento e frete por lá.");
  options([
    { label: "Enviar pedido no WhatsApp", go: true, href: wa(`Olá, Saeculum! Quero a camiseta ${p.name} (Coleção Æternvm), modelagem ${f.name}, tamanho ${s}.`) },
    { label: "Escolher outra", run: comprar }
  ]);
}
async function tamanhos() {
  await bot("Temos três modelagens:\nRegular: caimento clássico.\nBoxy: mais larga e mais curta.\nOversized: ampla, ombro caído.", "Os tamanhos vão do P ao XG.");
  options([
    { label: "Ver tabela de medidas", run: async () => { fechar_(); document.querySelector("#medTitle")?.scrollIntoView({ behavior: "smooth" }); } },
    { label: "Quero comprar", run: comprar },
    { label: "Falar com atendente", run: atendente }
  ]);
}
async function loja() {
  await bot(`Estamos na ${STORE.endereco}.`, "Segunda a sexta, das 9h às 18h. Sábado e domingo, fechado.", "E enviamos para todo o Brasil.");
  options([
    { label: "Abrir no mapa", href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(STORE.endereco) },
    { label: "Quero comprar", run: comprar }
  ]);
}
async function atendente() {
  await bot(aberta() ? "Nossa equipe está online agora. É só tocar abaixo." : "Estamos fora do horário agora, mas pode mandar sua mensagem. Respondemos a partir das 9h.");
  options([{ label: "Abrir conversa no WhatsApp", go: true, href: wa("Olá, Saeculum! Vim pelo site e quero falar com um atendente.") }, { label: "Voltar ao início", run: menu }]);
}

let started = false;
function abrir() {
  panel.hidden = false; fab.setAttribute("aria-expanded", "true"); nudge.hidden = true; dot.hidden = true;
  const st = $("#cstatus"), on = aberta(); st.textContent = on ? "online · responde em minutos" : "fora do horário · seg a sex, 9h às 18h"; st.classList.toggle("on", on);
  if (!started) { started = true; inicio(); }
  setTimeout(() => $("#cinput").focus({ preventScroll: true }), 50);
}
function fechar_() { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); }
fab.addEventListener("click", () => panel.hidden ? abrir() : fechar_());
nudge.addEventListener("click", abrir);
$("#cclose").addEventListener("click", fechar_);
addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) fechar_(); });
$("#cform").addEventListener("submit", e => {
  e.preventDefault(); const v = $("#cinput").value.trim(); if (!v) return;
  say(v, "me"); $("#cinput").value = "";
  open(wa(v), "_blank", "noopener");
  bot("Abri o WhatsApp com a sua mensagem. É só enviar por lá!");
});

// Chamada discreta depois de alguns segundos (uma vez por visita)
// só depois que a pessoa passou da abertura, para não cobrir os textos
let shown = false;
function talvez() {
  const hero = document.querySelector("#topo");
  if (shown || started || scrollY < hero.offsetTop + hero.offsetHeight - innerHeight * .5) return;
  shown = true; if (sessionStorage.getItem("sae-nudge")) return; sessionStorage.setItem("sae-nudge", 1);
  setTimeout(() => { if (panel.hidden && !started) { nudge.hidden = false; setTimeout(() => nudge.hidden = true, 5000); } }, 20000);
}
addEventListener("scroll", talvez, { passive: true });
