# Design — Cozinha D'aquele pé

Fonte de verdade **visual** do projeto. Base: `marca/brandkit-cozinha-daquele-pe-v2.txt`. Onde este arquivo diverge do brandkit (logo e paleta), vale este arquivo. O que construir está em `specs/site.md`.

- Versão: v7 (construção do design)
- Atualizado em: 2026-11-24 (revisão laranja: a geleia da cena passa a ser a de laranja, no laranja do Instagram da marca, com tampa prateada e o rótulo real redesenhado). A v6, de 2026-11-15, trouxe a história logo depois da abertura, sobre fundo de geleia, e manchas com respingos e pingos). A v5, do mesmo dia, trouxe a tampa dourada, o quadro do produto em destaque e a cena do pote para todos.

---

## 1. Direção visual

**"Cozinha da vó, editorial gourmet."** O calor de uma tarde de domingo, com fogão aceso, canela, café com leite e pão quentinho, apresentado com o respiro e o cuidado de uma revista de gastronomia. O clima é doce e claro, sem tons de café amargo.

Pilares (brandkit): aconchego, artesanal, refinamento e fruta de verdade.

### Elemento-assinatura: a geleia que sai do pote

Ideia de Lisboa, aprovada em 2026-11-15. A página inicial abre em Baunilha, com o pote da Rosangela fechado no centro. Ao rolar, a tampa desenrosca, o pote abre e a geleia transborda, escorre e se espalha pelo site em manchas. A geleia é o fio que liga o produto à história.

- **Um gesto só.** O site tem uma única cena ligada à rolagem, a do pote. O resto continua discreto (seção 13).
- **Dentro do pote.** Quando o pote abre, a pessoa conhece o que tem dentro: a seção seguinte é a história, sobre um fundo inteiro de geleia. Nas outras seções a geleia aparece em respingos, pingos e manchas, sempre longe de texto escuro.
- **Pote em 3D, desenhado (desde 2026-11-19).** O pote da abertura é um objeto 3D em estilo de ilustração: cores chapadas em três tons de luz, sem degradê nem reflexo, e contorno no Marrom do logo, como o pote desenhado. Proporções do pote real (corpo reto, ombro curto). Desde 2026-11-24 é o pote de **geleia de laranja**: geleia laranja, tampa de rosca **prateada**, baixa e com frisos finos, e o rótulo real da geleia de laranja redesenhado em traço, com as peças nos mesmos lugares (faixa de laranjas, folhas e flores; selo oval com raminho, o letreiro "D'aquele Pé" recortado do logo e "Produtos artesanais"; "Geleia de / Laranja"; folhinha; laranjas embaixo; 250g; selo "Frutas selecionadas"; painel escuro e tabela nutricional). Lisboa rejeitou a versão com a arte fotográfica colada no pote: o pote é sempre desenhado. A geleia transborda pela boca, cobre o ombro e escorre em pingos grossos com gota na ponta. O pingo da frente não para na base: o próprio pingo do 3D desce pela página até a história, sem poça nem emenda. A tampa tem frisos na lateral e gira o tempo todo: desenrosca subindo pela rosca e sai girando para o lado. A sequência da cena não mudou. Desde 2026-12-01, a pedido de Lisboa, o pote desenhado em SVG saiu do site. Desde 2026-12-04, também a pedido de Lisboa, enquanto o 3D carrega o espaço dele mostra um skeleton: a silhueta lisa do pote (tampa em Kraft, corpo em Kraft claro, faixa do rótulo e painel em Creme claro), sem detalhes, com um brilho branco suave atravessando a cada 1,6 s (parado para quem pede menos movimento). Ela fica exatamente onde o 3D desenha a tampa e o corpo e some num esmaecimento de 500 ms quando o pote surge, já com o rótulo. Vale na abertura e nos carrosséis do catálogo (`src/components/cena/EsqueletoDoPote.tsx`). A foto do produto só entra se o 3D não puder rodar (sem WebGL, com falha ou sem JavaScript).
- **Desenho em volume.** O pote é uma ilustração no traço da marca, em 3D. Pode dar lugar a uma sequência de fotos reais no futuro.

### O que veio da referência (Magnolia Bakery) — só estrutura e atmosfera

- Seções em blocos de cor que ocupam a largura toda, alternando fundos para criar ritmo.
- Muito respiro entre seções e uma ideia por bloco.
- Bloco dividido, com o produto de um lado e o texto do outro. Aqui vale para "A primeira geleia", não mais para a primeira tela.
- Textura feita à mão no fundo. Aqui ela vira o **padrão pomar** da marca.
- Vitrine limpa: foto grande, nome em serifa e pouca informação.
- Seção de história dividida ao meio, com foto em máscara de forma orgânica. Aqui a máscara vira um **arco**, como uma janela de cozinha.
- Títulos serifados de alto contraste ao lado de uma sem-serifa simples no texto.

### O que não veio da referência

Textos, nome, logo, monograma, fotos, paleta pastel, padrão xadrez, padrão de bolinhas, botões e campos com canto recortado, títulos e botões em caixa-alta, carrossel e a disposição exata das seções.

A identidade é original e pertence à Cozinha D'aquele pé.

### Logo

