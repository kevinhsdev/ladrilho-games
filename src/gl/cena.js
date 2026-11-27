// Palco 3D: o console, a luz de estúdio e os mundos dos jogos.
// Cada mundo é desenhado em baixa resolução e passa pelo pixel: luminância → rampa de 8 tons
// do jogo com Bayer 4×4. O resultado vai para a tela do console e, no mergulho, para a janela inteira
// (mesma grade de pixel). Sem WebGL devolve null.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { criaConsole, criaCartucho, TELA } from './console.js';
import { criaMundos, RAMPAS } from './mundos.js';
import { desenhaUi, JOGOS } from '../pixel/telas.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const QUANT = `
uniform sampler2D tMundo; uniform vec3 uRampa[8];
varying vec2 vUv;
const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){
  vec3 c = texture2D(tMundo, vUv).rgb;
  float l = pow(clamp(dot(c, vec3(.2126, .7152, .0722)), 0., 1.), 1. / 2.2);
  ivec2 p = ivec2(mod(gl_FragCoord.xy, 4.));
  float s = l * 7., b = floor(s);
  int k = int(min(7., b + step((B[p.y * 4 + p.x] + .5) / 16., s - b)));
  gl_FragColor = vec4(uRampa[k], 1.);
}`;

export function criaCena(canvas) {
  let r;
  try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { return null; }
  if (!r.capabilities.isWebGL2) { r.dispose(); return null; }
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;

  // ---------- estúdio ----------
  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.55;
  const chave = new THREE.DirectionalLight(0xfff1dc, 2.2); chave.position.set(-2, 3, 3); cena.add(chave);
  const recorte = new THREE.DirectionalLight(0x6f86ff, 2.4); recorte.position.set(2.5, 1, -2); cena.add(recorte);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);

  // ---------- pixel ----------
  const alvoRT = (w, h) => new THREE.WebGLRenderTarget(w, h, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthBuffer: true });
  const TW = 240, TH = 216; // tela 10:9
  const rtMundoTela = alvoRT(TW, TH), rtTela = alvoRT(TW, TH);
  const rtMundoFull = alvoRT(4, 4), rtFull = alvoRT(4, 4);
  const linear = hexs => hexs.map(h => new THREE.Color(h)); // Color(hex) já guarda em linear
  const rampas = Object.fromEntries(Object.entries(RAMPAS).map(([k, v]) => [k, linear(v)]));
  const quant = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: QUANT, uniforms: { tMundo: { value: null }, uRampa: { value: rampas.mare } }, depthTest: false, depthWrite: false });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cenaQuad = new THREE.Scene(), quad = new THREE.Mesh(tri, quant); quad.frustumCulled = false; cenaQuad.add(quad);
  const camQuad = new THREE.OrthographicCamera();
  const mundos = criaMundos();

  function pixeliza(id, rtM, rtQ) {
    const m = mundos[id];
    m.cam.aspect = rtM.width / rtM.height; m.cam.updateProjectionMatrix();
    r.setRenderTarget(rtM); r.render(m.cena, m.cam);
    quant.uniforms.tMundo.value = rtM.texture; quant.uniforms.uRampa.value = rampas[id];
    r.setRenderTarget(rtQ); r.render(cenaQuad, camQuad);
    r.setRenderTarget(null);
  }

  // ---------- console e a tela (mundo + interface por cima) ----------
  const ui = document.createElement('canvas'); ui.width = 160; ui.height = 144;
  const uiCtx = ui.getContext('2d');
  const uiTex = new THREE.CanvasTexture(ui);
  uiTex.magFilter = uiTex.minFilter = THREE.NearestFilter; uiTex.generateMipmaps = false; uiTex.colorSpace = THREE.SRGBColorSpace;
  const telaMat = new THREE.ShaderMaterial({
    uniforms: { tMundo: { value: rtTela.texture }, tUi: { value: uiTex }, uLiga: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tMundo, tUi; uniform float uLiga; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tMundo, vUv).rgb; vec4 u = texture2D(tUi, vUv);
        c = mix(c, u.rgb, u.a);
        // linhas da tela e um vinhetado de vidro, bem leves
        float lin = .95 + .05 * step(.5, fract(vUv.y * 216.));
        vec2 d = vUv - .5; c *= lin * (1. - dot(d, d) * .5) * uLiga;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  const { grupo } = criaConsole(telaMat);
  cena.add(grupo);

  // sombra de contato: o console flutua sobre alguma coisa
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d'), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.08; cena.add(sombra);

  // os três cartuchos flutuando em volta no hero; saem quando a rolagem começa
  const CART = [['mare', [-0.92, 0.72, -0.4], [0.2, 0.5, -0.25]], ['farol', [0.98, 0.3, -0.6], [-0.15, -0.6, 0.2]], ['bumba', [0.72, -0.78, 0.3], [0.3, -0.35, -0.15]]];
  const cartuchos = CART.map(([id, pos, rot]) => { const c = criaCartucho(id); c.userData = { pos, rot }; cena.add(c); return c; });

  // ---------- mergulho: o mundo em tela cheia, por cima do estúdio ----------
  const fullMat = new THREE.ShaderMaterial({
    uniforms: { tQ: { value: rtFull.texture }, uOpa: { value: 0 } },
    vertexShader: VERT,
    fragmentShader: `uniform sampler2D tQ; uniform float uOpa; varying vec2 vUv;
      void main(){ gl_FragColor = vec4(texture2D(tQ, vUv).rgb, uOpa);
      #include <colorspace_fragment>
      }`,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  });
  const cenaFull = new THREE.Scene(), quadFull = new THREE.Mesh(tri, fullMat); quadFull.frustumCulled = false; cenaFull.add(quadFull);

  // mola amortecida para o mouse (sem quique)
  const mola = { x: 0, y: 0, vx: 0, vy: 0 };
  const alvo = new THREE.Vector3();

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
    r.setPixelRatio(dpr);
    r.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.fov = cam.aspect < 0.8 ? 41 : 30;
    cam.updateProjectionMatrix();
    // grade do mergulho: o mesmo tamanho de pixel que a tela do console tem quando cobre a janela
    const s = Math.max(2, Math.ceil(Math.max(innerWidth / TW, innerHeight / TH)));
    rtMundoFull.setSize(Math.ceil(innerWidth / s), Math.ceil(innerHeight / s));
    rtFull.setSize(rtMundoFull.width, rtMundoFull.height);
  }
  medir();

  const v = new THREE.Vector3();
  function projetaTela() {
    grupo.updateMatrixWorld(); cam.updateMatrixWorld();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set(sx * TELA.w / 2, TELA.y + sy * TELA.h / 2, TELA.z).applyMatrix4(grupo.matrixWorld).project(cam);
      const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }

  /** desenha um quadro; devolve a opacidade do mergulho (0..1) */
  function render(pose, mouse, dt, tempo) {
    const k = 60, c = 2 * Math.sqrt(k);
    mola.vx += (k * (mouse.x - mola.x) - c * mola.vx) * dt; mola.x += mola.vx * dt;
    mola.vy += (k * (mouse.y - mola.y) - c * mola.vy) * dt; mola.y += mola.vy * dt;
    const solto = 1 - pose.mergulho;
    grupo.rotation.y = pose.giro + mola.x * 0.32 * solto;
    grupo.rotation.x = -mola.y * 0.18 * solto;
    cam.filmOffset = cam.aspect > 1 ? -pose.lado * 4.5 : 0;
    // em retrato o texto fica embaixo: sobe o console para a metade de cima
    if (cam.aspect < 0.8) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.2 * (1 - pose.mergulho), innerWidth, innerHeight);
    else cam.clearViewOffset();
    cam.position.set(...pose.cam);
    cam.lookAt(alvo.set(...pose.alvo));
    cam.updateProjectionMatrix();

    // tela do console: no menu, a prévia do jogo selecionado (troca a cada 2,4 s)
    const sel = Math.floor(tempo / 2.4) % 3;
    const mundo = pose.cena === 'menu' ? JOGOS[sel][1] : pose.cena;
    const tm = pose.cena === 'menu' ? (tempo / 2.4) % 1 : pose.t;
    mundos[mundo].update(tm, tempo);
    const rt = projetaTela();
    const cobre = Math.min(rt.width / innerWidth, rt.height / innerHeight);
    const opa = pose.mergulho > 0 ? Math.min(Math.max((cobre - 1) / 0.25, 0), 1) : 0;
    if (opa < 1) { // com o mergulho completo a tela do console está coberta
      pixeliza(mundo, rtMundoTela, rtTela);
      desenhaUi(uiCtx, pose.cena, tempo, sel);
      uiTex.needsUpdate = true;
    }

    const so = pose.soltos;
    cartuchos.forEach((c, i) => {
      const { pos, rot } = c.userData, f = 1 + (1 - so) * 2.2;
      c.visible = so > 0.001;
      c.position.set(pos[0] * f, pos[1] * f + Math.sin(tempo * 0.9 + i * 2) * 0.05, pos[2]);
      c.rotation.set(rot[0] + Math.sin(tempo * 0.6 + i) * 0.08, rot[1] + tempo * 0.15 * (i % 2 ? -1 : 1) + mola.x * 0.3, rot[2]);
      c.scale.setScalar(0.4 + so * 0.6);
    });
    sombra.material.opacity = 1 - pose.mergulho;

    r.autoClear = true;
    if (opa < 1) r.render(cena, cam); else r.clear();
    if (opa > 0) {
      pixeliza(mundo, rtMundoFull, rtFull);
      fullMat.uniforms.uOpa.value = opa;
      r.autoClear = false; r.render(cenaFull, camQuad); r.autoClear = true;
    }
    return opa;
  }

  // quadro parado de um mundo, para movimento reduzido
  function foto(id) {
    mundos[id].update(0.5, 3); pixeliza(id, rtMundoTela, rtTela);
    const px = new Uint8Array(TW * TH * 4);
    r.readRenderTargetPixels(rtTela, 0, 0, TW, TH, px);
    const c = document.createElement('canvas'); c.width = TW; c.height = TH;
    const x = c.getContext('2d'), img = x.createImageData(TW, TH);
    for (let y = 0; y < TH; y++) {
      // o alvo guarda linear e de baixo para cima: vira e volta para sRGB
      for (let i = 0; i < TW * 4; i += 4) {
        const o = (TH - 1 - y) * TW * 4 + i, d = y * TW * 4 + i;
        for (let k = 0; k < 3; k++) { const l = px[o + k] / 255; img.data[d + k] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }
        img.data[d + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  return { render, medir, foto };
}
