// Os mundos dos jogos: quatro cenas 3D pequenas, de primitivas, cada uma com a sua câmera.
// Elas são desenhadas em baixa resolução e reduzidas à rampa de 8 tons do jogo (ver pixel.js).
// update(t, tempo): t = progresso do capítulo (move a câmera), tempo = segundos (vida da cena).
import * as THREE from 'three';

export const RAMPAS = {
  mare: ['#0f1a14', '#1d2f22', '#2f4a2f', '#4a6a3c', '#6f8a4a', '#9cab62', '#c9c98a', '#eeead0'],
  farol: ['#070914', '#0e1430', '#1b2552', '#2d3d7a', '#4c62a8', '#8a9fd4', '#ffd36a', '#fff4c9'],
  bumba: ['#1a0610', '#3d0a1e', '#6e1230', '#a81e3c', '#e0405a', '#ff7aa0', '#ffc24a', '#fff0c8'],
  ferro: ['#1a0d08', '#3a1a0e', '#6b2f14', '#a84d1c', '#d9772a', '#f2a948', '#f7d27e', '#fbefd0'],
};

const lam = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...extra });
const brilho = c => new THREE.MeshBasicMaterial({ color: c, fog: false });
// 1 em paisagem, 0 em retrato: no celular a ficha fica embaixo, então o assunto sobe e centraliza
const largo = cam => Math.min(Math.max((cam.aspect - 0.8) / 0.6, 0), 1);
const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

function mar(cor, tam = 80, seg = 44) {
  const geo = new THREE.PlaneGeometry(tam, tam, seg, seg); geo.rotateX(-Math.PI / 2);
  const base = geo.attributes.position.array.slice();
  const m = new THREE.Mesh(geo, lam(cor));
  m.onda = (tempo, alt = 0.18) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], z = base[i + 2];
      p[i + 1] = Math.sin(x * 0.45 + tempo * 1.3) * alt + Math.sin(z * 0.6 + x * 0.2 + tempo * 1.7) * alt * 0.7;
    }
    geo.attributes.position.needsUpdate = true; // flatShading tira a normal das derivadas: não precisa recalcular
  };
  return m;
}

// gente de primitivas: corpo, cabeça, braços com pivô no ombro (para acenar, remar, dançar)
function pessoa(roupa, pele = '#a8603c', chapeu = null, alt = 0.6) {
  const g = new THREE.Group(), u = alt / 0.6;
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * u, 0.13 * u, 0.36 * u, 7), lam(roupa)); corpo.position.y = 0.18 * u; g.add(corpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.085 * u, 7, 5), lam(pele)); cab.position.y = 0.45 * u; g.add(cab);
  if (chapeu) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.17 * u, 0.1 * u, 8), lam(chapeu)); c.position.y = 0.54 * u; g.add(c); }
  const bracos = [-1, 1].map(lado => {
    const pv = new THREE.Group(); pv.position.set(lado * 0.11 * u, 0.33 * u, 0); g.add(pv);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.05 * u, 0.26 * u, 0.05 * u), lam(roupa)); b.position.y = -0.12 * u; pv.add(b);
    return pv;
  });
  return { g, bracos };
}
// pássaro: corpo e duas asas que batem
function passaro(cor, tam = 0.25) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(tam * 0.3, 6, 4), lam(cor)); corpo.scale.set(1, 0.6, 1.8); g.add(corpo);
  const asas = [-1, 1].map(lado => {
    const pv = new THREE.Group(); g.add(pv);
    const a = new THREE.Mesh(new THREE.BoxGeometry(tam * 1.4, tam * 0.04, tam * 0.45), lam(cor)); a.position.x = lado * tam * 0.7; pv.add(a);
    return pv;
  });
  g.bate = (tempo, vel = 9) => { const k = Math.sin(tempo * vel) * 0.7; asas[0].rotation.z = -k; asas[1].rotation.z = k; };
  return g;
}

