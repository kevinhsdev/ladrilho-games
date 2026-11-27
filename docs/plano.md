# Ladrilho Jogos · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page de uma página para o estúdio fictício Ladrilho Jogos, com console 3D ao vivo cuja tela roda os jogos em pixel art e na qual a câmera mergulha com a rolagem.

**Architecture:** Um canvas WebGL fixo (Three.js) atrás da página desenha o console. A tela do console é uma `CanvasTexture` de um canvas 2D 160×144 onde cada jogo é desenhado em pixel art procedural (paleta de 8 tons + Bayer). Um roteiro puro mapeia o progresso da rolagem (Lenis) para pose da câmera e cena da tela; no mergulho, um canvas 2D de tela cheia com `image-rendering: pixelated` assume a mesma cena.

**Tech Stack:** Vite 6, three 0.17x, lenis 1.3.x, @fontsource (Bricolage Grotesque, Instrument Sans, Geist Mono), node:test.

**Spec:** `docs/2026-11-26-ladrilho-design.md`

## Global Constraints
- Paleta: `#0E0D13` fundo, `#F2EDE3` texto, `#2445FF` marca, `#FFC73A` acento único, console `#E9E1D2`.
- Curva padrão `cubic-bezier(.16,1,.3,1)`; textos 0,7–1,1 s; botões 0,18 s.
- Sem vídeo, sem fotos, sem glitch nem aberração cromática; zero créditos.
- Celular: dpr ≤ 1,5; movimento reduzido: sem mergulho, quadros parados; sem WebGL: fallback estático.
- Tudo fictício e avisado no rodapé.

## Review Focus
- Rolagem rápida/roda forte: a câmera não pode pular um jogo (freio da roda + roteiro contínuo).
- Redimensionar a janela no meio do mergulho: o canvas de tela cheia e a câmera se refazem sem salto.
- Aba em segundo plano: o laço dorme e retoma sem acumular delta (dt limitado a 1/30 s).
- Teclado: Tab percorre nav, botões e links; foco visível sobre o fundo 3D.
- Sem WebGL ou movimento reduzido: todo o conteúdo legível, nenhum texto escondido esperando animação.

---

### Task 1: Base do projeto e lógica pura testada
**Files:** Create `package.json`, `index.html`, `src/main.js`, `src/estilo.css`, `src/motion/rolagem.js` (copiado do Torra), `src/pixel/bayer.js`, `src/roteiro.js`, `tests/logica.test.mjs`.
**Interfaces — Produces:**
- `pontilha(v: number, x: number, y: number, n = 8): number` → índice 0..n-1 na rampa, com limiar Bayer 4×4.
- `ROTEIRO: Array<{id, de, ate}>` e `pose(p: number): {cam:[x,y,z], alvo:[x,y,z], giro:number, mergulho:0..1, cena:string, t:0..1}` com p = progresso 0..1 da página.
- [ ] Testes: `pontilha(0,…)===0`, `pontilha(1,…)===7`, média de `pontilha(.5,x,y)` num bloco 4×4 ≈ 3,5±0,5; `pose` contínua (|Δcam| < 0,2 para Δp=0,001 em 1000 amostras), `pose(0).cena==='menu'`, cada jogo aparece com `mergulho===1` em algum p.
- [ ] Rodar `node --test tests/` → FAIL, implementar, PASS.

### Task 2: Console 3D e cena
**Files:** `src/gl/cena.js`, `src/gl/console.js`.
**Interfaces:** `criaCena(canvas) → {render(pose, mouse, dt), medir(), tela: HTMLCanvasElement, projetaTela(): DOMRect} | null`.
- [ ] Console: corpo arredondado creme esmaltado, moldura escura da tela 10:9, d-pad, A/B cobalto, start/select, grade de alto-falante, ranhura do cartucho; RoomEnvironment + key light quente e rim frio; sombra de contato suave.
- [ ] Giro por mouse com mola amortecida (±18°). Laço só desenha quando há mudança; dt ≤ 1/30.
- [ ] Conferir no navegador em 1440.

### Task 3: Telas dos jogos em pixel art
**Files:** `src/pixel/telas.js`.
**Interfaces:** `desenha(ctx, cena: 'boot'|'menu'|'mare'|'farol'|'bumba'|'ferro', t: number, tempo: number, w=160, h=144)`.
- [ ] Boot (ladrilhos assentando + logo), menu (3 cartuchos), Maré Alta (barco nos mangues, água pontilhada), Faroleiro (noite, feixe varrendo, ondas), Bumba (boi dançando no compasso, fitas), Sonho de Ferro (trem em silhueta no sertão). Paleta de 8 tons por jogo, Bayer nos degradês.

### Task 4: Mergulho, conteúdo e seções
**Files:** `index.html`, `src/estilo.css`, `src/main.js`, `src/ui/revela.js`.
- [ ] Seções do spec com todos os textos (Ladrilho, jogos, Sonho de Ferro, estúdio, vagas, imprensa, contato, rodapé).
- [ ] Mergulho: quando `projetaTela()` cobre a viewport, canvas de tela cheia pixelado assume a cena com o mesmo tamanho de pixel; ficha do jogo entra por tempo.
- [ ] Carregador com boot real; nav no padrão da casa (trilho de vidro, luz da seção, folha no celular); rodapé LADRILHO em ladrilhos.

### Task 5: Celular, movimento reduzido, fallback, auditoria
- [ ] 390 px, reduzido, sem WebGL, teclado, console limpo, `vite build` e peso; `site-auditoria`; README com decisões e origem da mídia.
