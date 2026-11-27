// Roteiro da câmera: progresso p (0..1) do palco 3D → pose. Puro, sem DOM, testado.
// Cada jogo: 0,05 de aproximação (mergulho 0→1), 0,10 dentro da tela, 0,05 de saída.
const sm = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const FRENTE = [0, 0.38, 0.5];
const MEIO = [0, 0.38, 0];
const K = [
  { p: 0.00, cam: [1.0, 0.35, 4.6], alvo: [0, 0.05, 0], giro: -0.38, lado: 1 },
  { p: 0.10, cam: [0.7, 0.3, 4.0], alvo: [0, 0.05, 0], giro: -0.28, lado: 1 },
  { p: 0.22, cam: [-1.7, 0.95, 4.3], alvo: [0, 0.58, 0], giro: 0.3, lado: 1 },
  { p: 0.27, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.37, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.42, cam: [1.1, 0.95, 4.3], alvo: [0, 0.58, 0], giro: -0.25 },
  { p: 0.47, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.57, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.62, cam: [-1.1, 0.95, 4.3], alvo: [0, 0.58, 0], giro: 0.25 },
  { p: 0.67, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.77, cam: FRENTE, alvo: MEIO, giro: 0 },
  { p: 0.82, cam: [1.1, 0.95, 4.3], alvo: [0, 0.58, 0], giro: -0.25 },
  { p: 1.00, cam: [-0.6, 0.3, 4.3], alvo: [0, 0.05, 0], giro: 0.34, lado: -1 },
];

export const ROTEIRO = [
  { id: 'menu', de: 0, ate: 0.22 },
  { id: 'mare', de: 0.22, ate: 0.42 },
  { id: 'farol', de: 0.42, ate: 0.62 },
  { id: 'bumba', de: 0.62, ate: 0.82 },
  { id: 'ferro', de: 0.82, ate: 1.0001 },
];

// troca de cartucho: em volta de cada virada de capítulo o cartucho velho sai e o novo encaixa
const MEIA = 0.03;
/** {de, para, k} perto de uma virada (k 0..1), senão null */
export function troca(p) {
  for (let i = 1; i < ROTEIRO.length; i++) {
    const b = ROTEIRO[i].de, k = (p - (b - MEIA)) / (2 * MEIA);
    if (k >= 0 && k <= 1) return { de: ROTEIRO[i - 1].id, para: ROTEIRO[i].id, k };
  }
  return null;
}

export function pose(p) {
  p = Math.min(Math.max(p, 0), 1);
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1].p) i++;
  const a = K[i], b = K[i + 1], t = sm((p - a.p) / (b.p - a.p));
  const cap = ROTEIRO.find(c => p >= c.de && p < c.ate);
  const l = (p - cap.de) / (cap.ate - cap.de); // 0..1 dentro do capítulo
  let mergulho = 0, tc = l;
  if (cap.id !== 'menu' && cap.id !== 'ferro') {
    const q = l * 4; // 0..1 entra, 1..3 dentro, 3..4 sai
    mergulho = q < 1 ? sm(q) : q <= 3 ? 1 : sm(4 - q);
    tc = Math.min(Math.max((q - 1) / 2, 0), 1);
  }
  return {
    cam: a.cam.map((v, k) => lerp(v, b.cam[k], t)),
    alvo: a.alvo.map((v, k) => lerp(v, b.alvo[k], t)),
    giro: lerp(a.giro, b.giro, t),
    lado: lerp(a.lado || 0, b.lado || 0, t), // enquadramento: 1 = console à direita, -1 = à esquerda
    mergulho, cena: cap.id, t: tc, troca: troca(p),
    soltos: 1 - sm(Math.min(Math.max((p - 0.03) / 0.12, 0), 1)), // cartuchos do hero: 1 parados, 0 foram embora
  };
}