// ---------- Maré Alta: subindo o canal entre os mangues, atrás do barco ----------
function mare() {
  const cena = new THREE.Scene();
  const ceu = new THREE.Color('#c9cf94');
  cena.background = ceu; cena.fog = new THREE.Fog(ceu, 6, 34);
  cena.add(new THREE.HemisphereLight('#f4f0c8', '#2f4a2f', 1.6));
  const sol = new THREE.DirectionalLight('#fff2c0', 2.2); sol.position.set(4, 3, -10); cena.add(sol);
  const agua = mar('#7d9a6a'); agua.position.z = -20; cena.add(agua);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(3, 32), brilho('#fffbe6')); disco.position.set(5, 3.2, -45); cena.add(disco);

  const tronco = lam('#3a3526'), copa = lam('#2f4a2f'), copa2 = lam('#4a6a3c');
  for (let k = 0; k < 26; k++) {
    const lado = k % 2 ? 1 : -1, z = -k * 1.9 + 4, x = lado * (3.2 + rnd(k) * 2.6), g = new THREE.Group();
    for (let r = 0; r < 6; r++) {
      const a = r / 6 * Math.PI * 2 + rnd(k, r), d = 0.6 + rnd(k, r + 9) * 0.6;
      const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(Math.cos(a) * d * 0.5, 1.3, Math.sin(a) * d * 0.5), new THREE.Vector3(Math.cos(a) * d, -0.3, Math.sin(a) * d));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 6, 0.045, 4), tronco));
    }
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 + rnd(k, 3) * 0.6, 0), k % 3 ? copa : copa2);
    c.scale.set(1.5, 0.75, 1.4); c.position.y = 2.2; g.add(c);
    g.position.set(x, 0, z); g.rotation.y = rnd(k, 5) * 6; cena.add(g);
  }
  const barco = new THREE.Group();
  barco.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 1.3), lam('#3a2a1c')));
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3), tronco); mastro.position.y = 0.7; barco.add(mastro);
  const vela = new THREE.Shape(); vela.moveTo(0, 0); vela.lineTo(0, 1.1); vela.lineTo(0.7, 0.05); vela.closePath();
  const v = new THREE.Mesh(new THREE.ShapeGeometry(vela), lam('#f6f1d6', { side: THREE.DoubleSide })); v.position.set(0.02, 0.2, 0); v.rotation.y = 0.35; barco.add(v);
  const barqueiro = pessoa('#c9c98a', '#6b3d1e', '#eeead0'); barqueiro.g.position.set(0, 0.1, 0.35); barco.add(barqueiro.g);
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2), tronco); vara.position.set(0.12, 0.3, 0); barqueiro.g.add(vara);
  cena.add(barco);
  // garças cruzando o canal
  const garcas = Array.from({ length: 5 }, (_, i) => { const b = passaro('#f6f1d6', 0.3); cena.add(b); return b; });
  // palafita na margem
  const casa = new THREE.Group(); casa.position.set(-4.6, 0, -16); cena.add(casa);
  for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4), tronco); e.position.set(x, 0.5, z); casa.add(e); }
  const parede = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.3), lam('#9cab62')); parede.position.y = 1.6; casa.add(parede);
  const telhado = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.7, 4), lam('#3a2a1c')); telhado.position.y = 2.4; telhado.rotation.y = Math.PI / 4; casa.add(telhado);
  const janelaCasa = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), brilho('#eeead0')); janelaCasa.position.set(0, 1.6, 0.66); casa.add(janelaCasa);

  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  return {
    cena, cam, update(t, tempo) {
      agua.onda(tempo);
      const z = 5 - t * 26;
      barco.position.set(1 + Math.sin(tempo * 0.4 + t * 3) * 0.5, 0.12 + Math.sin(tempo * 2) * 0.05, z - 6.5);
      barco.rotation.z = Math.sin(tempo * 1.6) * 0.06; barco.rotation.y = Math.sin(tempo * 0.4 + t * 3) * 0.15;
      // o barqueiro empurra a vara no compasso da maré
      const rema = Math.sin(tempo * 1.4);
      vara.rotation.x = 0.5 + rema * 0.35; barqueiro.bracos[0].rotation.x = -1 - rema * 0.4; barqueiro.bracos[1].rotation.x = -1.2 - rema * 0.4;
      barqueiro.g.rotation.x = rema * 0.08;
      garcas.forEach((b, i) => {
        const f = ((tempo * 0.06 + i * 0.21) % 1);
        b.position.set(-9 + f * 18, 3.2 + i * 0.35 + Math.sin(tempo + i) * 0.2, z - 9 - i * 1.6);
        b.rotation.y = Math.PI / 2; b.bate(tempo + i, 6);
      });
      cam.position.set(Math.sin(t * 2) * 0.4 - 0.6, 1.7 + Math.sin(tempo * 0.8) * 0.05, z);
      const k = largo(cam);
      cam.lookAt(-0.8 * k + 0.6 * (1 - k), 0.6 - (1 - k) * 0.9, z - 10);
    },
  };
}

