# Ladrilho Jogos · site (teste Apolo, nível Profitize)

## Por quê
O Torra Brava ficou "comum": vídeos gerados fracos (460p ampliado) e um filme único que saía do fundo, virava janela e voltava a fundo, confuso. Este teste prova que a Apolo entrega o nível Profitize: câmera de verdade, hero que não existe em outro site, e nenhuma dependência de vídeo gerado. Kevin só quer ver quando estiver nesse nível.

## A empresa (fictícia, tudo inventado de propósito, avisado no rodapé e no README)
- **Ladrilho Jogos**, estúdio independente no Porto Digital, Recife (PE). Fundado em 2017 por Iara Moura (direção criativa) e Tomás Rêgo (engenharia). 34 pessoas, 9 estados.
- **Ideia da marca:** cada pixel é um ladrilho, assentado à mão como azulejo. Jogos curtos, bonitos e brasileiros sem caricatura.
- **Jogos lançados:**
  1. **Maré Alta** (2021) · quebra-cabeça de navegação nos mangues do Capibaribe · PC, Switch · 1,2 mi de jogadores · paleta verde-lama e água.
  2. **Faroleiro** (2023) · roguelite noturno: o feixe do farol defende a costa · PC, PS5, Xbox, Switch · "Melhor Jogo Brasileiro" no BIG Festival 2023 (fictício) · paleta azul-noite e amarelo do feixe.
  3. **Bumba** (2025) · ritmo cooperativo de 1 a 4 pessoas, no compasso do bumba-meu-boi · PC, Switch, celular · paleta vermelho, rosa e dourado.
