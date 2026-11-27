# Decisões do projeto (registro interno)

`npm install && npm run dev` (ou `npm run build`). Testes da lógica: `npm test`.

**Empresa fictícia.** Tudo (nomes, números, prêmio, endereço) é inventado e avisado no rodapé; `noindex`.

## Ideia
O estúdio cabe na palma da mão: um console 3D (feito em código) gira com o mouse; rolar é mergulhar na tela dele. Cada jogo é um mundo 3D pequeno, desenhado em baixa resolução e reduzido à rampa de 8 tons do jogo com Bayer 4×4. A tela do console e o mergulho em tela cheia usam a mesma grade de pixel.

## Técnicas (catálogo REA)
Pixel por quantização + Bayer (Ceru), objeto que gira com o mouse e título atrás (Blip, mas com 3D real), mergulho pela tela (íris do Classe G virou o recorte da tela), câmera em trilho por roteiro puro (Ping), freio da roda e carregamento real (Sulko).

## Arquivos
- `src/roteiro.js` progresso → pose da câmera (testado em `tests/`).
- `src/gl/cena.js` estúdio, passe de pixel, tela, mergulho. `console.js` o console e os cartuchos. `mundos.js` os 4 mundos.
- `src/pixel/` Bayer, fonte 3×5, interface da tela, carregamento e fallback 2D.
- `docs/` design aprovado e plano.

## Mídia
Nenhuma foto, vídeo ou crédito: tudo é geometria e código. Custo: 0 cópias Profitize, 0 créditos Higgsfield.

## Rodada 2 (nota 8 → 10), 2026-11-26

- **Letreiro "LADRILHO" no fundo do hero saiu.** No lugar, uma parede de azulejos 3D (1.100 peças instanciadas, vidrado escuro com vinheta) atrás do console: assenta do centro para fora na chegada e levanta uma onda onde o mouse passa. A marca vira matéria em vez de texto.
- **Troca de cartucho entre os jogos** (`roteiro.js: troca(p)`, testado): em cada virada de capítulo a câmera recua, o cartucho do jogo sobe da fenda e sai voando, o próximo chega do outro lado e encaixa com um clique; a tela apaga numa linha como tubo e liga com clarão. Cartuchos novos: LADRILHO (menu) e SONHO FERRO.
- **Console mais rico, em código**: duas cascas com junta, craquelê no esmalte (rugosidade e relevo), serigrafia (marca "Ladrilho POCKET", A/B, SELECT/START, moldura), roda de volume, chave de ligar, porta de fone, fenda do cartucho. O modelo 3D gerado no Higgsfield ficou de fora: 5 a 38 créditos e a tela precisa de geometria exata para o shader.
- **Mundos com gente e bicho**: barqueiro com vara, garças e palafita (Maré); faroleiro andando na varanda, gaivotas, espuma na pedra, pescador com lampião (Faroleiro); brincantes com braços e fitas, pés e rabo do boi, cordão de bandeirinhas (Bumba); rodas girando, postes de telégrafo, urubus e a família acenando com a casa em cima do vagão (Sonho de Ferro).
- **Papel mais vivo**: faixa de azulejos que vira de creme para cobalto com a rolagem, títulos palavra a palavra em todas as seções, entradas em cascata, retratos que assentam pixel a pixel na ordem do Bayer.
- **Retratos da equipe**: gerados no Higgsfield (GPT Image 2.6, 6 × 0,75 = 4,5 créditos), reduzidos para 48 × 48 com 20 cores (`public/equipe/`, 18 KB no total). Pessoas fictícias.
