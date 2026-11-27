import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/geist-mono/500.css';
import './estilo.css';
import { lenis, reduzido } from './motion/rolagem.js';
import { criaCena } from './gl/cena.js';
import { pose } from './roteiro.js';
import { desenha, F } from './pixel/telas.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const html = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

// sempre abre do começo: voltar no meio de um mergulho não conta nada
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) scrollTo(0, 0);

const palco = $('.palco');
const gl = criaCena($('.palco3d'));
const estatico = reduzido() || !gl;
if (estatico) html.classList.add('estatico');

// ---------- palavra a palavra ----------
for (const el of $$('[data-palavras]')) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="p"><span style="--i:${i}">${w}</span></span>`).join(' ');
}

// ---------- progresso do palco ----------
const progresso = () => clamp((scrollY - palco.offsetTop) / (palco.offsetHeight - innerHeight));
const yDoProgresso = p => palco.offsetTop + p * (palco.offsetHeight - innerHeight);

// ---------- carregamento: o console liga ----------
const carga = $('.carga__tela').getContext('2d');
const contaEl = $('.carga__conta b');
let real = 0, mostrado = 0, tPronto = 0;
const t0 = performance.now();
const tarefas = [document.fonts.ready, new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))];
tarefas.forEach(p => p.then(() => { real += 1 / tarefas.length; }));
(function boot() {
  const s = (performance.now() - t0) / 1000;
  mostrado += (Math.min(real, s / 1.4) - mostrado) * 0.12; if (real > 0.99 && s > 1.7) mostrado = 1;
  contaEl.textContent = Math.round(mostrado * 100);
  desenha(carga, 'boot', clamp(s / 1.6), s);
  if (real > 0.99 && s > 1.7) { html.classList.add('is-pronto'); tPronto = performance.now(); return; }
  requestAnimationFrame(boot);
})();

// ---------- mouse ----------
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
}, { passive: true });

// ---------- capítulos ----------
const caps = Object.fromEntries($$('.cap').map(el => [el.dataset.cap, el]));
function capituloAtivo(p, q) {
  if (p < 0.07) return 'topo';
  if (p > 0.11 && p < 0.21) return 'manifesto';
  if (q.mergulho > 0.98 && q.cena !== 'menu' && q.cena !== 'ferro') return q.cena;
  if (p > 0.88) return 'ferro';
  return null;
}
let ativo;
function acende(id) {
  if (!tPronto || performance.now() - tPronto < 700) id = null; // o texto entra depois que o console chega
  if (id === ativo) return;
  caps[ativo]?.classList.remove('is-ativo');
  caps[id]?.classList.add('is-ativo');
  ativo = id;
}

// ---------- o laço do palco ----------
const letreiro = $('.letreiro');

let ultimo = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min((agora - ultimo) / 1000, 1 / 30); ultimo = agora;
  const tempo = agora / 1000;
  const p = progresso();
  if (scrollY > palco.offsetTop + palco.offsetHeight) return; // o papel cobre tudo: dorme
  const q = pose(p);
  // chegada: o console vem de longe girando e assenta (só no começo da página)
  const e = tPronto ? 1 - Math.pow(1 - clamp((agora - tPronto) / 1800), 4) : 0;
  if (e < 1) { q.cam[2] += (1 - e) * 3.2; q.giro += (1 - e) * 1.4; q.soltos *= e; }
  acende(capituloAtivo(p, q));
  gl.render(q, mouse, dt, tempo);
  letreiro.style.setProperty('--letreiro', clamp(1 - p / 0.08));
  letreiro.style.setProperty('--mx', mouse.x.toFixed(3));
  letreiro.style.setProperty('--my', mouse.y.toFixed(3));
}

if (!estatico) requestAnimationFrame(quadro);
else {
  // parado: o console na pose do hero e um quadro de cada jogo dentro da ficha
  if (gl) gl.render(pose(0), mouse, 0, 1);
  for (const [id, el] of Object.entries(caps)) {
    if (!['mare', 'farol', 'bumba', 'ferro'].includes(id)) continue;
    let c;
    if (gl) c = gl.foto(id);
    else { c = document.createElement('canvas'); c.width = 160; c.height = 144; desenha(c.getContext('2d'), id, 0.5, 1.2); }
    c.className = 'quadro'; c.setAttribute('aria-hidden', 'true');
    el.prepend(c);
  }
}

addEventListener('resize', () => { gl?.medir(); if (estatico && gl) gl.render(pose(0), mouse, 0, 1); posicionaLuz(); });

// ---------- links internos (as âncoras do palco viram progresso) ----------
const folha = $('#folha'), botaoMenu = $('.nav__menu');
function fechaFolha() {
  if (folha.hidden) return;
  folha.classList.add('is-saindo'); botaoMenu.setAttribute('aria-expanded', 'false');
  setTimeout(() => { folha.hidden = true; folha.classList.remove('is-saindo'); }, 400);
}
botaoMenu.addEventListener('click', () => {
  if (!folha.hidden) return fechaFolha();
  folha.hidden = false; folha.classList.add('is-saindo'); botaoMenu.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => requestAnimationFrame(() => folha.classList.remove('is-saindo')));
});
addEventListener('keydown', e => { if (e.key === 'Escape') fechaFolha(); });

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const alvo = id ? document.getElementById(id) : null;
  if (!id || !alvo) return;
  e.preventDefault();
  fechaFolha();
  const y = !estatico && alvo.dataset.p ? yDoProgresso(+alvo.dataset.p) : (id === 'topo' ? 0 : alvo.getBoundingClientRect().top + scrollY - 80);
  if (lenis) lenis.scrollTo(y, { duration: Math.min(2.4, 0.8 + Math.abs(y - scrollY) / innerHeight * 0.12) });
  else scrollTo({ top: y, behavior: estatico ? 'auto' : 'smooth' });
  const foco = alvo.closest('section, article') || alvo;
  foco.setAttribute('tabindex', '-1'); foco.focus({ preventScroll: true });
});

// ---------- luz da seção na nav ----------
const luz = $('.nav__luz'), links = $$('.nav__trilho a');
let secaoAtual = null;
function posicionaLuz() {
  const a = links.find(l => l.dataset.alvo === secaoAtual);
  links.forEach(l => l.classList.toggle('is-ativo', l === a));
  if (!a) { luz.style.opacity = 0; return; }
  luz.style.opacity = 1; luz.style.width = a.offsetWidth + 'px'; luz.style.transform = `translateX(${a.offsetLeft}px)`;
}
function qualSecao() {
  let s = null;
  const p = progresso();
  if (scrollY < palco.offsetTop + palco.offsetHeight - innerHeight * 0.5 && p >= 0.2) s = 'jogos';
  for (const id of ['estudio', 'vagas', 'imprensa']) if ($('#' + id).getBoundingClientRect().top < innerHeight * 0.5) s = id;
  if (s !== secaoAtual) { secaoAtual = s; posicionaLuz(); }
  // tinta escura na marca quando ela está sobre o papel (e clara de novo no rodapé)
  const papel = $('.papel').getBoundingClientRect().top, rod = $('.rodape').getBoundingClientRect().top;
  html.classList.toggle('no-papel', papel < 40 && rod > 40);
}
addEventListener('scroll', qualSecao, { passive: true });
qualSecao();

// ---------- entradas no papel ----------
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-visto'); io.unobserve(e.target);
  for (const b of $$('[data-conta]', e.target)) contaAte(b);
}), { rootMargin: '0px 0px -15% 0px' });
$$('.papel [data-palavras], .numeros, .rodape').forEach(el => io.observe(el));

function contaAte(b) {
  const fim = +b.dataset.conta, dec = +(b.dataset.dec || 0), ini = performance.now();
  if (estatico) return;
  (function passo(agora) {
    const t = clamp((agora - ini) / 1400), e = 1 - Math.pow(1 - t, 4);
    b.textContent = (fim * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (t < 1) requestAnimationFrame(passo);
  })(ini);
}

// ---------- dias até 2027 ----------
const dias = Math.max(0, Math.ceil((new Date(2027, 0, 1) - new Date()) / 864e5));
$('[data-dias]').textContent = dias;

// ---------- retratos em pixel (equipe) ----------
const PELES = ['#f1c9a5', '#d9a07a', '#b97a56', '#8d5a3b', '#5e3a26'];
const CABELOS = ['#1b1410', '#3a2414', '#6b3d1e', '#c58b3c', '#2d2d38'];
const ROUPAS = ['#2445ff', '#ffc73a', '#e0405a', '#4a6a3c', '#f2ede3', '#8a9fd4'];
for (const c of $$('[data-retrato]')) {
  const n = +c.dataset.retrato, x = c.getContext('2d');
  const r = k => { const s = Math.sin(n * 91.7 + k * 13.3) * 43758.5; return s - Math.floor(s); };
  const pele = PELES[(r(1) * 5) | 0], cab = CABELOS[(r(2) * 5) | 0], roupa = ROUPAS[(n - 1) % ROUPAS.length];
  const R = (a, b, w, h, cor) => { x.fillStyle = cor; x.fillRect(a, b, w, h); };
  R(0, 0, 24, 24, '#17182a');
  for (let i = 0; i < 24; i += 4) for (let j = 0; j < 24; j += 4) if ((i + j) % 8 === 0) R(i, j, 4, 4, '#1b2a7a');
  R(5, 19, 14, 5, roupa); R(10, 16, 4, 3, pele);
  R(7, 6, 10, 11, pele);
  const estilo = (r(3) * 3) | 0;
  R(6, 4, 12, 4, cab); R(6, 6, 2, estilo === 0 ? 4 : 9, cab); R(16, 6, 2, estilo === 0 ? 4 : 9, cab);
  if (estilo === 2) R(5, 3, 14, 2, cab);
  R(9, 10, 2, 2, '#15141c'); R(13, 10, 2, 2, '#15141c');
  if (r(4) > 0.6) { R(8, 9, 4, 1, '#15141c'); R(12, 9, 4, 1, '#15141c'); R(8, 12, 8, 0.5, '#15141c'); }
  R(10, 14, 4, 1, '#a8503c');
}

// ---------- rodapé: LADRILHO em ladrilhos ----------
const nome = $('.rodape__nome');
let k = 0;
for (const ch of 'LADRILHO') {
  const letra = document.createElement('div'); letra.className = 'letra';
  for (let i = 0; i < 15; i++) {
    const t = document.createElement('i');
    if (F[ch][i] === '1') { t.className = 'on' + ((k * 7) % 11 === 0 ? ' a' : ''); }
    t.style.setProperty('--i', k++);
    letra.append(t);
  }
  nome.append(letra);
}
