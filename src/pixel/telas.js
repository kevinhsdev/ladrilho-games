// As telas dos jogos, em pixel art desenhada ao vivo num buffer de w×h (160×144 no console,
// mais largo no mergulho). Cada jogo tem uma rampa de 8 tons; degradês passam pelo Bayer.
// desenha(ctx, cena, t, tempo, w, h): t = progresso do capítulo (rolagem), tempo = segundos.
import { pontilha } from './bayer.js';

const hex = h => { const n = parseInt(h.slice(1), 16); return 0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
const rampa = l => l.map(hex);
export const PALETAS = {
  menu: rampa(['#0e0d13', '#17182a', '#1b2a7a', '#2445ff', '#5d78ff', '#9fb0ff', '#ffc73a', '#f2ede3']),
  mare: rampa(['#0f1a14', '#1d2f22', '#2f4a2f', '#4a6a3c', '#6f8a4a', '#9cab62', '#c9c98a', '#eeead0']),
  farol: rampa(['#070914', '#0e1430', '#1b2552', '#2d3d7a', '#4c62a8', '#8a9fd4', '#ffd36a', '#fff4c9']),
  bumba: rampa(['#1a0610', '#3d0a1e', '#6e1230', '#a81e3c', '#e0405a', '#ff7aa0', '#ffc24a', '#fff0c8']),
  ferro: rampa(['#1a0d08', '#3a1a0e', '#6b2f14', '#a84d1c', '#d9772a', '#f2a948', '#f7d27e', '#fbefd0']),
};
PALETAS.boot = PALETAS.menu;

// fonte 3×5 (só o que os títulos usam)
export const F = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010',
  Y: '101101010010010', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 7: '111001010010010',
  '·': '000000010000000', ' ': '000000000000000', '>': '100010001010100', '-': '000000111000000',
};

let buf, img, W = 0, H = 0, P;
const bufs = new Map(); // um buffer por tamanho (console 160×144 e o mergulho em tela cheia)
const px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = P[c]; };
const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
const fundo = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) buf[y * W + x] = P[pontilha(f(x, y), x, y)]; };
function texto(s, x, y, c, k = 1) {
  for (const ch of s) {
    const g = F[ch] || F[' '];
    for (let i = 0; i < 15; i++) if (g[i] === '1') rect(x + (i % 3) * k, y + ((i / 3) | 0) * k, k, k, c);
    x += 4 * k;
  }
}
const largura = (s, k = 1) => s.length * 4 * k - k;
const centro = (s, y, c, k = 1) => texto(s, ((W - largura(s, k)) / 2) | 0, y, c, k);
const ruido = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- cenas ----------
function boot(t) {
  fundo(() => 0.06);
  const n = Math.ceil(W / 8) * Math.ceil(H / 8);
  const assentados = Math.floor(sm(Math.min(t * 1.4, 1)) * n);
  for (let k = 0; k < assentados; k++) {
    const i = (k * 37) % n, cx = (i % Math.ceil(W / 8)) * 8, cy = ((i / Math.ceil(W / 8)) | 0) * 8;
    const d = ruido(cx, cy);
    rect(cx + 1, cy + 1, 6, 6, d > 0.86 ? 3 : 1);
    if (d > 0.86) { px(cx + 3, cy + 3, 5); px(cx + 4, cy + 4, 5); }
  }
  if (t > 0.55) {
    const k = W > 200 ? 3 : 2;
    rect(((W - largura('LADRILHO', k)) / 2 | 0) - 4, (H / 2 | 0) - 3 * k - 4, largura('LADRILHO', k) + 8, 5 * k + 8, 0);
    centro('LADRILHO', (H / 2 | 0) - 3 * k, 7, k);
    if (t > 0.8) centro('JOGOS', (H / 2 | 0) + 4 * k, 6);
  }
}

