# Auditoria · Ladrilho Jogos (teste)
Data: 2026-11-26 · Ambiente: Vite dev (localhost:5182) e `vite build`, navegador do Claude Desktop (Chromium, Intel UHD/ANGLE), 1440×900 e 390×844.

## Bloqueadores
Nenhum.

## Confirmado e corrigido
- Hover disparava no toque → `@media (hover: hover)`.
- Sem JS a página ficava vazia (carga por cima, capítulos invisíveis) → `.no-js` usa o modo estático.
- Recarregar voltava no meio do palco → `scrollRestoration = 'manual'`.
- Marca invisível sobre o papel → tinta escura (`.no-papel`).
- Faroleiro escuro e fora de quadro no celular → luz e enquadramento por proporção.
- Laço 3D custava 5–12 ms → 2 ms (mundo atualiza uma vez, tela coberta não desenha, sem recálculo de normais).

## Conferido
- Fluxo: nav → Jogos (p 0,27, Maré Alta acesa), CTA → Sonho de Ferro (p 0,93), Vagas (luz da nav acompanha), newsletter mostra confirmação (sem envio real: `action="#"`).
- Teclado: ordem de foco nav → hero → capítulo ativo (os inativos ficam fora com `visibility: hidden`); foco amarelo visível.
- Movimento reduzido / sem WebGL: capítulos no fluxo, quadro parado de cada mundo, nenhum texto escondido.
- Console sem erros. Sem rolagem lateral em 390 px.
- Peso: build total 932 KB (JS 158 KB gzip, fontes por subconjunto), zero imagem e zero vídeo.
- SEO: título, descrição, um H1, H2 por seção, `noindex` de propósito (empresa fictícia).

## Não testado
- Safari/iOS real e GPU fraca de celular (medido só por emulação de viewport).
- Lighthouse/CWV de campo.

## Pendências de conteúdo
"Ver na loja", "Baixar o kit", "Adicionar à lista de desejos" e redes apontam para `#` (empresa fictícia).
