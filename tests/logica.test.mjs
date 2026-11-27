import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pontilha } from '../src/pixel/bayer.js';
import { pose, troca, ROTEIRO } from '../src/roteiro.js';

test('pontilha leva os extremos às pontas da rampa', () => {
  for (let i = 0; i < 16; i++) {
    assert.equal(pontilha(0, i % 4, i >> 2), 0);
    assert.equal(pontilha(1, i % 4, i >> 2), 7);
  }
});

test('pontilha 0,5 dá média 3,5 num bloco 4x4', () => {
  let s = 0;
  for (let i = 0; i < 16; i++) s += pontilha(0.5, i % 4, i >> 2);
  assert.ok(Math.abs(s / 16 - 3.5) <= 0.5, `média ${s / 16}`);
});

test('pose é contínua (a câmera nunca salta)', () => {
  let a = pose(0);
  for (let i = 1; i <= 1000; i++) {
    const b = pose(i / 1000);
    const d = Math.hypot(...b.cam.map((v, k) => v - a.cam[k]));
    assert.ok(d < 0.2, `salto ${d} em p=${i / 1000}`);
    a = b;
  }
});

test('começa no menu e mergulha em cada jogo', () => {
  assert.equal(pose(0).cena, 'menu');
  for (const id of ['mare', 'farol', 'bumba']) {
    let achou = false;
    for (let i = 0; i <= 1000; i++) { const q = pose(i / 1000); if (q.cena === id && q.mergulho === 1) achou = true; }
    assert.ok(achou, id);
  }
  assert.equal(pose(1).cena, 'ferro');
  assert.ok(ROTEIRO.length === 5);
});

test('cada virada troca o cartucho na ordem, e fora delas não há troca', () => {
  const vistas = [];
  for (let i = 0; i <= 1000; i++) { const t = troca(i / 1000); if (t && !vistas.includes(t.para)) vistas.push(t.para); }
  assert.deepEqual(vistas, ['mare', 'farol', 'bumba', 'ferro']);
  assert.equal(troca(0.1), null);
  assert.equal(troca(0.32), null);
  assert.ok(Math.abs(troca(0.42).k - 0.5) < 1e-9);
});