export const JOGOS = [['MARE ALTA', 'mare'], ['FAROLEIRO', 'farol'], ['BUMBA', 'bumba']];
function menu(t, tempo) {
  fundo((x, y) => 0.08 + 0.18 * (((x >> 3) + (y >> 3)) & 1) * (0.5 + 0.5 * Math.sin(tempo * 0.8 + x * 0.02)) * (y / H));
  centro('LADRILHO', 10, 7, 2);
  const sel = Math.floor(tempo / 1.6) % 3;
  const cw = Math.min(40, (W - 30) / 3 | 0), ch = cw + 8, gap = (W - cw * 3) / 4;
  JOGOS.forEach(([, id], i) => {
    const x = (gap + i * (cw + gap)) | 0, y = 34 + (i === sel ? -3 : 0);
    rect(x - 1, y - 1, cw + 2, ch + 2, i === sel ? 6 : 2);
    rect(x, y, cw, ch, 1);
    icone(id, x + 4, y + 4, cw - 8, tempo);
  });
  const nome = JOGOS[sel][0];
  centro(nome, 34 + ch + 12, 7);
  if ((tempo * 2 | 0) % 2) centro('> APERTE START', H - 18, 6);
}
function icone(id, x, y, s, tempo) {
  const Q = P; P = PALETAS[id];
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    let v;
    if (id === 'mare') v = j > s * 0.55 ? 0.35 + 0.2 * Math.sin(i * 0.6 + tempo * 3 + j) : 0.75 - j / s * 0.4;
    else if (id === 'farol') v = (i > s * 0.6 && i < s * 0.75 && j > s * 0.3) ? 0.95 : 0.1 + j / s * 0.25;
    else if (id === 'ferro') v = j > s * 0.62 ? (j > s * 0.7 && j < s * 0.76 ? 0.1 : 0.4) : Math.hypot(i - s * 0.6, j - s * 0.42) < s * 0.2 ? 0.95 : 0.62 + j / s * 0.2;
    else if (id === 'menu') v = (((i / (s / 4)) | 0) + ((j / (s / 4)) | 0)) % 2 ? 0.45 : (i % 9 === 4 || j % 9 === 4 ? 0.9 : 0.25);
    else v = Math.hypot(i - s / 2, j - s / 2) < s * 0.3 ? 0.8 : 0.3 + 0.1 * Math.sin(i + tempo * 4);
    buf[(y + j) * W + x + i] = P[pontilha(v, i, j)];
  }
  P = Q;
}

function mare(t, tempo) {
  const hor = (H * 0.5) | 0;
  fundo((x, y) => y < hor ? 0.92 - (y / hor) * 0.45 : 0.42 - ((y - hor) / (H - hor)) * 0.3 + 0.1 * Math.sin(x * 0.09 + y * 0.5 - tempo * 2));
  // sol baixo
  const sx = W * 0.72, sy = hor - 18 + t * 10;
  for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) if (i * i + j * j < 140 && sy + j < hor) px(sx + i, sy + j, 7);
  // brilho na água
  for (let y = hor + 2; y < H; y += 3) { const w = 10 - (y - hor) / 6; if (w > 0) rect(sx - w / 2 + Math.sin(y + tempo * 3) * 2, y, w, 1, 6); }
  // mangue: raízes em arco, duas camadas com paralaxe
  for (const [prof, cor, vel] of [[0.4, 2, 30], [1, 0, 70]]) {
    const off = t * vel * (W / 160);
    for (let k = -1; k < 6; k++) {
      const bx = ((k * 46 - off) % (W + 60) + W + 60) % (W + 60) - 30, topo = hor - 30 * prof - 10;
      rect(bx - 12 * prof, topo - 14 * prof, 30 * prof + 6, 14 * prof, cor);
      for (let r = 0; r < 4; r++) for (let a = 0; a < 18; a++) {
        const u = a / 17; px(bx + (r - 1.5) * 7 * prof + Math.sin(u * 3.1) * 5 * prof, topo + u * (hor - topo + 4 * prof), cor);
      }
    }
  }
  // barco atravessando com a rolagem
  const bx = -20 + t * (W + 40), by = hor + 14 + Math.sin(tempo * 2) * 1.5;
  rect(bx, by, 18, 3, 0); rect(bx + 2, by + 3, 14, 2, 0); rect(bx + 8, by - 14, 1, 14, 0);
  for (let j = 0; j < 11; j++) rect(bx + 9, by - 13 + j, Math.max(1, 8 - j * 0.7), 1, 7);
  centro('MARE ALTA', 6, 0);
}

