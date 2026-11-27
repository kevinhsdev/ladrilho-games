// O console Ladrilho, todo em geometria: corpo de esmalte creme com relevo de azulejo,
// moldura escura, tela 10:9 (a textura vem de fora), cruz, botões cobalto, alto-falante e cartucho.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rotulo } from '../pixel/telas.js';

// cartucho de um jogo: plástico na cor do jogo, rótulo em pixel
const COR = { mare: 0x4a6a3c, farol: 0x1b2552, bumba: 0xa81e3c };
export function criaCartucho(id) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.5, 0.07, 4, 0.02), new THREE.MeshPhysicalMaterial({ color: COR[id], roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
  g.add(corpo);
  const c = document.createElement('canvas'); c.width = 48; c.height = 56; rotulo(c.getContext('2d'), id);
  const tex = new THREE.CanvasTexture(c); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
  const r = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.373), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  r.position.set(0, -0.02, 0.0365); g.add(r);
  // sulcos de pegada no topo
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.008, 0.074), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })); s.position.y = 0.2 + i * 0.012; g.add(s); }
  return g;
}

export const TELA = { w: 0.62, h: 0.558, y: 0.36, z: 0.122 };

export function criaConsole(telaMat) {
  const g = new THREE.Group();
  const esmalte = new THREE.MeshPhysicalMaterial({ color: 0xe8d9bd, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.22, sheen: 0.2 });
  const escuro = new THREE.MeshPhysicalMaterial({ color: 0x1a1b24, roughness: 0.55, clearcoat: 0.3 });
  const cobalto = new THREE.MeshPhysicalMaterial({ color: 0x2445ff, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  const borracha = new THREE.MeshStandardMaterial({ color: 0x2a2c3a, roughness: 0.8 });

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  };

  add(new RoundedBoxGeometry(1.0, 1.62, 0.2, 6, 0.07), esmalte, 0, 0, 0);
  // moldura e tela
  add(new RoundedBoxGeometry(0.84, 0.74, 0.03, 4, 0.03), escuro, 0, TELA.y, 0.1);
  const tela = add(new THREE.PlaneGeometry(TELA.w, TELA.h), telaMat, 0, TELA.y, TELA.z);
  // vidro: um reflexo leve por cima
  const vidro = add(new THREE.PlaneGeometry(0.8, 0.7), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.08, clearcoat: 1 }), 0, TELA.y, TELA.z + 0.004);
  vidro.renderOrder = 2;
  // luz de ligado
  add(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: 0xffc73a, toneMapped: false }), -0.385, TELA.y + 0.06, 0.117);

  // cruz
  add(new RoundedBoxGeometry(0.2, 0.065, 0.05, 3, 0.012), borracha, -0.25, -0.33, 0.11);
  add(new RoundedBoxGeometry(0.065, 0.2, 0.05, 3, 0.012), borracha, -0.25, -0.33, 0.11);
  add(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 40), escuro, -0.25, -0.33, 0.1, Math.PI / 2);
  // A e B
  for (const [x, y] of [[0.3, -0.27], [0.13, -0.37]]) {
    add(new THREE.CylinderGeometry(0.056, 0.058, 0.05, 40), cobalto, x, y, 0.115, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.008, 40), escuro, x, y, 0.1, Math.PI / 2);
  }
  // select e start
  for (const x of [-0.08, 0.08]) add(new RoundedBoxGeometry(0.11, 0.028, 0.025, 3, 0.012), borracha, x, -0.56, 0.105, 0, 0, -0.35);
  // relevo de azulejo (a marca): 4×3 ladrilhos levantados no canto de baixo
  const lad = new RoundedBoxGeometry(0.05, 0.05, 0.012, 2, 0.006);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const m = add(lad, (i + j) % 3 === 0 ? cobalto : esmalte, 0.18 + i * 0.058, -0.6 - j * 0.058 + 0.06, 0.101);
    m.scale.setScalar(0.92);
  }
  // alto-falante: furos à esquerda embaixo
  const furo = new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) add(furo, escuro, -0.4 + i * 0.035, -0.58 - j * 0.035 + 0.04, 0.1, Math.PI / 2);
  // cartucho no topo, para dentro
  add(new RoundedBoxGeometry(0.62, 0.12, 0.12, 3, 0.02), cobalto, 0, 0.8, -0.02);
  add(new RoundedBoxGeometry(0.66, 0.03, 0.15, 2, 0.01), escuro, 0, 0.79, 0);

  return { grupo: g, tela };
}
