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
  q.chegada = e;
  acende(capituloAtivo(p, q));
  gl.render(q, mouse, dt, tempo);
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
$$('.papel [data-palavras], .numeros, .rodape, .revela').forEach(el => io.observe(el));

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

// ---------- retratos em pixel (equipe): assentam pixel a pixel na ordem do Bayer ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const retratos = $$('[data-retrato]').map(c => {
  const x = c.getContext('2d'), img = new Image();
  const r = { c, x, dados: null, feito: estatico };
  img.onload = () => {
    x.drawImage(img, 0, 0);
    r.dados = x.getImageData(0, 0, 48, 48);
    if (!r.feito) x.clearRect(0, 0, 48, 48);
  };
  img.src = `${import.meta.env.BASE_URL}equipe/${c.dataset.retrato}.png`;
  return r;
});
function assenta(r, atraso) {
  if (r.feito || !r.dados) return;
  r.feito = true;
  const ini = performance.now() + atraso, saida = r.x.createImageData(48, 48);
  (function passo(agora) {
    const t = clamp((agora - ini) / 900);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      // cada bloco de 4x4 acende na ordem do Bayer, de cima para baixo
      const lim = BAYER[(y & 3) * 4 + (x & 3)] / 16 * 0.7 + (y / 48) * 0.3;
      const o = (y * 48 + x) * 4, on = t >= lim;
      for (let k = 0; k < 4; k++) saida.data[o + k] = on ? r.dados.data[o + k] : 0;
    }
    r.x.putImageData(saida, 0, 0);
    if (t < 1) requestAnimationFrame(passo);
  })(performance.now());
}
const ioEquipe = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  retratos.forEach((r, i) => { const tenta = () => r.dados ? assenta(r, i * 110) : setTimeout(tenta, 100); tenta(); });
  ioEquipe.disconnect();
}), { rootMargin: '0px 0px -20% 0px' });
ioEquipe.observe($('.equipe'));

// ---------- faixa de azulejos que vira com a rolagem (entrada do papel) ----------
const faixa = $('.faixa');
for (let i = 0; i < 32; i++) { const t = document.createElement('i'); t.style.setProperty('--i', i); if (i % 5 === 2) t.className = 'a'; faixa.append(t); }
function viraFaixa() {
  const r = faixa.getBoundingClientRect();
  faixa.style.setProperty('--v', clamp(1 - (r.top - innerHeight * 0.25) / (innerHeight * 0.6)).toFixed(3));
}
if (!estatico) { addEventListener('scroll', viraFaixa, { passive: true }); viraFaixa(); } else faixa.style.setProperty('--v', 1);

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