- É o **logo original da marca, redesenhado em traço e sem fundo**: círculo, árvore com folhas contornadas e frutos cheios, "D'aquele Pé" em letra manuscrita, "PRODUTOS ARTESANAIS" e duas folhas na base. O círculo é interrompido onde o nome e as folhas da base passam.
- Arquivos: `marca/logo/logo-daquele-pe-original.png` (2124 × 1876, fundo transparente) e `marca/logo/logo-daquele-pe-original.svg`.
- Cor: Marrom do logo (#3F1D0B). Vai sobre Baunilha, Creme claro e Café com leite.
- Não mudar o desenho, as proporções ou as letras. Não esticar, inclinar nem recolorir fora da paleta.
- Altura mínima na tela: 72px. Abaixo disso, o nome perde leitura.
- Nunca sobre foto cheia sem uma base sólida.
- O selo espresso com "COZINHA" proposto no brandkit v2 foi descartado.

## 2. Paleta

### Principal

| Token | Nome | Hex | Uso |
|-------|------|-----|-----|
| `--cor-baunilha` | Baunilha | #F6EBD9 | Fundo principal, no lugar do branco |
| `--cor-cafe-com-leite` | Café com leite | #D4B08C | Fundo de destaque: rodapé e faixas especiais |
| `--cor-cacau` | Cacau | #4A3426 | Texto, ícones de interface, botão de destaque |

### Apoio (acentos, até 10% da tela)

| Token | Nome | Hex | Uso |
|-------|------|-----|-----|
| `--cor-canela` | Canela | #A8643A | Títulos de apoio grandes, ícones, sublinhado de links, foco, filetes |
| `--cor-marmelada` | Marmelada | #C8702A | Preço (só em tamanho grande), destaques pontuais. Herança do laranja do logo antigo |
| `--cor-mel` | Mel | #E3B365 | Detalhes dourados decorativos |
| `--cor-alecrim` | Alecrim | #55704F | Botões de pedido, sinais de sucesso, tag dos antepastos |
| `--cor-cereja` | Cereja Confitada | #8E2D3A | Tag de frutas vermelhas e cor de erro nos formulários. Foi a cor da geleia derramada até 2026-11-24 |
| `--cor-laranja` | Laranja da marca | #E6883E | O laranja do Instagram da Rosangela. Desde 2026-11-24, é a cor da geleia derramada (elemento-assinatura) e dos detalhes de destaque: círculos dos ícones de "Como fazemos", faixa de cima dos cartões de "Como pedir" e padrão pomar da chamada final |
| `--cor-cobre` | Cobre | #8F4515 | Rótulos pequenos acima dos títulos (~5,9:1 sobre Baunilha, ~4,9:1 sobre Kraft claro) |

### Neutros

| Token | Nome | Hex | Uso |
|-------|------|-----|-----|
| `--cor-creme` | Creme claro | #FBF6EC | Cards, diálogo, áreas de leitura |
| `--cor-kraft` | Kraft | #D9C3A3 | Bordas, divisores |
| `--cor-kraft-claro` | Kraft claro (derivada) | #E8D7BE | Fundo das seções alternadas (Kraft 50% sobre Baunilha) |
| `--cor-cacau-suave` | Cacau suave | #6E5443 | Texto secundário sobre fundos claros |
| `--cor-logo` | Marrom do logo | #3F1D0B | Só no logo |

### Cor por sabor (tags)

| Sabor | Nome | Hex |
|-------|------|-----|
| Frutas vermelhas | Cereja Confitada | #8E2D3A |
| Maracujá e amarelas | Mel (tom de etiqueta) | #C99A2E |
| Laranja e mexirica | Marmelada | #C8702A |
| Manga e gengibre | Âmbar | #B8741F |
| Pimenta | Páprica | #A63D2A |
| Limão siciliano | Cítrico suave | #9A9A3C |
| Antepastos | Alecrim | #55704F |
| Abacaxi com gengibre | Mel (tom de etiqueta) | #C99A2E |
| Abacaxi com pimenta | Páprica | #A63D2A |
| Peras ao vinho | Cereja Confitada | #8E2D3A |

A tag tem fundo Creme claro ou Baunilha, uma bolinha de 8px na cor do sabor e texto em Cacau. A cor nunca carrega a informação sozinha.

### Estados derivados (ajustar na construção)

| Token | Hex | Uso |
|-------|-----|-----|
| `--cor-alecrim-escuro` | #475E42 | Botão primário em hover e pressionado |
| `--cor-cacau-escuro` | #3A281D | Botão de destaque em hover |
| `--cor-cafe-com-leite-escuro` | #C49D76 | Superfícies sobre Café com leite em hover |

### Geleia e pote (ilustração)

| Token | Hex | Uso |
|-------|-----|-----|
| `--cor-geleia` | #E6883E | Manchas, fio, fundo da história e geleia do pote (o Laranja da marca) |
| `--cor-geleia-funda` | #B8611F | Sombra e profundidade da geleia |
| `--cor-geleia-viva` | #F0A05A | Bordas finas e pingos, onde a geleia fica mais transparente |
| `--cor-geleia-sombra` | #CF6F27 | Laranjas cortadas desenhadas sobre o fundo de geleia |
| `--cor-ouro` | #CF9F45 | Moldura do quadro. Dourado tirado do Mel |
| `--cor-ouro-claro` | #E9C77B | Lado de luz da moldura, plaquinha do quadro |
| `--cor-ouro-escuro` | #A1752A | Lado de sombra da moldura |
| `--cor-prata`, `--cor-prata-clara`, `--cor-prata-escura` | #C8C9CB, #EBECEC, #8D9094 | Tampa do pote |

O brilho da geleia é um traço Creme claro a 35% de opacidade. Sem degradê forte.

### Proporção (60-30-10)

- 60%: Baunilha, Creme claro e Café com leite (fundos).
- 30%: Cacau e Canela (texto, logo, estrutura).
- 10%: Marmelada, Mel e Alecrim (acentos e ações).
- A geleia derramada conta à parte e pode aparecer com presença, a pedido de Lisboa: uma seção inteira (a história), a cortina de pingos, os respingos nas emendas das seções e a poça do convite ao catálogo. O limite antigo, de 15% de cada tela, deixou de valer.

## 3. Cores por função

| Função | Fundo claro (Baunilha/Creme) | Fundo Café com leite |
|--------|------------------------------|----------------------|
| Texto principal | Cacau | Cacau |
| Texto secundário | Cacau suave | Cacau (Cacau suave não passa) |
| Título grande de apoio | Canela (24px ou mais) | Cacau |
| Link | Cacau com sublinhado Canela | Cacau com sublinhado Cacau |
| Preço | Marmelada, negrito, 20px ou mais. Abaixo disso, Cacau | Cacau |
| Filete e divisor | Kraft ou Canela | Cacau |
| Foco | Contorno Canela, 3px, afastado 3px | Contorno Cacau, 3px, afastado 3px |
| Logo | Marrom do logo | Marrom do logo |

### Contrastes verificados

| Combinação | Contraste | Liberado para |
|------------|-----------|---------------|
| Cacau sobre Baunilha | ~9,8:1 | Qualquer texto |
| Cacau sobre Creme claro | ~10,8:1 | Qualquer texto |
| Cacau sobre Café com leite | ~5,7:1 | Qualquer texto |
| Baunilha sobre Cacau | ~9,8:1 | Texto de botão |
| Cacau suave sobre Baunilha | ~5,9:1 | Texto normal |
| Cacau suave sobre Creme claro | ~6,5:1 | Texto normal |
| Cacau suave sobre Kraft claro | ~5,0:1 | Texto normal |
| Cacau suave sobre Café com leite | ~3,5:1 | Só texto grande |
| Creme claro sobre Alecrim | ~5,1:1 | Texto de botão |
| Canela sobre Baunilha | ~3,9:1 | Só texto grande e contornos |
| Marmelada sobre Creme claro | ~3,4:1 | Só texto grande em negrito (preço de 20px ou mais) |
| Marrom do logo sobre Café com leite | ~7,5:1 | Logo |
| Cereja Confitada sobre Creme claro | ~7,5:1 | Mensagens de erro e borda de campo com erro |
| Cacau suave sobre Creme claro (borda) | ~6,5:1 | Borda de campos e seletores |
| Marrom do logo sobre a geleia (Laranja #E6883E) | ~5,7:1 | Qualquer texto sobre a geleia |
| Prata clara (#EBECEC) direto sobre a geleia (Laranja) | ~2,2:1 | Só a assinatura da história, com sombra fina no Marrom do logo. Exceção aceita por Lisboa em 2026-11-24, abaixo do AA. O rótulo voltou para o Marrom do logo |

### Combinações proibidas

- Texto sobre Café com leite em qualquer cor que não seja Cacau.
- Mel, Marmelada ou Canela em texto sobre Café com leite.
- Mel sobre Baunilha (texto ou foco).
- Marmelada sobre Alecrim.
- Laranja vivo sobre verde.
- Canela ou Marmelada em texto pequeno.
- Creme claro, Cacau ou dourado em texto sobre a geleia laranja (Creme dá ~2,7:1 e Cacau ~4,3:1). Sobre ela, todo texto é Marrom do logo, que desde 2026-11-24 também serve de cor de texto nesse fundo.
- Mancha, pingo ou respingo de geleia atrás de texto escuro. As manchas ficam nas emendas das seções, dentro do respiro.

## 4. Tipografia

| Papel | Fonte | Pesos | Observação |
|-------|-------|-------|------------|
| Assinatura | Pinyon Script | 400 | Frases curtas, como "feito com carinho", e a assinatura da Rosangela. Nunca em texto longo nem abaixo de 24px |
| Títulos | Fraunces | 600 (500 em títulos muito grandes) | Eixos variáveis: `opsz` automático, `SOFT` 50, `WONK` 0 |
| Texto e interface | Nunito Sans | 400, 600, 700, 800 | Texto, botões, menu, preços, tags |
| Logo | Kaushan Script e Montserrat 800 | — | Só dentro do arquivo do logo. Nunca no resto do site |

Regras:

- No máximo 2 famílias por tela, sem contar o logo. A manuscrita aparece só em momentos pontuais.
- Títulos com inicial maiúscula e o resto em minúsculas, em tom de conversa.
- Caixa-alta só em tags e rótulos pequenos.
- Linhas de texto corrido com 60 a 70 caracteres no máximo.
- Os textos das seções ficam centralizados, a pedido de Lisboa: títulos, parágrafos e botões de "Nossa história", "A primeira geleia" e dos grupos do catálogo. Continuam alinhados à esquerda os cards de produto, as listas de passos, a sacola e os formulários.

## 5. Escala tipográfica

Tamanhos fluidos com `clamp()`, de 360px a 1440px de largura.

| Token | Uso | Fonte | Tamanho | Altura da linha | Espaçamento entre letras |
|-------|-----|-------|---------|-----------------|--------------------------|
| `--fs-display` | Título da primeira tela | Fraunces 600 | clamp(2.5rem, 1.6rem + 4vw, 4.5rem) | 1.05 | -0.01em |
| `--fs-h2` | Título de seção | Fraunces 600 | clamp(2rem, 1.5rem + 2.2vw, 3.25rem) | 1.1 | -0.005em |
| `--fs-h3` | Nome do produto, subgrupos | Fraunces 600 | clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem) | 1.2 | 0 |
| `--fs-script` | Assinatura | Pinyon Script | clamp(1.75rem, 1.4rem + 1.5vw, 2.75rem) | 1.2 | 0 |
| `--fs-lead` | Subtítulo, introdução de seção | Nunito Sans 400 | clamp(1.125rem, 1rem + 0.4vw, 1.3125rem) | 1.6 | 0 |
| `--fs-body` | Texto corrido | Nunito Sans 400 | clamp(1rem, 0.96rem + 0.2vw, 1.0625rem) | 1.65 | 0 |
| `--fs-price` | Preço | Nunito Sans 800 | 1.25rem | 1.2 | 0 |
| `--fs-button` | Botões | Nunito Sans 700 | 1rem | 1 | 0.01em |
| `--fs-small` | Peso, notas, legenda | Nunito Sans 400 | 0.875rem | 1.5 | 0 |
| `--fs-label` | Tags, rótulos | Nunito Sans 700, caixa-alta | 0.75rem | 1.3 | 0.08em |

## 6. Espaçamentos

Escala com base 8 (e 4 para ajustes finos).

| Token | Valor |
|-------|-------|
| `--esp-1` | 4px |
| `--esp-2` | 8px |
| `--esp-3` | 12px |
| `--esp-4` | 16px |
| `--esp-5` | 24px |
| `--esp-6` | 32px |
| `--esp-7` | 48px |
| `--esp-8` | 64px |
| `--esp-9` | 96px |
| `--esp-10` | 128px |

- Espaço vertical das seções: `clamp(64px, 10vw, 144px)` em cima e embaixo.
- Título de seção até o conteúdo: `--esp-7`.
- Espaço entre cards: `--esp-5` no celular e `--esp-6` no desktop.
- Margem lateral: 16px no celular, 24px no tablet e 40px no desktop.
- Largura máxima: 1200px para o conteúdo e 720px para blocos de texto centralizados.

## 7. Bordas, raios e sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--raio-sm` | 8px | Miniaturas, campos internos |
| `--raio-md` | 16px | Cards, diálogo |
| `--raio-lg` | 28px | Fotos grandes |
| `--raio-arco` | 999px 999px 28px 28px | Foto em arco (primeira tela, Nossa história) |
| `--raio-pilula` | 999px | Botões e tags |
| `--borda` | 1px solid Kraft | Cards e divisores sobre fundo claro |
| `--filete` | 1px solid Cacau | Detalhes sobre Café com leite (moldura da foto em arco) |
| `--sombra-1` | 0 8px 24px rgba(74, 52, 38, 0.10) | Card em repouso |
| `--sombra-2` | 0 14px 32px rgba(74, 52, 38, 0.16) | Card em hover, diálogo |

Divisor da marca: linha fina Mel ou Canela com um pequeno galho em SVG no centro (`marca/elementos/divisor-galho.svg`).

O padrão pomar, o divisor, os ícones e o favicon estão em `marca/elementos/`, com o uso de cada um no `README.md` da pasta.

## 8. Botões

Base de todos: formato pílula, Nunito Sans 700, 16px, altura mínima de 48px, preenchimento lateral de 28px, texto com inicial maiúscula e ícone opcional de 20px à esquerda (WhatsApp).

| Variante | Fundo | Texto | Borda | Hover | Uso |
|----------|-------|-------|-------|-------|-----|
| Primário | Alecrim | Creme claro | — | Alecrim escuro e sobe 1px | Adicionar à sacola, Finalizar compra, Ir para o pagamento, Falar com a Rosangela (chamada final) |
| Destaque | Cacau | Baunilha | — | Cacau escuro e sobe 1px | "Ver as geleias" na primeira tela |
| Secundário | transparente | Cacau | 1.5px Cacau | Fundo Cacau e texto Baunilha | Falar no WhatsApp (primeira tela), Seguir no Instagram, Falar com a Rosangela (página do pedido) |
| Link de texto | — | Cacau | sublinhado Canela 2px | sublinhado mais grosso | Ver detalhes, Prefiro pedir pelo WhatsApp, Prefiro finalizar pelo WhatsApp |
| Ícone (sacola) | Creme claro | Cacau | 1.5px Cacau | Fundo Cacau e ícone Baunilha | Botão da sacola no cabeçalho: pílula de 44px de altura, ícone de 24px e a quantidade de itens ao lado, em Nunito Sans 800 |

- Pressionado: desce 1px e a sombra some.
- Foco: contorno de 3px (Canela sobre fundos claros, Cacau sobre Café com leite), afastado 3px.
- Carregando ("Ir para o pagamento", "Adicionar à sacola"): o texto muda ("Enviando…"), o botão recebe `aria-busy="true"`, mantém a cor e ignora novos cliques até a resposta.
- Desativado: opacidade de 50% e sem hover. Evitar. Quando algo não pode ser feito, mostrar o motivo em texto.
- Os botões Marmelada do brandkit ficam fora da v1, porque Marmelada não atinge contraste AA com texto do tamanho de botão.

## 9. Cards

### Card de produto

Substituído no catálogo pelos carrosséis 3D (seção 18) em 2026-11-26. Fica registrado para outros usos.

- Fundo Creme claro, `--borda`, `--raio-md`, `--sombra-1` e preenchimento de 16px.
- Foto 1:1 no topo, com `--raio-sm`. A foto inteira abre o diálogo.
- Tag do sabor (bolinha, texto em caixa-alta e `--fs-label`).
- Nome em Fraunces (`--fs-h3`).
- Descrição curta em Cacau suave, com no máximo 2 linhas.
- Linha com preço (Marmelada, `--fs-price`) e peso (`--fs-small`, Cacau suave). Com dois tamanhos, o card mostra o preço do menor com "a partir de" e os dois pesos.
- Com dois tamanhos, o card traz o seletor de tamanho (seção "Seletores da loja") acima do botão. Com um tamanho só, mostra o preço e o peso. Botão primário "Adicionar à sacola" ocupando a largura toda, preso na base do card: adiciona o tamanho escolhido e abre a sacola. Sem estoque, dá lugar ao secundário "Avise-me pelo WhatsApp".
- Link "Ver detalhes" logo abaixo.
- Todos os cards de uma linha têm a mesma altura.
- Hover (só em dispositivos com mouse): sobe 4px e passa para `--sombra-2`.

### Quadro do produto em destaque

A foto da Frutas Vermelhas aparece pendurada, como um quadro de galeria.

- Arame fino e prego em Cacau, acima da moldura.
- Moldura dourada com as quatro bordas em tons diferentes, que se encontram em meia-esquadria: `--cor-ouro-claro` em cima e à esquerda, `--cor-ouro-escuro` embaixo e à direita. Por dentro, um filete de 3px com a luz invertida.
- Passe-partout em Baunilha, com uma linha Kraft e uma sombra leve por dentro.
- Foto 1:1 com uma linha fina em Cacau suave.
- Sombra `--sombra-2` na parede.
- Plaquinha em `--cor-ouro-claro`, com texto Cacau em negrito e dois parafusos: "A Preferida da Rosangela". Fica logo acima do filete da compra: no desktop, no alto da coluna da compra, ao lado do quadro; no celular e no tablet, no meio entre o quadro e o filete, com 32px de cada lado.
- A foto do quadro é a foto principal da geleia de laranja (pote aberto no mármore), quadrada.
- Largura máxima de 440px. Sem degradê: o volume vem dos tons das bordas.

### Card de passo ("Como fazemos" e "Como pedir")

- Sem fundo de card. Ícone de linha num círculo de 72px com borda Canela.
- Número do passo em círculo Cacau com texto Baunilha, título em Fraunces (`--fs-h3`) e texto curto.

### Diálogo de produto

- Fundo Creme claro, `--raio-md`, `--sombra-2` e largura máxima de 960px.
- Desktop: galeria à esquerda e informações à direita. Celular: tela cheia, com galeria em cima.
- Fundo atrás do diálogo: Cacau a 60% de opacidade.
- Botão de fechar visível (ícone e texto acessível) no canto superior.
- Ordem das informações: tag, nome, preço, seletor de tamanho, quantidade e "Adicionar à sacola", depois a descrição, as harmonizações e os dados confirmados (ingredientes, validade, conservação) em blocos com filete Kraft entre eles.

### Seletores da loja

- **Tamanho:** pílulas lado a lado ("150 g · R$ X" e "250 g · R$ Y"), funcionando como botões de opção (`radio`). Sem seleção: fundo Creme claro, borda 1.5px Cacau suave e texto Cacau. Selecionado: fundo Cacau, texto Baunilha e um ícone de visto, para não depender só da cor.
- **Quantidade:** botões redondos de menos e mais (44px), com o número no meio em Nunito Sans 800. O menos some no 1 e vira "remover" na sacola.

### Sacola (painel)

- Abre pela direita no desktop (largura de 420px) e ocupa a tela toda no celular. Fundo Creme claro e fundo atrás em Cacau a 60%, como o diálogo.
- Topo: título "Sua sacola" em Fraunces (`--fs-h3`) e botão de fechar.
- Itens: miniatura 1:1 de 72px com `--raio-sm`, nome, tamanho em `--fs-small`, quantidade e preço. Filete Kraft entre os itens.
- Base fixa: subtotal em Cacau (Nunito Sans 800, 20px), nota "Frete calculado na próxima etapa" em `--fs-small`, botão primário "Finalizar compra" na largura toda e link "Prefiro finalizar pelo WhatsApp".
- Ao adicionar um item, a sacola abre e anuncia o item. No celular, quando a sacola não abre, aparece uma faixa curta no rodapé da tela com "Adicionado à sacola" e o link "Ver sacola", que some sozinha depois de 4 segundos e não cobre o botão de compra.

### Formulários (finalizar compra)

- Rótulo sempre visível acima do campo, em Nunito Sans 700, `--fs-small` e Cacau. Nada de texto de exemplo no lugar do rótulo.
- Campo: fundo Creme claro, borda 1.5px Cacau suave (~6,5:1), `--raio-sm`, altura mínima de 48px e texto em `--fs-body`. Foco: contorno Canela de 3px, afastado 3px.
- Erro: borda e mensagem em Cereja Confitada (~7,5:1 sobre Creme claro), com ícone e texto que diz como corrigir. Cereja passa a ser também a cor de erro.
- Sucesso e confirmações: Alecrim, sempre com ícone e texto.
- Etapas no topo ("Dados", "Entrega", "Revisão"): número em círculo, como no card de passo. Etapa atual em Cacau, etapas futuras em Cacau suave.
- Opções de entrega: cards de opção (`radio`) com nome da transportadora ou "Entrega local", prazo e preço. Selecionado: borda 2px Cacau e ícone de visto.
- Resumo do pedido: à direita no desktop (fixo ao rolar) e recolhível no topo no celular, com o total sempre visível.

## 10. Composição das seções

| Seção | Fundo | Composição |
|-------|-------|------------|
| Cabeçalho | Baunilha | Logo à esquerda (76px de altura), menu e botão da sacola. Ao rolar, a altura cai e aparece uma borda Kraft |
| Abertura (cena do pote) | Baunilha com padrão pomar em Cacau a 7% | Título centralizado no alto, as três frases dos tempos logo abaixo e o pote em 3D no centro. A geleia escorre pelo pote e o pingo da frente desce até o fim da tela, onde cai na superfície da seção seguinte. No celular e no tablet, o botão "Ir direto ao catálogo" fica entre as frases e o nome do sabor (seção 22) |
| Nossa história ("dentro do pote") | Geleia (Laranja), com laranjas cortadas desenhadas em tom mais fundo | No alto, a superfície ondulada da geleia sobe sobre o fim da abertura, com respingos onde o fio cai. Ao fundo, rodelas e meias rodelas de laranja boiam devagar com a rolagem. 50/50: vídeo em arco (a Rosangela mexendo a geleia de laranja), com filete Marrom do logo, e texto centralizado em Marrom do logo. Rótulo em Marrom do logo e assinatura em prata clara, direto sobre o laranja |
| A geleia preferida | Creme claro | No alto, a cortina de geleia: a geleia da seção anterior goteja pela borda. Abaixo, a foto da geleia de laranja emoldurada como um quadro (seção 9) e, ao lado, a compra. Sem texto corrido: o título fica só para leitores de tela. No celular, o quadro vem primeiro e a compra embaixo |
| Como fazemos | Kraft claro | 3 passos em linha, com o infográfico do Brix e fotos do processo embaixo. Um respingo de geleia na emenda com a seção anterior, no canto esquerdo |
| Convite ao catálogo | Baunilha | A poça de geleia no centro, em forma orgânica, com miniaturas redondas de alguns sabores, título e texto em Creme claro e um botão claro |
| Como pedir | Creme claro | Dois caminhos lado a lado ("Pelo site" e "Pelo WhatsApp"), cada um com seus passos, e um bloco de informações confirmadas embaixo. Empilhados no celular |
| Chamada final | Baunilha com padrão pomar em Canela a 12% | Logo grande, frase em Fraunces e 2 botões centralizados |
| Rodapé | Café com leite | Logo, contatos, âncoras e a frase "Feito com carinho em pequenos lotes.", tudo em Cacau |

Nunca colocar duas seções vizinhas com o mesmo fundo.

### Páginas da loja

| Página | Fundo | Composição |
|--------|-------|------------|
| Catálogo | Baunilha, com o grupo dos antepastos em Creme claro | Título e introdução centralizados, com uma mancha discreta de geleia no alto. Um carrossel de potes 3D por grupo (seção 18): "Clássicas da casa", "Para surpreender" e, por fim, os antepastos. A cena do pote abrindo não se repete |
| Finalizar compra | Baunilha | Cabeçalho simplificado (logo e link "Voltar à loja", sem menu). Formulário em Creme claro à esquerda e resumo à direita no desktop. Uma coluna no celular |
| Pedido | Baunilha | Bloco central de até 720px em Creme claro: ícone e título da situação, código do pedido, resumo e próximos passos. A assinatura em Pinyon Script aparece só no pedido pago ("feito com carinho") |
| Políticas | Baunilha | Texto corrido de até 720px, títulos em Fraunces e índice no topo |

## 11. Direção das fotografias

- Luz natural lateral de janela, tons quentes e foco no brilho da geleia e na textura da fruta.
- Pote com tampa e rótulo legível ao lado de pão, queijo, torrada e xícara de café.
- Frutas inteiras e cortadas ao redor.
- Fundos de madeira clara, mármore, linho ou kraft. Nunca branco chapado.
- A foto mais forte: colher com geleia escorrendo.
- Ajuste de cor: mais calor e menos saturação. Não saturar o laranja.
- Imagens geradas por IA só com o rótulo real do pote.
- A abertura usa foto só como plano B: o pote é ilustrado em 3D (seção 13). A foto principal do produto em destaque aparece logo abaixo, sobre a mancha de geleia.
- Nossa história: foto real da Rosangela na cozinha.

## 12. Tratamento do produto

- Foto principal sempre quadrada (1:1), pote centralizado, mesmo enquadramento e mesma temperatura de cor em todos os produtos.
- O pote ocupa cerca de 60% da altura da foto.
- 3 ou 4 fotos por produto no diálogo. A última pode ser um infográfico.
- Exportar em 600 e 1024px de largura, em WebP. 1024px é o teto, porque as fotos atuais têm de 1024 a 1080px e não devem ser ampliadas. Fotos novas maiores também saem com no máximo 1024px.
- **Fotos provisórias (AiLou):** recortar em 1:1 com a mesma margem, aplicar um leve ajuste de temperatura para unificar e nunca alterar o rótulo.
- Texto alternativo no padrão: "Pote de {produto} ao lado de {acompanhamentos}".

## 13. Movimento e animações

Movimento discreto, como algo que acontece devagar na cozinha. A única exceção é a cena do pote, descrita mais abaixo.

| Token | Valor | Uso |
|-------|-------|-----|
| `--dur-rapida` | 150ms | Hover de botão e link |
| `--dur-media` | 250ms | Cabeçalho, menu, diálogo |
| `--dur-lenta` | 600ms | Entrada de seções |
| `--curva` | cubic-bezier(0.2, 0.7, 0.2, 1) | Padrão |

- Entrada ao rolar: o elemento aparece e sobe 16px, uma vez só. Os cards entram com 60ms de intervalo entre eles.
- Card em hover: sobe 4px e a sombra cresce.
- Diálogo: aparece e cresce de 98% para 100%.
- Menu do celular: desliza de cima.
- Proibido: parallax pesado, carrossel automático, animação em loop e elementos que se mexem enquanto se lê.
- Com `prefers-reduced-motion: reduce`, a rolagem suave até as âncoras fica desligada. A cena do pote e as manchas rodam para todos (decisão de Lisboa em 2026-11-15).

### Geleia: superfície, cortina e manchas

Todas as formas de geleia são feitas de peças simples (círculos e barras de ponta redonda) fundidas por um filtro SVG, que amolece as emendas como num líquido grosso. Não há degradê.

- **Superfície:** onda no alto da seção da história, com respingos em volta do ponto onde o fio cai.
- **Cortina:** faixa na borda de cima de "A primeira geleia", com pingos de larguras e comprimentos diferentes e algumas gotas já soltas. No celular, metade dos pingos some e os que ficam são mais curtos.
- **Manchas:** três desenhos (respingo, canto e escorrida), com corpo irregular, pingos para baixo, gotas ao redor e um traço de brilho em Creme claro a 35%.
- **Poça do convite:** corpo grande, dois lóbulos nas laterais, pingos por baixo e gotas soltas.
- As manchas ficam nas emendas entre seções, dentro do respiro das duas, para nunca passar por trás de texto escuro.
- Onde estão: canto de "Nossa história" (frutinhas), emenda de "A primeira geleia" com "Como fazemos" (dos dois lados), convite ao catálogo, "Como pedir" para a chamada final, chamada final para o rodapé e, no catálogo, o topo e as emendas entre os grupos. Os lados alternam ao longo da página.

### Frutinhas do fundo de geleia

- Laranjas cortadas: rodelas e meias rodelas, como no rótulo da geleia de laranja.
- Desenho chapado em `--cor-geleia-sombra`, com casca, gomos e miolo recortados na cor do fundo. Sem contorno e sem degradê.
- Sete frutas, de tamanhos diferentes, nas beiradas e no respiro da seção, fora do texto.
- Movimento: cada fruta sobe e gira um pouco enquanto a seção passa pela tela, cada uma no seu ritmo, como se boiasse. Segue a rolagem: com a página parada, nada se mexe.

### Cena do pote (abertura)

A cena ocupa cerca de três telas de rolagem. O palco fica preso na tela (`position: sticky`) enquanto a rolagem avança o desenho. Com a página parada, nada se mexe.

| Trecho da rolagem | O que acontece | Palavra do título |
|-------------------|----------------|-------------------|
| 0 a 6% | Pote fechado. A dica "Role para abrir" some | — |
| 6% a 40% | A tampa gira (as ranhuras deslizam) e sobe um pouco, como rosca | "Fruta" e depois "tempo" |
| 40% a 56% | A tampa sai, inclina e some para o alto | "carinho" |
| 52% a 66% | A geleia sobe acima da boca do pote | |
| 62% a 82% | A geleia escorre pelo vidro e forma uma poça na base | |
| 78% a 100% | Um fio de geleia desce da poça até o fim da tela. No fim, a superfície da seção da história aponta por baixo | |

- Cada palavra do título ganha um sublinhado de geleia no seu tempo, e a frase daquele tempo aparece embaixo do título. As três frases existem sempre no documento.
- A rolagem é a do navegador. Nada de travar ou sequestrar o scroll.
- Só `transform` e `opacity`. Uma transição curta (150ms) suaviza os saltos da roda do mouse.
- Depois da cena, a geleia das outras seções também segue a rolagem: as manchas crescem (de 70% para 100% do tamanho) e os pingos escorrem conforme a seção entra na tela.
- Sem JavaScript, a abertura tem a altura de uma tela e mostra a foto do produto e as três frases lado a lado. As manchas aparecem no tamanho final.
- A cena roda mesmo quando o sistema pede menos movimento. É uma escolha de Lisboa: sem ela, quem desliga as animações do Windows não veria a abertura. O movimento é pequeno, não tem repetição e só anda com a rolagem da própria pessoa.

## 14. Regras para desktop e celular

### Celular (até 599px)

- 1 coluna. Margem lateral de 16px.
- Abertura: título, frases e pote empilhados e centralizados. O pote ocupa até 70% da largura, a cena tem cerca de duas telas e meia de rolagem e o fio de geleia é mais fino.
- Menu em botão de 44px que abre uma lista sobre Baunilha. Vale até 767px de largura.
- Cards em 1 coluna. O diálogo ocupa a tela toda.
- O botão da sacola continua visível no cabeçalho. O logo do cabeçalho mantém 72px de altura no mínimo.
- Manchas menores e mais para fora da tela, para não disputar espaço com o texto.
- Padrão pomar menor e mais espaçado.

### Tablet (600 a 1023px)

- Vitrine em 2 colunas. Seções 50/50 empilhadas, com a foto primeiro.
- A partir de 768px, os links do menu ficam sempre à vista no cabeçalho, sem botão.

### Desktop (1024px ou mais)

- Vitrine em 3 colunas. Nossa história em 50/50. "A primeira geleia" em duas colunas: o quadro e a descrição.
- Hover só aparece em dispositivos com mouse (`@media (hover: hover)`).

## 15. Elementos que devem ser evitados

- Fundos escuros de café amargo (o antigo Espresso #3B2A20). O fundo de destaque é o Café com leite.
- Branco puro (#FFFFFF) e preto puro (#000000).
- Neon, gradientes fortes e cores frias.
- Laranja vivo sobre verde, Mel sobre Baunilha e Marmelada sobre Alecrim.
- Texto pequeno em Canela ou Marmelada. Qualquer texto que não seja Cacau sobre Café com leite.
- Títulos e botões em caixa-alta.
- Mais de 2 famílias de fonte por tela (sem contar o logo). Manuscrita em textos longos.
- Botões e campos com canto recortado, xadrez, bolinhas e paleta pastel (elementos da referência).
- Textos, fotos, logo ou disposição idêntica à da Magnolia Bakery.
- Fotos de banco de imagens genéricas e fotos sem o rótulo real.
- Emoji e ícones preenchidos pesados.
- Sombras duras e bordas grossas.
- Logo sobre foto cheia sem base sólida. Logo esticado, inclinado ou com outra letra.
- Carrossel automático, pop-up e contagem regressiva. A única exceção é o aviso da abertura (seção 22), aprovado por Lisboa em 2026-12-01 e em toast desde 2026-12-04.
- Afirmações não confirmadas, como "sem conservantes", "natural" ou "zero açúcar".

## 16. Vídeo

Aprovado em 2026-11-24. Em "Nossa história", no arco, um trecho de 9 s do vídeo da Rosangela mexendo a geleia de laranja (`public/video/`), sem som, com cerca de 1,1 MB.

- Só baixa quando a pessoa chega perto e toca uma vez quando aparece na tela. Não repete (nada em loop, seção 13) e para quando sai da tela.
- Botão pílula sempre visível no pé do vídeo: "Assistir ao vídeo" / "Pausar o vídeo".
- Com `prefers-reduced-motion: reduce`, não toca sozinho: fica a capa e o botão.

## 17. Carrossel de geleias na abertura

Aprovado por Lisboa em 2026-11-25. O pote 3D da abertura vira um carrossel: duas setas trocam a geleia, e a página inteira se adapta ao sabor escolhido. A cena (tampa desenroscando, geleia escorrendo até a história) não muda.

- **Setas:** só a ponta, cheia e arredondada, no Marrom do logo, sem bolinha nem contorno, com sombra leve. A da direita vai para a próxima geleia e a da esquerda volta, dando a volta nas pontas. 48px no celular (fora das laterais do pote), 72px no tablet e 96px no computador, bem afastadas do pote. Somem quando a rolagem começa. Um anúncio para leitores de tela diz a geleia em destaque. É um carrossel manual: nada gira sozinho.
- **Pote clicável:** clicar no pote abre os detalhes da geleia escolhida, com tamanho, quantidade e "Adicionar à sacola" (o mesmo diálogo do catálogo). Nada aparece ao passar o mouse: só o cursor de clique. Pelo teclado, o foco contorna o pote.
- **Troca:** o pote dá uma volta inteira para o lado da seta (0,8s), com a cor da geleia e o rótulo do novo sabor. É o mesmo modelo 3D; só mudam as cores e o desenho do rótulo.
- **O que segue o sabor:** a cor da geleia (fio, manchas, cortina, fundo da história e poça do convite), o texto sobre a geleia (café no laranja, creme no vermelho; o rótulo "O que tem dentro do pote" vai junto), as frutinhas da história, o vídeo ou a foto da panela e o quadro da geleia em destaque, com foto, plaquinha e compra. A assinatura "Rosangela" fica sempre em prata.
- **Como funciona:** o sabor fica em `<html data-sabor>`. As cores de cada sabor viram variáveis CSS e cada conteúdo que muda é renderizado por sabor com `data-variante`; o CSS mostra só o do sabor escolhido. A escolha vale durante a visita (sessionStorage).
- **Cor do texto sobre a geleia:** café quando a geleia é clara, creme quando é escura; vale a que der mais contraste, sempre acima de 4,5:1 (pedido de Lisboa em 2026-11-25).
- **Sabores:** laranja ("A Preferida da Rosangela"), frutas vermelhas ("A Primeira Geleia da Rosangela") limão siciliano com pimenta e tomilho ("Uma Geleia sem Polpa", desde 2026-11-25; antes "Uma Gelée, sem Polpa") e, desde 2026-11-28, manga com cardamomo ("Com o Perfume do Cardamomo"), peras ao vinho ("Pera com Vinho Bordô") e abacaxi ("Abacaxi Descascado à Mão"). Na história, cada um tem o vídeo da panela (30 s, sem som; o da pera mostra o envase e o do abacaxi, a fruta sendo descascada), menos frutas vermelhas, que tem foto. Um sabor só entra com material real: rótulo desenhado, foto ou vídeo da panela e foto do produto. Configuração em `src/dados/sabores-da-cena.ts`.
- **Plaquinhas:** só fatos confirmados. "A Mais Pedida" espera a Rosangela dizer qual sabor mais vende.

## 18. Catálogo em 3D

Aprovado por Lisboa em 2026-11-26. Plano e histórico em `specs/plano-catalogo-3d.md`.

- **Um carrossel por grupo**, com o mesmo pote 3D da abertura em modo vitrine: parado, tampa fechada, girando uma volta na troca de sabor. Não muda a cor da página.
- **Setas** iguais às da abertura (ponta cheia no Marrom do logo), contador "3 de 10" no meio entre o pote e o sabor (cerca de 32px de cada lado).
- **Embaixo do pote:** tag do sabor (com "Sazonal"), nome em Fraunces, descrição em Cacau suave, tamanhos com preço e "Adicionar à sacola", e o link "Ver detalhes". Grupos de um produto só não têm setas nem contador, com o mesmo respiro entre o pote e o sabor.
- **Rótulos 3D:** todos no mesmo modelo (selo com a árvore e o nome da marca, "GELEIA DE" + nome, subtítulo opcional como "com pimenta", enfeite de frutas, 250g, selo redondo, painel escuro). Por sabor mudam a faixa, as frutas desenhadas, a cor do nome e a cor da geleia (`src/dados/potes-3d.ts`). Sabor sem desenho próprio usa o pote cinza com o nome escrito.
- **Desempenho:** o 3D de cada carrossel só carrega perto da tela; até ficar pronto, aparece o skeleton do pote (seção 1). Sem WebGL, aparece a foto do produto.

## 19. Bolinhas de sabor e ingredientes em volta do pote

Desde 2026-11-28, a pedido de Lisboa (inspiração de estrutura num site de bebidas; nada copiado).

- **Bolinhas de sabor:** fileira de bolinhas com a miniatura redonda da foto de cada pote (160 px, gerada por `scripts/tratar_fotos.py`), embaixo do pote. Na abertura, os 6 sabores do carrossel; no catálogo, os sabores de cada grupo (grupo com um produto só não tem). A escolhida fica maior, com anel na cor da geleia. São botões com o nome do sabor e `aria-pressed`. Área de toque de 48 px (56 px a partir de 600 px). Formam o carrossel de sabores: as setas (a ponta cheia em café, que antes ficava ao lado do pote, 48px no celular e 64px no computador) ficam dos lados de uma janela que mostra 3 bolinhas no celular e 5 no computador, e embaixo fica a contagem ("2 de 6"). As setas trocam o sabor e dão a volta nas pontas; a janela desliza para deixar a bolinha escolhida no meio, e as das bordas se apagam na beirada. Clicar numa bolinha vai direto ao sabor. Vale na abertura e no catálogo, que deixaram de ter setas ao lado do pote e o contador antigo. (Escolha de Lisboa em 2026-11-28.)
- **Ingredientes em volta do pote:** até 7 desenhos de traço da marca (`Frutinha`), na cor da geleia (mais funda na abertura, a de dentro do pote no catálogo), em tamanhos e ângulos diferentes; três ficam menores e desfocados, para dar profundidade. Parados: só entram (aparecem e crescem de 70% para 100%) quando o sabor muda; com menos movimento, só opacidade. No celular ficam só os quatro mais perto do pote. A faixa do meio da altura fica livre para as setas. A lista de cada produto está em `src/dados/ingredientes-do-pote.ts` e usa só ingredientes confirmados ou folhas.
- **Palco da abertura:** `overflow: clip`, para o palco não rolar por dentro quando um botão dele recebe foco.

## 20. Abertura: ingredientes em 3D e "Nossos destaques"

Desde 2026-11-28, a pedido de Lisboa (mesma referência da seção 19; só a estrutura). Vale só na página inicial; no catálogo continuam os ingredientes em volta do pote da seção 19.

- **Pote 3D proporcional à tela (2026-11-28):** cresce até 82% da largura e 620px, limitado pela altura que sobra depois de "Nossos destaques" e das bolinhas. Em 1920 × 1080 fica com 440px; em telas maiores, até 620px.
- **Nome do sabor ao fundo (versão final de 2026-11-28):** como na referência, o nome em Fraunces 600 enorme, centrado no vão entre o subtítulo e a tampa do pote 3D, com 12px de folga para cada lado: não encosta no texto nem no pote. O tamanho é o menor entre caber na largura (pelo número de letras), 12rem e caber na altura desse vão. Cor: o tom fundo do pote (`corDoNome`) a 38%. Entra saindo do desfoque a cada troca e some quando a rolagem começa. Os ingredientes do meio podem passar na frente dele. Ficaram de fora, a pedido de Lisboa: a faixa "01 / 06 ── GELEIA DE …", o nome médio e a versão colorida com contorno café (infantil).
- **"Nossos destaques":** subtítulo em Fraunces (`--fs-h3`), na cor do logo (café), 24px abaixo do pote; as bolinhas de sabor vêm logo depois. Some quando a rolagem começa.
- **Ingredientes pela abertura:** 8 desenhos em três planos: dois atrás (pequenos e desfocados, perto do pote), quatro no meio (nítidos) e dois na frente (grandes, nas bordas, passando da tela e desfocados). No celular ficam 4. Cor: a geleia funda do sabor.
- **3D, sem biblioteca:** cada desenho tem espessura (4 cópias mais escuras atrás da face, em CSS 3D) e sombra macia, e se inclina no espaço.
- **Entrada e saída:** na troca de sabor, os novos caem do alto como fruta caindo do pé: os grandes da frente primeiro, cada um de uma altura, desviando um pouco para o lado e girando no seu sentido. Chegam borrados pela velocidade, ganham foco ao pousar, se achatam no impacto e quicam duas vezes, cada vez mais baixo (1,25 s). Os do sabor anterior se soltam e caem para fora da tela, rodando. Com "menos movimento", cada um só surge do desfoque, um depois do outro, sem se deslocar. (A versão que irrompia de perto do pote foi trocada a pedido de Lisboa em 2026-11-28.)
- **Movimento (escolha de Lisboa, dentro da seção 13):** só quando a pessoa mexe. Acompanham o mouse, cada plano num ritmo (os da frente mais), e se inclinam para ele. Com a rolagem, não somem: descem junto com a cena, balançando de um lado para o outro e girando, cada um no seu tempo. Com a página parada, ficam parados; sem loop. Com "menos movimento" no sistema, ficam de fora o mouse e a queda; a descida com a rolagem continua, como a cena do pote, porque é a própria pessoa que comanda.
- **As bolinhas de sabor** ficam 14px abaixo da sombra do pote.

## 21. Cursor

Desde 2026-11-28, a pedido de Lisboa: o cursor do site é a mesma ponta de seta do carrossel, virada para cima e para a esquerda, em café (`public/img/marca/cursor-seta.svg`), com contorno creme para aparecer em qualquer fundo. No que se clica, a mesma seta em canela (`cursor-seta-clique.svg`). Campos de texto mantêm o cursor de texto. Os estilos usam `var(--cursor-clique)` no lugar de `pointer`.

## 22. Abertura no celular e no tablet, atalho e aviso

Aprovado por Lisboa em 2026-12-01.

- **Aviso em toast (desde 2026-12-04, a pedido de Lisboa):** passo a passo numerado, pensando em quem tem mais idade: "1. Use as setas ◀ ▶ para ver os sabores." e "2. Toque no pote para ver os detalhes e comprar." ("Clique" com mouse). Os números ficam em bolinhas Cacau, e as setas são desenhadas como as do carrossel. Cartão em Creme claro com contorno Cacau, `--raio-lg` e `--sombra-2`, texto em Nunito 600, botão X numa bolinha de 32px (moldura Cacau fina, anel interno em Creme claro, fundo Baunilha e sombra leve; com o mouse em cima, a bolinha se enche de Cacau e o X, claro, gira um quarto de volta; 44px de toque) e uma barra Laranja embaixo que encolhe nos 10 segundos. No computador e no tablet, no canto inferior direito da tela; no celular (até 599px), no alto, logo abaixo do cabeçalho, centralizado e por cima do título, porque embaixo cobriria as setas do carrossel. Entra um instante depois da página, uma vez por visita, e sai sozinho depois de 10 segundos (o tempo para com o mouse em cima) ou no X. Não sai ao rolar nem ao mexer na página. Não escurece nem bloqueia a página. Com menos movimento, só aparece, sem deslizar. Substitui o balão de pensamento de 2026-12-01, que no celular tampava o nome do sabor.
- **Botão "Ir direto ao catálogo":** só no celular e no tablet (até 1023px ou tela de toque). Pequeno, em contorno Cacau sobre Creme claro, 32px de altura na tela (mais fino desde 2026-12-01, a pedido de Lisboa) e 44px de área de toque, entre o subtítulo (ou a frase do tempo) e o nome do sabor. Continua visível durante a cena. Substitui, nessas telas, a retirada do link em 2026-11-28.
- **Encaixe do pote:** os 30% do alto da caixa do pote são a folga da tampa e podem passar por cima do que está acima, para o pote ficar maior. O nome do sabor tem uma altura garantida entre o botão e a tampa.
- **Celulares baixos (até 599 × 760px):** textos e folgas menores, "Role para abrir" numa linha e bolinhas de 44px.
- **Celular deitado:** texto à esquerda e pote à direita, sem o nome do sabor ao fundo.
- **Cabeçalho:** 80px até 767px de largura (o logo continua com 72px). Entre 768 e 1023px, os links do menu ficam um pouco menores, numa linha só.
- **Catálogo no celular:** menos respiro no alto, para o primeiro pote aparecer na primeira tela.
- **Pote no toque:** arrastar o dedo para os lados gira o pote, que volta de frente ao soltar; arrastar para cima ou para baixo rola a página. Um toque sem arrastar abre os detalhes.
- **Atalho no mouse:** fica café (fundo Cacau, texto Baunilha), como os botões de contorno.
- **Bolinha escolhida:** só o anel na cor da geleia, sem sombra embaixo.
- **Foco depois de toque ou clique:** sem contorno, para não aparecer um bloco em volta do que foi tocado. Pelo teclado, o contorno continua (WCAG). Campos de texto mantêm o contorno.

## 23. Avaliações

Aprovado por Lisboa em 2026-12-01. No rodapé, entre os contatos e a identificação da vendedora, em todas as páginas.

- **Sem avaliações:** o convite "Já provou? Conte para a gente", o botão "Avaliar" e um balão dizendo que a primeira avaliação, com foto, aparece ali.
- **Com avaliações:** "O que dizem da Cozinha", a média com uma casa ("4,7"), estrelas em Cacau (meia estrela quando cabe) e o total. Embaixo, as 3 mais novas em balões Creme claro com pontinha, e "••• Ver mais avaliações (n)", que mostra mais 3 a cada toque. Uma coluna no celular, duas a partir de 600px e três a partir de 768px (desde 2026-12-07).
- **Balão:** primeiro nome e inicial do sobrenome ("Maria S."), estrelas, frases escolhidas em pílulas, comentário, a foto (quadrado de 96px, que abre grande ao toque) e o mês. O telefone nunca aparece.
- **Formulário:** janela em tela cheia no celular e caixa no computador. Estrelas de 1 a 5 (botões de opção de 48px, cheias em Mel com contorno Cacau, com o nome da nota: Ruim, Regular, Bom, Muito bom, Excelente), frases prontas que se marcam (Adorei!, Produto de ótima qualidade, Sabor delicioso, Entrega muito boa, Ótimo atendimento, Embalagem caprichada; marcada fica Cacau com ✓), comentário opcional de até 400 letras, foto opcional logo abaixo do comentário ("Adicionar foto", com prévia, "Trocar foto" e "Remover"), nome e telefone. Campos com 16px para o iPhone não dar zoom.
- **Publicação:** desde 2026-12-22, só depois que a Rosangela aprova (antes, aparecia na hora). Ela recebe um e-mail com o botão "Ver e publicar", que abre `/avaliacao/[id]`. A mesma página tira a avaliação do site.