- **Em produção:** **Sonho de Ferro** · aventura de trem pelo sertão, lançamento 2027, botão "Adicionar à lista de desejos" (link falso #).
- **Estúdio:** números (34 pessoas, 3 jogos, 4,1 mi de jogadores somados, 11 prêmios), cultura (semana de 4 dias, jogo na sexta, remoto ou Recife), 3 vagas abertas (Artista de pixel sênior, Programador(a) de gameplay em Godot, Produtor(a)).
- **Imprensa:** press kit (logo, capturas), contato imprensa@ladrilho.games. Contato geral: oi@ladrilho.games, Rua do Apolo 181, Recife Antigo. Newsletter "Cartucho" (mensal).

## Objetivo, público, sucesso
Público: jogadores, imprensa e candidatos a vaga. Ações: ver os jogos, entrar na lista de desejos de Sonho de Ferro, candidatar-se. Sucesso para o Kevin: a pessoa abre e pensa "isso é Profitize", sem reconhecer nenhuma demo.

## Não-objetivos e anti-objetivos
- Não é loja, nem blog, nem página por jogo (uma página só, com âncoras).
- Anti: vídeo gerado; um filme que vira janela e volta; visual "gamer" genérico (roxo neon, gradiente, fonte quadrada de RPG); glitch e aberração cromática (proibidos pela Apolo); cópia reconhecível do Blip, Ceru ou Classe G.

## Caminhos considerados
- **A · Console como herói (escolhido pelo Kevin).** Um portátil 3D feito em código gira com o mouse; a tela roda cenas dos jogos em pixel art desenhadas ao vivo. A rolagem mergulha a câmera na tela e cada jogo vira um mundo. Zero créditos.
- B · Ilha 3D atravessada em trilho: o mais impressionante, mas pede muitos modelos (créditos ou downloads) e é o mais arriscado.
- C · Partículas que montam cada jogo: rápido e sem custo, mas perto demais do Ping e com pouco "jogo" na mão.

## Direção
**Ideia-assinatura em uma frase:** o estúdio cabe na palma da mão: o console Ladrilho está ligado, e rolar é entrar na tela dele.

**Regra contra a cópia** (base de técnicas: Blip = objeto que gira com o mouse; Ceru = pixel art por quantização e Bayer; Classe G = mergulho por íris). Muda em relação a todas: composição do hero (objeto 3D real em tempo real, não 16 quadros; nada de TV retrô), matéria (azulejo/ladrilho esmaltado), paleta, fontes, e a íris vira o **recorte da tela do console** (retângulo com cantos arredondados), não um círculo.

**Paleta**
| Papel | Hex |
|---|---|
| Fundo noite (tinta) | `#0E0D13` |
| Texto e papel claro | `#F2EDE3` |
| Marca, azulejo cobalto | `#2445FF` |
| Acento único (botão principal, cursor de seleção) | `#FFC73A` |
| Corpo do console (esmalte creme) | `#E9E1D2`, botões cobalto |
Cada jogo tem sua rampa de 8 tons só dentro da tela.

**Fontes:** títulos em Bricolage Grotesque (peso 700–800, tracking −0,03 em display, escala 14/16/20/28/44/72/clamp até 160 px); texto em Instrument Sans 16/1,55; rótulos tipo HUD em Geist Mono 12–13 px caixa alta. Self-host via @fontsource.

**Movimento:** rolagem Lenis com freio da roda (já feito no Torra, `rolagem.js`). Scroll manda na câmera; textos entram por tempo quando o capítulo chega. Curva padrão `cubic-bezier(.16,1,.3,1)` (expo-out), 0,7–1,1 s nos textos, 0,18 s nos botões. Mola no giro do console pelo mouse (amortecida, sem quique).

**Plano de câmera**
1. **Carregamento:** a tela do console liga como um boot (logo Ladrilho em ladrilhos que assentam um a um), contagem real do que carregou.
2. **Hero:** console 3/4 sobre fundo noite, luz de estúdio suave, gira até ±18° com o mouse. A tela roda o "menu de seleção" com os 3 jogos passando. Título gigante atrás do console, inclinando junto (paralaxe de profundidade). Botões: "Ver os jogos" e "Sonho de Ferro".
3. **Manifesto:** a câmera dá a volta lenta no console (órbita de 40°) enquanto o texto "Cada pixel, um ladrilho assentado à mão" entra palavra a palavra.
4. **Jogos ×3:** para cada jogo, a câmera se aproxima até a tela encher a janela e a cena em pixel do jogo assume a página inteira (mesma grade de pixel, sem corte). Lá dentro, a cena anda com a rolagem (barco nos mangues; feixe do farol varrendo; boi dançando no compasso) e a ficha entra ao lado: gênero, plataformas, ano, número, prêmio, botão. Na saída a câmera recua e o console reaparece com o próximo cartucho.
5. **Sonho de Ferro:** a tela mostra o trem em silhueta, com contador até 2027 e botão de lista de desejos.
6. **Estúdio:** console sai de cena; números grandes, cultura, retratos da equipe em pixel art gerados em código (sem fotos).
7. **Vagas, imprensa, contato:** lista limpa sobre papel claro, newsletter "Cartucho". Rodapé com o nome LADRILHO gigante montado em ladrilhos que se assentam com a rolagem.

**Mídia:** toda gerada em código. Console = geometria Three.js (caixa arredondada, d-pad, botões, alto-falante, entrada de cartucho) com PBR e ambiente de estúdio. Cenas dos jogos = pequenas cenas renderizadas a 160×144 e quantizadas para 8 tons com Bayer. Sem fotos, sem vídeo, sem créditos. Se algum modelo pronto for indispensável, peço o ok antes de baixar.

## Restrições
- Pasta `C:\Users\Kevin\OneDrive\Desktop\ladrilho-teste\`, Vite + Three.js + Lenis, sem framework (mesmo stack do Torra).
- Celular: mesma cena com dpr ≤ 1,5, menos sombras, giro pelo inclinar só se não pedir permissão (senão sem giro). Movimento reduzido: quadros parados renderizados, sem mergulho. Sem WebGL: imagens estáticas.
- Checklist da skill: 1440 e 390 px, teclado, console limpo, peso, `site-auditoria`.
- Não publicar; nada no repo da Apolo.

## Fica com quem constrói
Nomes de arquivos, estrutura dos módulos, detalhes de cada cena em pixel, textos de apoio (no tom: direto, brasileiro, bem-humorado sem piada forçada).
