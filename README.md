# Ladrilho Jogos · teste nível Profitize da Apolo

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