function farol(t, tempo) {
  const hor = (H * 0.62) | 0;
  fundo((x, y) => y < hor ? 0.04 + (y / hor) * 0.25 : 0.12 + 0.08 * Math.sin(x * 0.12 + y * 0.7 - tempo * 1.6));
  for (let i = 0; i < W * H / 260; i++) { const x = ruido(i, 1) * W, y = ruido(i, 2) * hor * 0.9; if (Math.sin(tempo * 2 + i) > -0.3) px(x, y, i % 5 ? 5 : 7); }
  // lua
  const lx = W * 0.18, ly = 22;
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j < 49 && (i + 3) ** 2 + (j - 2) ** 2 > 30) px(lx + i, ly + j, 7);
  // farol na pedra
  const fx = (W * 0.78) | 0, base = hor + 6;
  rect(fx - 16, base - 4, 34, H - base + 4, 0);
  for (let y = 0; y < 46; y++) { const w = 10 - y * 0.08; rect(fx - w / 2, base - 4 - y, w, 1, ((y / 6) | 0) % 2 ? 7 : 3); }
  rect(fx - 6, base - 58, 12, 8, 1); rect(fx - 4, base - 56, 8, 4, 6);
  // feixe varrendo (a rolagem move o ângulo)
  const ang = Math.PI + Math.sin(t * Math.PI * 2 + tempo * 0.6) * 0.6, ox = fx, oy = base - 54;
  for (let y = 0; y < hor + 10; y++) for (let x = 0; x < W; x++) {
    const a = Math.atan2(y - oy, x - ox), d = Math.abs(((a - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 0.11 && !(x > fx - 8 && x < fx + 8)) { const v = 0.85 - Math.hypot(x - ox, y - oy) / W * 0.6; if (pontilha(v, x, y) > 5) px(x, y, 6); }
  }
  // barquinho que o feixe protege
  const bx = W * 0.1 + t * W * 0.4, by = hor + 10 + Math.sin(tempo * 1.7) * 1.2;
  rect(bx, by, 12, 2, 4); rect(bx + 5, by - 7, 1, 7, 4);
  centro('FAROLEIRO', 6, 7);
}

function bumba(t, tempo) {
  const batida = Math.abs(Math.sin(tempo * Math.PI * 2)); // 120 bpm
  fundo((x, y) => 0.22 + 0.25 * Math.max(0, 1 - Math.hypot(x - W / 2, y - H * 0.8) / (W * 0.6)) + 0.1 * batida * (((x + y) >> 2) & 1));
  // fitas girando em volta do boi
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * Math.PI * 2 + tempo * 1.4 + t * 6, r = 38 + 6 * Math.sin(tempo * 3 + k);
    for (let s = 0; s < 6; s++) px(W / 2 + Math.cos(a - s * 0.05) * (r + s), H * 0.56 + Math.sin(a - s * 0.05) * (r + s) * 0.45, [4, 5, 6][k % 3]);
  }
  // o boi: saia rodada, corpo, chifres, pulando na batida
  const by = H * 0.6 - batida * 5, bx = W / 2;
  for (let j = 0; j < 14; j++) rect(bx - 22 - j * 0.5, by + j, 44 + j, 1, j % 3 === 0 ? 6 : 3);
  rect(bx - 16, by - 12, 32, 13, 7); rect(bx - 16, by - 12, 32, 2, 6);
  rect(bx + 12, by - 20, 12, 10, 7); px(bx + 20, by - 17, 0);
  rect(bx + 12, by - 24, 2, 4, 6); rect(bx + 22, by - 24, 2, 4, 6);
  // confete
  for (let i = 0; i < 40; i++) { const x = (ruido(i, 3) * W + tempo * 9) % W, y = (ruido(i, 4) * H + tempo * 30 * (0.5 + ruido(i, 5))) % H; px(x, y, 5 + (i % 3)); }
  centro('BUMBA', 6, 7, 2);
}

