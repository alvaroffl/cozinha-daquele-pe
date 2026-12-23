# Elementos gráficos

Peças desenhadas no traço do logo: folha em forma de amêndoa com nervura, frutos cheios e galhos com ponta arredondada. Cores, tamanhos e regras gerais estão em `specs/design.md`.

Todas aguardam a aprovação da Rosangela, junto com o logo e a paleta.

## Arquivos

| Arquivo | Uso no site | Cor |
|---------|-------------|-----|
| `padrao-pomar.svg` | Fundo da primeira tela e da chamada final. Ladrilho de 320 × 320 que se repete sem emenda | Cacau a 8% sobre Café com leite (primeira tela), Canela a 12% sobre Baunilha (chamada final) |
| `padrao-pomar-celular.svg` | Mesmo uso abaixo de 600px. Tem menos elementos e deve ser usado menor (cerca de 240px), para ficar mais espaçado | Igual ao de desktop |
| `divisor-galho.svg` | Centro do divisor da marca, entre "Clássicas da casa" e "Para surpreender". As linhas dos lados são feitas no CSS | Mel ou Canela, pela cor do texto (`currentColor`) |
| `favicon.svg` | Ícone da aba do navegador. Vai para `src/app/icon.svg` na construção | Marrom do logo sobre Baunilha |
| `icones/` | Ícones de interface e dos passos | Cor do texto (`currentColor`) |

### Padrão pomar

O padrão entra no site como máscara (`mask-image`) sobre uma camada da cor desejada, com a opacidade da tabela. Assim a cor vem dos tokens e o SVG não precisa de uma versão por cor. A cor gravada no arquivo (Cacau) só serve para visualizar.

### Favicon

É a árvore do logo, com os mesmos galhos, folhas e frutos, sobre um quadrado arredondado Baunilha. O traço é mais grosso que no logo porque o traço original some em 16 e 32px. O desenho do logo não muda.

### Ícones

Grade de 24 × 24, traço de 1,5 com pontas arredondadas, sem preenchimento. São desenhos próprios, sem pacote de ícones.

| Ícone | Onde aparece |
|-------|--------------|
| `fruta.svg` | Como fazemos: frutas escolhidas |
| `panela.svg` | Como fazemos: cozimento lento |
| `ponto-brix.svg` | Como fazemos: ponto certo (Brix) |
| `pote.svg` | Como pedir: escolha a geleia |
| `whatsapp.svg` | Como pedir: chame no WhatsApp. Também nos botões de pedido (20px) |
| `sacola.svg` | Como pedir: combine a entrega ou a retirada |
| `instagram.svg` | Chamada final e rodapé |
| `menu.svg` | Botão do menu no celular |
| `fechar.svg` | Fechar o diálogo de produto e o menu do celular |

Nos passos, o ícone fica dentro de um círculo de 72px com borda Canela. Os ícones de WhatsApp e Instagram lembram os símbolos oficiais, mas são redesenhados no mesmo traço dos outros.