// ---------- Faroleiro: a câmera dá a volta na pedra enquanto o feixe varre a noite ----------
function farol() {
  const cena = new THREE.Scene();
  const noite = new THREE.Color('#0b1030');
  cena.background = noite; cena.fog = new THREE.Fog(noite, 10, 40);
  cena.add(new THREE.HemisphereLight('#8a9fd4', '#0e1430', 1.5));
  const lua = new THREE.DirectionalLight('#8a9fd4', 1.1); lua.position.set(-6, 8, -4); cena.add(lua);
  const agua = mar('#1f2d62', 90, 50); cena.add(agua);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), brilho('#fff4c9')); disco.position.set(-14, 9, -30); cena.add(disco);

  const pedra = lam('#2d3d7a');
  for (let i = 0; i < 9; i++) {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + rnd(i) * 1.4, 0), pedra);
    r.position.set((rnd(i, 1) - 0.5) * 4, -0.2, (rnd(i, 2) - 0.5) * 4); r.rotation.set(rnd(i, 3) * 3, rnd(i, 4) * 3, 0); cena.add(r);
  }
  const torre = new THREE.Group(); torre.position.y = 0.8; cena.add(torre);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.62 - (i + 1) * 0.05, 0.62 - i * 0.05, 0.8, 16), lam(i % 2 ? '#1b2552' : '#f4f6ff'));
    s.position.y = 0.4 + i * 0.8; torre.add(s);
  }
  const lanterna = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.55, 12), brilho('#ffe9a0')); lanterna.position.y = 5.1; torre.add(lanterna);
  const teto = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.5, 12), lam('#1b2552')); teto.position.y = 5.65; torre.add(teto);
  const luz = new THREE.PointLight('#ffd36a', 8, 14, 1.4); luz.position.y = 5.1; torre.add(luz);
  const pivo = new THREE.Group(); pivo.position.y = 5.1; torre.add(pivo);
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(2.4, 26, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe7a0', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  feixe.rotation.z = Math.PI / 2; feixe.position.x = 13; pivo.add(feixe);

  const varanda = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 16), lam('#1b2552')); varanda.position.y = 4.82; torre.add(varanda);
  const grade = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.015, 4, 24), lam('#8a9fd4')); grade.rotation.x = Math.PI / 2; grade.position.y = 5.05; torre.add(grade);
  const faroleiro = pessoa('#2d3d7a', '#c58b5a', '#1b2552', 0.42); torre.add(faroleiro.g);
  const gaivotas = Array.from({ length: 4 }, () => { const b = passaro('#f4f6ff', 0.32); cena.add(b); return b; });
  const espuma = Array.from({ length: 14 }, (_, i) => { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), lam('#f4f6ff')); cena.add(f); return f; });
  const est = new THREE.BufferGeometry(), pos = [];
  for (let i = 0; i < 500; i++) { const a = rnd(i) * Math.PI * 2, e = 0.12 + rnd(i, 1) * 1.2; pos.push(Math.cos(a) * 35, Math.sin(e) * 30, Math.sin(a) * 35); }
  est.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  cena.add(new THREE.Points(est, new THREE.PointsMaterial({ color: '#fff4c9', size: 1, sizeAttenuation: false, fog: false })));

  const barco = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 1.1), lam('#8a9fd4'));
  const pescador = pessoa('#4c62a8', '#c58b5a', '#ffd36a', 0.45); pescador.g.position.set(0, 0.12, 0.2); barco.add(pescador.g);
  const lampiao = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), brilho('#ffd36a')); lampiao.position.set(0, 0.5, -0.4); barco.add(lampiao);
  cena.add(barco);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 90);
  return {
    cena, cam, update(t, tempo) {
      agua.onda(tempo, 0.24);
      pivo.rotation.y = tempo * 0.7 + t * 5;
      // o faroleiro dá a volta na varanda, um passo atrás do feixe
      const fa = pivo.rotation.y - 0.9;
      faroleiro.g.position.set(Math.cos(fa) * 0.5, 4.85, -Math.sin(fa) * 0.5); faroleiro.g.rotation.y = fa;
      faroleiro.bracos[0].rotation.x = Math.sin(tempo * 4) * 0.5; faroleiro.bracos[1].rotation.x = -Math.sin(tempo * 4) * 0.5;
      gaivotas.forEach((b, i) => {
        const ga = tempo * (0.35 + i * 0.07) + i * 1.6, gr = 3 + i * 0.9;
        b.position.set(Math.cos(ga) * gr, 6 + i * 0.5 + Math.sin(tempo * 0.9 + i) * 0.4, Math.sin(ga) * gr);
        b.rotation.y = -ga; b.rotation.z = 0.3; b.bate(tempo + i * 2, 5);
      });
      // a onda quebra na pedra em rajadas
      espuma.forEach((f, i) => {
        const ciclo = (tempo * 0.5 + i * 0.37) % 1, ang = i * 2.4;
        f.visible = ciclo < 0.6;
        const k = ciclo / 0.6;
        f.position.set(Math.cos(ang) * (2.6 + k * 0.6), k * 1.8 - k * k * 1.6, Math.sin(ang) * (2.6 + k * 0.6));
        f.scale.setScalar(0.4 + k * 1.2);
      });
      pescador.bracos[1].rotation.x = -1.4 + Math.sin(tempo * 1.2) * 0.2;
      const a = 0.6 + t * Math.PI * 1.1, r = 10.5 - t * 3;
      cam.position.set(Math.cos(a) * r, 1.6 + t * 1.2, Math.sin(a) * r);
      // olha um pouco à direita do farol: ele fica à esquerda, livre da ficha
      const k = largo(cam);
      cam.lookAt(Math.cos(a + Math.PI / 2) * -3.2 * k, 3.2 - (1 - k) * 2.4, Math.sin(a + Math.PI / 2) * -3.2 * k);
      const b = a + 0.5;
      barco.position.set(Math.cos(b) * 8, 0.15 + Math.sin(tempo * 1.8) * 0.08, Math.sin(b) * 8); barco.rotation.y = -b;
    },
  };
}

