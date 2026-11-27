// Pontilhado ordenado (Bayer 4×4): leva um valor 0..1 a um índice da rampa de n tons,
// decidindo o degrau pelo limiar da célula. É o que faz o degradê virar ladrilho.
const M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function pontilha(v, x, y, n = 8) {
  const s = Math.min(Math.max(v, 0), 1) * (n - 1);
  const b = Math.floor(s);
  return Math.min(n - 1, b + (s - b > (M[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0));
}
