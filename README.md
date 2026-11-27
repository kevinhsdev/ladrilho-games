# Ladrilho Jogos

Site protótipo de um estúdio de jogos **fictício** do Recife, feito pela Apolo Studio como peça de portfólio.

**Ao vivo:** https://kevinhsdev.github.io/ladrilho-games/ (publicado pelo GitHub Actions a cada push no `main`)

A ideia em uma frase: **o console é o hero**. Um console portátil em 3D, feito todo em código, chega girando e assenta na frente de uma parede de azulejos. Rolando a página, a câmera mergulha na tela e cada jogo do estúdio vira um mundo 3D de verdade em pixel art. Entre um jogo e outro, o cartucho sai da fenda e o próximo encaixa.

Não há vídeo nem foto de cena: tudo o que se move é geometria e shader rodando ao vivo. O site inteiro pesa menos de 1 MB.

> A Ladrilho Jogos, seus jogos, números, prêmios, pessoas e endereços são inventados. O site avisa isso no rodapé e está marcado como `noindex`.

## O que tem na página

| Trecho | O que acontece |
|---|---|
| Carregamento | A tela do console liga com ladrilhos assentando; a contagem segue o carregamento real das fontes e dos primeiros quadros. |
| Hero | Console 3D (esmalte creme com craquelê, botões cobalto, relevo de azulejo, serigrafia) que segue o mouse com mola amortecida. Três cartuchos flutuam em volta. Atrás, uma parede de 1.100 azulejos que assenta do centro para fora e levanta onde o mouse passa. |
| Os jogos | A câmera entra na tela e o mundo do jogo ocupa a janela inteira, com a mesma grade de pixel: **Maré Alta** (canal entre mangues, barqueiro, garças), **Faroleiro** (volta na pedra do farol com o feixe varrendo a noite), **Bumba** (roda de bumba-meu-boi a 120 bpm). |
| Troca de cartucho | Em cada virada a câmera recua, o cartucho sobe e sai voando, o próximo chega e encaixa; a tela apaga numa linha como tubo e liga com clarão. |
| Sonho de Ferro | O jogo em produção: trem pelo sertão com a família e a casa em cima do vagão, e a contagem de dias até 2027. |
| Estúdio, vagas, imprensa, newsletter | Papel claro com faixa de azulejos que vira com a rolagem, números que contam, retratos da equipe que assentam pixel a pixel, lista de vagas e o rodapé com LADRILHO montado em ladrilhos. |

## Rodar

Precisa de Node 18 ou mais novo.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # testes da lógica (roteiro da câmera, troca de cartucho, pontilhado)
npm run build    # gera dist/, estático
npm run preview  # serve o dist/ localmente
```

## Como funciona

- **Palco fixo e roteiro de câmera.** O trecho dos jogos é um bloco de 1100vh com um palco `sticky`. O progresso da rolagem (0 a 1) entra em `pose(p)` (`src/roteiro.js`), uma função pura e testada que devolve a posição da câmera, o enquadramento, o quanto já mergulhou, o capítulo e a troca de cartucho em andamento. A rolagem é suavizada com Lenis.
- **Pixel de verdade.** Cada mundo é desenhado em baixa resolução (240 × 216 na tela do console) e passa por um shader que converte a luminância numa rampa de 8 tons do jogo com pontilhado Bayer 4 × 4. No mergulho, o mesmo mundo é desenhado numa grade do tamanho da janela, com o mesmo tamanho de pixel, e entra por cima quando a tela do console cobre a janela.
- **Tudo em primitivas.** Console, cartuchos, mangue, farol, boi e trem são montados com geometria do three.js em `src/gl/`. Os rótulos dos cartuchos e a tela de carregamento são pixel art desenhada ao vivo em `src/pixel/telas.js`.
- **Celular.** Em tela em pé o console sobe para a metade de cima, a câmera abre o campo e os mundos reenquadram o assunto. Os efeitos de passar o mouse só existem em aparelhos com mouse.
- **Acessibilidade.** Com movimento reduzido, sem WebGL2 ou sem JavaScript, a página vira um fluxo normal, com um quadro parado de cada jogo e todo o texto visível. Navegação por teclado com foco visível, link para pular o palco e menu do celular fechando com Esc.

## Estrutura

```
index.html              página e textos
src/main.js             carregamento, laço do palco, capítulos, nav, entradas, retratos
src/roteiro.js          pose(p) e troca(p): o roteiro da câmera
src/estilo.css          tokens, layout, estados e versões paradas
src/gl/cena.js          renderer, luz, parede de azulejos, pixelização, mergulho, troca
src/gl/console.js       o console e os cartuchos
src/gl/mundos.js        os quatro mundos dos jogos
src/pixel/telas.js      pixel art 2D (carregamento, rótulos, interface da tela)
src/pixel/bayer.js      pontilhado Bayer 4×4
src/motion/rolagem.js   Lenis com freio na roda do mouse
public/equipe/          retratos da equipe, 48×48
tests/                  node:test
docs/                   direção, plano, decisões e auditoria
```

## Colocar dentro de outro site

O build usa caminhos relativos (`base: './'` em `vite.config.js`), então o `dist/` funciona tanto na raiz de um domínio quanto numa subpasta, por exemplo `/prototipos/ladrilho/`, sem mudar nada. Também pode entrar num `<iframe>` de página inteira.

Antes de publicar, decida se ele deve aparecer no Google: hoje o `index.html` tem `<meta name="robots" content="noindex, nofollow">`. Os links de loja, kit de imprensa, lista de desejos e redes sociais apontam para `#` de propósito.

## Stack

Vite 6 · three.js 0.183 · Lenis · Bricolage Grotesque, Instrument Sans e Geist Mono (Fontsource) · node:test

## Créditos

- Direção, código e conteúdo: Apolo Studio.
- Retratos da equipe (pessoas fictícias): gerados por IA e reduzidos para pixel art de 48 × 48.
- Todo o resto (3D, pixel art, textos) foi feito para este projeto.

Código sob licença [MIT](LICENSE).