// ---------- Bumba: grua em volta da roda; o boi pula no compasso ----------
function bumba() {
  const cena = new THREE.Scene();
  const fundo = new THREE.Color('#3d0a1e');
  cena.background = fundo; cena.fog = new THREE.Fog(fundo, 8, 26);
  cena.add(new THREE.HemisphereLight('#ff7aa0', '#1a0610', 1.1));
  const focos = ['#ffc24a', '#ff7aa0', '#fff0c8'].map((c, i) => { const s = new THREE.PointLight(c, 10, 14, 1.2); s.position.set(Math.cos(i * 2.1) * 4, 4, Math.sin(i * 2.1) * 4); cena.add(s); return s; });
  const chao = new THREE.Mesh(new THREE.CircleGeometry(12, 40), lam('#6e1230')); chao.rotation.x = -Math.PI / 2; cena.add(chao);
  const roda = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.9, 40), brilho('#ffc24a')); roda.rotation.x = -Math.PI / 2; roda.position.y = 0.01; cena.add(roda);

  const boi = new THREE.Group(); cena.add(boi);
  const saia = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.4, 0.9, 16, 1, true), lam('#a81e3c', { side: THREE.DoubleSide })); saia.position.y = 0.6; boi.add(saia);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.1, 0.03, 4, 24), lam('#ffc24a')); f.rotation.x = Math.PI / 2; f.position.y = 0.35 + i * 0.25; boi.add(f); }
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), lam('#fff0c8')); corpo.scale.set(1.15, 0.6, 0.85); corpo.position.y = 1.25; boi.add(corpo);
  const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.7), lam('#fff0c8')); cabeca.position.set(1.15, 1.75, 0); boi.add(cabeca);
  for (const z of [-0.25, 0.25]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.45, 6), lam('#ffc24a')); c.position.set(1.2, 2.15, z); c.rotation.z = -0.4; boi.add(c); }
  const fitas = new THREE.Group(); fitas.position.y = 1.3; cena.add(fitas);
  const cores = ['#ff7aa0', '#ffc24a', '#e0405a', '#fff0c8'];
  for (let i = 0; i < 18; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.6, 0.02), lam(cores[i % 4])); const a = i / 18 * Math.PI * 2;
    f.position.set(Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3); f.rotation.set(0.5, -a, 0.3); fitas.add(f);
  }
  const brincantes = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const p = pessoa(cores[i % 4], ['#a8503c', '#6e1230', '#e0405a'][i % 3], '#ffc24a', 1.5);
    // fitas penduradas na aba do chapéu
    for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.01), lam(cores[(i + f + 1) % 4])); const fa = f / 4 * Math.PI * 2; fi.position.set(Math.cos(fa) * 0.38, 1.1, Math.sin(fa) * 0.38); p.g.add(fi); }
    p.g.position.set(Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6); p.g.lookAt(0, 0, 0); cena.add(p.g); brincantes.push(p);
  }
  // pés do miolo embaixo da saia e o rabo
  const pes = [-0.3, 0.3].map(z => { const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.35, 6), lam('#3d0a1e')); pe.position.set(0, 0.17, z); boi.add(pe); return pe; });
  const rabo = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), lam('#ffc24a')); rabo.position.set(-1.25, 1.2, 0); rabo.rotation.z = 0.6; boi.add(rabo);
  // cordão de bandeirinhas em volta, no alto
  const bandeiras = new THREE.Group(); bandeiras.position.y = 4.2; cena.add(bandeiras);
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 3), lam(cores[i % 4]));
    f.position.set(Math.cos(a) * 5.4, -Math.abs(Math.sin(i / 36 * Math.PI * 6)) * 0.5, Math.sin(a) * 5.4); f.rotation.x = Math.PI; bandeiras.add(f);
  }
  const conf = new THREE.BufferGeometry(), cp = [];
  for (let i = 0; i < 260; i++) cp.push((rnd(i) - 0.5) * 14, rnd(i, 1) * 8, (rnd(i, 2) - 0.5) * 14);
  conf.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
  const confete = new THREE.Points(conf, new THREE.PointsMaterial({ color: '#ffc24a', size: 2, sizeAttenuation: false }));
  cena.add(confete);

  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  return {
    cena, cam, update(t, tempo) {
      const batida = Math.abs(Math.sin(tempo * Math.PI * 2)); // 120 bpm
      boi.position.y = batida * 0.35; boi.rotation.y = tempo * 0.9 + t * 4; boi.rotation.z = Math.sin(tempo * Math.PI * 2) * 0.08;
      fitas.rotation.y = -tempo * 1.2 - t * 6;
      brincantes.forEach((p, i) => {
        const b = tempo * Math.PI * 2 + i * 0.8;
        p.g.position.y = Math.abs(Math.sin(b)) * 0.4;
        p.bracos[0].rotation.z = -2.2 + Math.sin(b) * 0.6; p.bracos[1].rotation.z = 2.2 - Math.cos(b) * 0.6;
      });
      pes.forEach((pe, i) => { pe.position.x = Math.sin(tempo * Math.PI * 4 + i * Math.PI) * 0.15; });
      rabo.rotation.z = 0.6 + Math.sin(tempo * Math.PI * 4) * 0.3;
      bandeiras.rotation.y = Math.sin(tempo * 0.5) * 0.05;
      focos.forEach((s, i) => { s.intensity = 6 + 8 * Math.abs(Math.sin(tempo * Math.PI * 2 + i)); });
      confete.position.y = -((tempo * 0.8) % 8); confete.rotation.y = tempo * 0.1;
      const a = -0.6 + t * Math.PI * 1.3, r = 10 - t * 3.5;
      cam.position.set(Math.cos(a) * r, 5.5 - t * 3.2, Math.sin(a) * r);
      cam.lookAt(0, 1.1 - (1 - largo(cam)) * 1.6, 0);
    },
  };
}

