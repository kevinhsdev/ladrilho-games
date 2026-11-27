// O console Ladrilho, todo em geometria: corpo de esmalte creme com craquelê e relevo de azulejo,
// moldura com serigrafia, tela 10:9 (a textura vem de fora), cruz, botões cobalto, alto-falante,
// chave de ligar, roda de volume, fenda do cartucho e os cartuchos de cada jogo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rotulo } from '../pixel/telas.js';

const pixelTex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; };

// cartucho de um jogo: plástico na cor do jogo, rótulo em pixel, sulcos de pegada
const COR = { menu: 0x2445ff, mare: 0x4a6a3c, farol: 0x1b2552, bumba: 0xa81e3c, ferro: 0xa84d1c };
const sulco = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.25 });
export function criaCartucho(id) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.5, 0.07, 4, 0.02), new THREE.MeshPhysicalMaterial({ color: COR[id], roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 })));
  const c = document.createElement('canvas'); c.width = 48; c.height = 56; rotulo(c.getContext('2d'), id);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.373), new THREE.MeshStandardMaterial({ map: pixelTex(c), roughness: 0.6 }));
  r.position.set(0, -0.02, 0.0365); g.add(r);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.008, 0.074), sulco); s.position.y = 0.2 + i * 0.012; g.add(s); }
  return g;
}

export const TELA = { w: 0.62, h: 0.558, y: 0.36, z: 0.122 };
// cartucho na fenda: encaixado mostra só a pegada; solto sai inteiro por cima
export const FENDA = { escala: 1.3, encaixado: 0.6, solto: 1.18, z: -0.012 };