function ferro(t, tempo) {
  const hor = (H * 0.66) | 0;
  fundo((x, y) => y < hor ? 0.95 - (y / hor) * 0.75 : 0.18 - ((y - hor) / (H - hor)) * 0.12);
  const sx = W / 2, sy = hor - 6;
  for (let j = -18; j <= 0; j++) for (let i = -18; i <= 18; i++) if (i * i + j * j < 324 && (j | 0) % 4 !== -2) px(sx + i, sy + j, 7);
  // mandacarus
  for (let k = 0; k < 5; k++) {
    const x = ((k * 53 + 20 - t * 30) % (W + 40) + W + 40) % (W + 40) - 20, h = 16 + (k % 3) * 6;
    rect(x, hor - h, 3, h, 0); rect(x - 5, hor - h + 6, 2, 6, 0); rect(x - 5, hor - h + 11, 5, 2, 0); rect(x + 5, hor - h + 4, 2, 7, 0); rect(x + 3, hor - h + 10, 4, 2, 0);
  }
  // trem em silhueta, chega com a rolagem
  const tx = W - t * (W + 90) * 0.8 - 10;
  for (let v = 0; v < 4; v++) {
    const x = tx + v * 26; rect(x, hor - 12, 24, 10, 0); rect(x + 3, hor - 10, 4, 3, 5); rect(x + 10, hor - 10, 4, 3, 5); rect(x + 17, hor - 10, 4, 3, 5);
  }
  rect(tx - 12, hor - 16, 14, 14, 0); rect(tx - 9, hor - 22, 4, 6, 0);
  for (let s = 0; s < 6; s++) { const r = 2 + s; rect(tx - 8 + s * 4, hor - 26 - s * 3 + Math.sin(tempo * 3 + s), r, r - 1, 2); }
  rect(0, hor - 2, W, 1, 1);
  centro('SONHO DE FERRO', 8, 0);
  centro('2027', H - 16, 7, 2);
}

const sm = x => x * x * (3 - 2 * x);
const CENAS = { boot, menu, mare, farol, bumba, ferro };

export function desenha(ctx, cena, t, tempo, w = 160, h = 144) {
  const k = w + 'x' + h;
  if (!bufs.has(k)) { const im = ctx.createImageData(w, h); bufs.set(k, [im, new Uint32Array(im.data.buffer)]); }
  [img, buf] = bufs.get(k); W = w; H = h;
  P = PALETAS[cena];
  CENAS[cena](t, tempo);
  ctx.putImageData(img, 0, 0);
}

// interface por cima do mundo na tela do console (fundo transparente)
const NOMES = { mare: 'MARE ALTA', farol: 'FAROLEIRO', bumba: 'BUMBA', ferro: 'SONHO DE FERRO' };
export function desenhaUi(ctx, cena, tempo, sel) {
  const k = '160x144ui';
  if (!bufs.has(k)) { const im = ctx.createImageData(160, 144); bufs.set(k, [im, new Uint32Array(im.data.buffer)]); }
  [img, buf] = bufs.get(k); W = 160; H = 144; P = PALETAS.menu;
  buf.fill(0);
  if (cena === 'menu') {
    rect(0, 0, W, 17, 0); centro('LADRILHO', 5, 7);
    for (let i = 0; i < 3; i++) rect(W / 2 - 10 + i * 8, 13, 4, 2, i === sel ? 6 : 2);
    rect(0, H - 26, W, 26, 0);
    const nome = JOGOS[sel][0];
    centro(nome, H - 21, 7);
    texto('<', 8, H - 21, 6); texto('>', W - 11, H - 21, 6);
    if ((tempo * 2 | 0) % 2) centro('APERTE START', H - 11, 5);
  } else {
    const n = NOMES[cena];
    rect(4, 4, largura(n) + 8, 11, 0); texto(n, 8, 7, 7);
    if (cena === 'ferro') { rect(W - 34, H - 18, 30, 14, 0); texto('2027', W - 30, H - 14, 6, 1); }
  }
  ctx.putImageData(img, 0, 0);
}

// rótulo de cartucho 48×56: faixa da cor do jogo, ícone e nome
const CURTOS = { mare: ['MARE', 'ALTA'], farol: ['FARO', 'LEIRO'], bumba: ['BUMBA', ''], ferro: ['SONHO', 'FERRO'], menu: ['LADRI', 'LHO'] };
export function rotulo(ctx, id) {
  const k = '48x56';
  if (!bufs.has(k)) { const im = ctx.createImageData(48, 56); bufs.set(k, [im, new Uint32Array(im.data.buffer)]); }
  [img, buf] = bufs.get(k); W = 48; H = 56; P = PALETAS[id];
  fundo((x, y) => 0.3 + 0.08 * (((x >> 2) + (y >> 2)) & 1));
  icone(id, 6, 6, 36, 1.3);
  P = PALETAS[id];
  rect(0, 44, 48, 12, 0);
  const [a, b] = CURTOS[id];
  texto(a, ((48 - largura(a)) / 2) | 0, 45, 7);
  if (b) texto(b, ((48 - largura(b)) / 2) | 0, 50, 6);
  ctx.putImageData(img, 0, 0);
}