// ---------- Sonho de Ferro: travelling ao lado do trem no sertão ----------
function ferro() {
  const cena = new THREE.Scene();
  const ceu = new THREE.Color('#f2a948');
  cena.background = ceu; cena.fog = new THREE.Fog(ceu, 12, 60);
  cena.add(new THREE.HemisphereLight('#f7d27e', '#6b2f14', 1.4));
  const sol = new THREE.DirectionalLight('#fff0c8', 1.8); sol.position.set(0, 2, -10); cena.add(sol);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(7, 40), brilho('#fbefd0')); disco.position.set(4, 3, -55); cena.add(disco);

  const geo = new THREE.PlaneGeometry(200, 80, 80, 30); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const z = p[i + 2]; p[i + 1] = z < -6 ? (Math.sin(p[i] * 0.08) + Math.sin(p[i] * 0.21 + 1)) * Math.min(3, (-z - 6) * 0.15) : 0; }
  geo.computeVertexNormals();
  cena.add(new THREE.Mesh(geo, lam('#a84d1c')));

  const cacto = lam('#3a1a0e');
  for (let k = 0; k < 40; k++) {
    const g = new THREE.Group(), h = 1.4 + rnd(k) * 1.6;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, h, 6), cacto); tr.position.y = h / 2; g.add(tr);
    for (const s of [-1, 1]) {
      const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 6), cacto); bh.rotation.z = Math.PI / 2; bh.position.set(s * 0.25, h * 0.5 + s * 0.15, 0); g.add(bh);
      const bv = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 6), cacto); bv.position.set(s * 0.42, h * 0.5 + s * 0.15 + 0.32, 0); g.add(bv);
    }
    g.position.set((rnd(k, 1) - 0.5) * 120, 0, -3 - rnd(k, 2) * 22 * (k % 3 ? 1 : -0.2)); cena.add(g);
  }
  const ferroMat = lam('#1a0d08');
  for (let i = -1; i <= 1; i += 2) { const tr = new THREE.Mesh(new THREE.BoxGeometry(200, 0.06, 0.06), lam('#6b2f14')); tr.position.set(0, 0.05, i * 0.5); cena.add(tr); }
  const dorm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.04, 1.4), lam('#3a1a0e'), 300);
  const m = new THREE.Matrix4(); for (let i = 0; i < 300; i++) { m.makeTranslation(-100 + i * 0.67, 0.02, 0); dorm.setMatrixAt(i, m); } cena.add(dorm);

  const trem = new THREE.Group(); cena.add(trem);
  const loco = new THREE.Group(); trem.add(loco);
  const cald = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 12), ferroMat); cald.rotation.z = Math.PI / 2; cald.position.set(0.6, 0.95, 0); loco.add(cald);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 1.1), ferroMat); cab.position.set(-0.9, 1.15, 0); loco.add(cab);
  const cham = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.6, 8), ferroMat); cham.position.set(1.3, 1.6, 0); loco.add(cham);
  const janela = brilho('#f7d27e');
  for (let v = 2; v <= 5; v++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.1), lam('#3a1a0e')); w.position.set(-v * 2.7 - 0.6, 0.95, 0); trem.add(w);
    for (let j = 0; j < 3; j++) { const jn = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), janela); jn.position.set(-v * 2.7 - 1.4 + j * 0.8, 1.1, 0.56); trem.add(jn); }
  }
  // rodas em todos os carros
  const rodas = [];
  for (const x of [1.2, 0.2, -0.9]) for (const z of [-0.5, 0.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 10), lam('#6b2f14')); r.rotation.x = Math.PI / 2; r.position.set(x, 0.3, z); loco.add(r); rodas.push(r); }
  for (let v = 1; v <= 5; v++) for (const dx of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 8), lam('#6b2f14')); r.rotation.x = Math.PI / 2; r.position.set(-v * 2.7 - 0.6 + dx, 0.22, z); trem.add(r); rodas.push(r); }
  // o último vagão é uma prancha com a casa da família e a família acenando
  const prancha = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 1.2), lam('#3a1a0e')); prancha.position.set(-1 * 2.7 - 0.6, 0.45, 0); trem.add(prancha);
  const casinha = new THREE.Group(); casinha.position.set(-1 * 2.7 - 1.1, 0.52, 0); trem.add(casinha);
  const pc = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.9), lam('#d9772a')); pc.position.y = 0.4; casinha.add(pc);
  const tc = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.5, 4), lam('#6b2f14')); tc.position.y = 1.05; tc.rotation.y = Math.PI / 4; casinha.add(tc);
  const jc = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.25), janela); jc.position.set(0, 0.45, 0.46); casinha.add(jc);
  const familia = [['#f7d27e', 0.62], ['#a84d1c', 0.56], ['#fbefd0', 0.4]].map(([cor, alt], i) => {
    const p = pessoa(cor, '#6b2f14', i === 0 ? '#3a1a0e' : null, alt); p.g.position.set(-1 * 2.7 + 0.1 + i * 0.35, 0.52, 0.25); p.g.rotation.y = 0.4; trem.add(p.g); return p;
  });
  // postes de telégrafo passando: dão velocidade ao travelling
  const postes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.06, 3, 5), lam('#3a1a0e'), 40);
  for (let i = 0; i < 40; i++) { m.makeTranslation(-60 + i * 6, 1.5, -2.2); postes.setMatrixAt(i, m); } cena.add(postes);
  const fio = new THREE.Mesh(new THREE.BoxGeometry(240, 0.015, 0.015), lam('#3a1a0e')); fio.position.set(0, 2.85, -2.2); cena.add(fio);
  const urubus = Array.from({ length: 3 }, () => { const b = passaro('#1a0d08', 0.5); cena.add(b); return b; });
  const fumaca = [];
  for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), lam('#f7d27e')); cena.add(f); fumaca.push(f); }

  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  return {
    cena, cam, update(t, tempo) {
      const x = -8 + t * 22;
      trem.position.x = x;
      fumaca.forEach((f, i) => {
        const k = ((tempo * 0.6 + i / 10) % 1);
        f.position.set(x + 1.3 - k * 6, 2 + k * 2.6, Math.sin(i + tempo) * 0.3); f.scale.setScalar(0.5 + k * 2.2);
      });
      rodas.forEach(r => { r.rotation.y = -tempo * 6 - t * 40; });
      familia.forEach((p, i) => { p.bracos[1].rotation.z = 2.4 + Math.sin(tempo * 5 + i) * 0.5; p.g.position.y = 0.52 + Math.abs(Math.sin(tempo * 7 + i)) * 0.02; });
      urubus.forEach((b, i) => {
        const ua = tempo * 0.25 + i * 2.1;
        b.position.set(x + 4 + Math.cos(ua) * 4, 7 + i * 0.6, -6 + Math.sin(ua) * 3); b.rotation.y = -ua; b.rotation.z = 0.25; b.bate(tempo + i, 2.5);
      });
      cam.position.set(x - 5 + t * 6, 1.1 + t * 0.6, 7.5 - t * 1.5);
      cam.lookAt(x - 2.5, 1.2, -1);
    },
  };
}

export function criaMundos() {
  return { mare: mare(), farol: farol(), bumba: bumba(), ferro: ferro() };
}