// craquelê do esmalte: fissuras finas que pegam a luz (rugosidade e relevo)
function craquele() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},.05)`; x.fillRect(r() * 512, r() * 512, 2, 2); }
  x.strokeStyle = 'rgba(20,20,20,.55)'; x.lineWidth = 1;
  for (let i = 0; i < 70; i++) {
    let px = r() * 512, py = r() * 512, a = r() * 6.28;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.6; px += Math.cos(a) * 18; py += Math.sin(a) * 18; x.lineTo(px, py); }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 2.4);
  return t;
}

// serigrafia: textos impressos no corpo, em canvas
function serigrafia(w, h, desenho) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); desenho(x);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  // as fontes do site podem chegar depois: redesenha quando chegarem
  document.fonts?.ready.then(() => { x.clearRect(0, 0, w, h); desenho(x); t.needsUpdate = true; });
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, depthWrite: false });
}

export function criaConsole(telaMat) {
  const g = new THREE.Group();
  const crq = craquele();
  const esmalte = new THREE.MeshPhysicalMaterial({ color: 0xe8d9bd, roughness: 0.42, roughnessMap: crq, bumpMap: crq, bumpScale: 0.6, clearcoat: 0.75, clearcoatRoughness: 0.18, sheen: 0.2 });
  const costas = new THREE.MeshPhysicalMaterial({ color: 0xd6c4a1, roughness: 0.55, roughnessMap: crq, clearcoat: 0.4 });
  const escuro = new THREE.MeshPhysicalMaterial({ color: 0x1a1b24, roughness: 0.55, clearcoat: 0.3 });
  const cobalto = new THREE.MeshPhysicalMaterial({ color: 0x2445ff, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  const borracha = new THREE.MeshStandardMaterial({ color: 0x2a2c3a, roughness: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9a9890, roughness: 0.35, metalness: 0.9 });

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  };

  // corpo em duas cascas, com a junta escura entre elas
  add(new RoundedBoxGeometry(1.0, 1.62, 0.13, 6, 0.06), esmalte, 0, 0, 0.035);
  add(new RoundedBoxGeometry(0.99, 1.61, 0.09, 6, 0.04), costas, 0, 0, -0.055);
  add(new RoundedBoxGeometry(0.985, 1.6, 0.012, 2, 0.005), escuro, 0, 0, -0.012);

  // moldura, tela e serigrafia da moldura
  add(new RoundedBoxGeometry(0.84, 0.74, 0.03, 4, 0.03), escuro, 0, TELA.y, 0.1);
  add(new THREE.PlaneGeometry(TELA.w, TELA.h), telaMat, 0, TELA.y, TELA.z);
  const vidro = add(new THREE.PlaneGeometry(0.8, 0.7), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.08, clearcoat: 1 }), 0, TELA.y, TELA.z + 0.004);
  vidro.renderOrder = 2;
  const moldura = add(new THREE.PlaneGeometry(0.84, 0.74), serigrafia(840, 740, x => {
    x.fillStyle = 'rgba(242,237,227,.55)'; x.font = '500 22px "Geist Mono", monospace';
    x.fillText('◂ DOT MATRIX · 8 TONS ▸', 120, 40);
    x.fillStyle = '#2445ff'; x.fillRect(30, 30, 70, 4); x.fillStyle = '#ffc73a'; x.fillRect(30, 38, 70, 4);
    x.fillStyle = 'rgba(242,237,227,.45)'; x.font = '500 16px "Geist Mono", monospace'; x.fillText('POWER', 22, 140);
  }), 0, TELA.y, 0.1155);
  moldura.renderOrder = 1;
  const led = add(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: 0xffc73a, toneMapped: false }), -0.385, TELA.y + 0.06, 0.117);

  // marca impressa no corpo, embaixo da tela
  add(new THREE.PlaneGeometry(0.7, 0.08), serigrafia(700, 80, x => {
    x.fillStyle = '#15141c'; x.font = 'italic 750 44px "Bricolage Grotesque Variable", sans-serif'; x.fillText('Ladrilho', 0, 52);
    x.fillStyle = '#2445ff'; x.font = '500 26px "Geist Mono", monospace'; x.fillText('POCKET', 214, 50);
  }), 0.04, -0.075, 0.1);

  // cruz
  add(new RoundedBoxGeometry(0.2, 0.065, 0.05, 3, 0.012), borracha, -0.25, -0.33, 0.11);
  add(new RoundedBoxGeometry(0.065, 0.2, 0.05, 3, 0.012), borracha, -0.25, -0.33, 0.11);
  add(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 40), escuro, -0.25, -0.33, 0.1, Math.PI / 2);
  add(new THREE.CircleGeometry(0.014, 16), escuro, -0.25, -0.33, 0.1355);
  // A e B, com as letras impressas
  for (const [x, y, l] of [[0.3, -0.27, 'A'], [0.13, -0.37, 'B']]) {
    add(new THREE.CylinderGeometry(0.056, 0.058, 0.05, 40), cobalto, x, y, 0.115, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.008, 40), escuro, x, y, 0.1, Math.PI / 2);
    add(new THREE.PlaneGeometry(0.05, 0.05), serigrafia(64, 64, c => { c.fillStyle = '#2445ff'; c.font = '500 48px "Geist Mono", monospace'; c.fillText(l, 16, 50); }), x + 0.03, y - 0.09, 0.1);
  }
  // select e start
  for (const x of [-0.08, 0.08]) add(new RoundedBoxGeometry(0.11, 0.028, 0.025, 3, 0.012), borracha, x, -0.56, 0.105, 0, 0, -0.35);
  add(new THREE.PlaneGeometry(0.36, 0.04), serigrafia(360, 40, c => { c.fillStyle = 'rgba(21,20,28,.6)'; c.font = '500 18px "Geist Mono", monospace'; c.fillText('SELECT', 60, 26); c.fillText('START', 220, 26); }), 0, -0.615, 0.1);

  // relevo de azulejo (a marca): 4×3 ladrilhos levantados no canto de baixo
  const lad = new RoundedBoxGeometry(0.05, 0.05, 0.012, 2, 0.006);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const m = add(lad, (i + j) % 3 === 0 ? cobalto : esmalte, 0.18 + i * 0.058, -0.6 - j * 0.058 + 0.06, 0.101);
    m.scale.setScalar(0.92);
  }
  // alto-falante: furos em diagonal
  const furo = new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) add(furo, escuro, -0.4 + i * 0.035 + j * 0.012, -0.58 - j * 0.035 + 0.04, 0.1, Math.PI / 2);

  // lateral: roda de volume serrilhada e porta de fone; topo: chave de ligar
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), borracha, 0.5, -0.1, 0.0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new THREE.BoxGeometry(0.032, 0.008, 0.008), borracha, 0.5, -0.1 + Math.sin(a) * 0.06, Math.cos(a) * 0.06, a); }
  add(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 16), metal, 0.25, -0.81, 0.02);
  add(new RoundedBoxGeometry(0.12, 0.03, 0.05, 2, 0.01), escuro, -0.33, 0.815, 0.03);
  add(new RoundedBoxGeometry(0.04, 0.035, 0.035, 2, 0.01), cobalto, -0.355, 0.83, 0.03);

  // fenda do cartucho
  add(new RoundedBoxGeometry(0.64, 0.02, 0.13, 2, 0.008), escuro, 0, 0.806, FENDA.z);

  // os cartuchos que entram na fenda (um por jogo, só um visível por vez)
  const cartuchos = {};
  for (const id of Object.keys(COR)) {
    const c = criaCartucho(id); c.scale.setScalar(FENDA.escala); c.position.set(0, FENDA.encaixado, FENDA.z);
    c.visible = false; g.add(c); cartuchos[id] = c;
  }

  return { grupo: g, led, cartuchos };
}
