# Loja — dados e fluxos

Fonte de verdade sobre **como a loja funciona por dentro**: banco de dados, criação do pedido, pagamento, frete e segurança. O que a loja faz para o cliente está em `specs/site.md` (seções 6 e 7). Os textos estão em `specs/conteudo.md`.

- Versão: v1 (planejamento)
- Atualizado em: 2026-11-24
- Stack: Next.js com servidor, Supabase (Postgres), Mercado Pago (Payment Brick) e Frenet (`specs/site.md`, seção 10).

---

## 1. Princípios

- **O servidor é a fonte da verdade.** Preço, estoque e frete vindos do navegador nunca são usados. O servidor busca tudo de novo no banco e na Frenet.
- **Só o webhook confirma pagamento.** A volta do cliente do Mercado Pago só serve para mostrar a página. Quem muda o pedido para "pago" é o webhook, depois de conferir a assinatura e consultar o pagamento na API.
- **Dinheiro em centavos.** Valores são inteiros (`2800` = R$ 28,00). Nada de número decimal para dinheiro.
- **Cópia no pedido.** O item do pedido guarda nome, peso e preço do momento da compra. Mudar o catálogo depois não altera pedidos antigos.
- **Dados mínimos.** Só o que o pagamento e a entrega exigem (LGPD).

## 2. Modelo de dados

> **Modelo híbrido (decisão de Lisboa em 2026-11-26).** O banco guarda só o que a Rosangela muda no dia a dia: a tabela `potes` (uma linha por pote: `slug`, `peso_g`, `nome`, `preco_centavos`, `disponivel` e `estoque`, que vazio quer dizer sem limite) e `entregas_locais`. Textos, fotos, combinações e potes 3D continuam no código (`src/dados/`). As tabelas `produtos` e `tamanhos` abaixo ficam como referência e não foram criadas. O SQL que vale é `supabase/001_loja.sql`: tabelas, RLS sem acesso público, e as funções `criar_pedido` (confere preço e estoque e grava o pedido numa transação) e `registrar_pagamento` (usada pelo webhook). O código do pedido (8 letras e números) vai para o Mercado Pago como `external_reference`. Se o banco cair, o catálogo usa os preços do código e a compra segue pelo WhatsApp.

```mermaid
erDiagram
    produtos ||--o{ tamanhos : "tem"
    tamanhos ||--o{ itens_pedido : "aparece em"
    pedidos ||--|{ itens_pedido : "tem"
    pedidos ||--o{ eventos_pagamento : "recebe"
```

### `produtos`

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | Chave |
| `slug` | text, único | Ex.: `limao-siciliano-pimenta`. Usado nas fotos e no endereço do diálogo |
| `nome` | text | |
| `familia` | text | `geleia` ou `antepasto` |
| `grupo` | text, opcional | `classicas` ou `surpreender` (só geleias) |
| `cor_sabor` | text | Token da tag (`cereja`, `mel`, `marmelada`, `ambar`, `paprica`, `citrico`, `alecrim`) |
| `descricao_curta` | text | Card, até 2 linhas |
| `descricao` | text | Diálogo |
| `harmonizacoes` | text[] | "Vai bem com" |
| `ingredientes` | text, opcional | Vazio = bloco não aparece |
| `validade` | text, opcional | Idem |
| `conservacao` | text, opcional | Idem |
| `fotos` | jsonb | Lista com arquivo, texto alternativo, largura e altura (de `imagens-site/fotos.json`) |
| `ordem` | int | Posição na vitrine |
| `ativo` | boolean | Falso = some do site sem apagar |
| `criado_em`, `atualizado_em` | timestamptz | |

### `tamanhos`

Cada tamanho que pode ir para a sacola: 150 g e 250 g nas geleias, 200 g na caponata.

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | Chave |
| `produto_id` | uuid → `produtos` | |
| `peso_g` | int | 150, 200 ou 250. Único por produto |
| `preco_centavos` | int, > 0 | |
| `estoque` | int, ≥ 0 | |
| `peso_envio_g` | int | Pote cheio com proteção, para o frete. 300 g nos dois tamanhos |
| `altura_cm`, `largura_cm`, `comprimento_cm` | int | Medidas do pote embalado, para o frete. 10 × 10 × 10 cm em todos |
| `ativo` | boolean | |

### `entregas_locais`

Cidades próximas com entrega própria da Rosangela.

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | |
| `cidade`, `uf` | text | Comparadas com o resultado do CEP, sem acento e sem diferença de maiúsculas |
| `taxa_centavos` | int, ≥ 0 | |
| `ativo` | boolean | |

### `pedidos`

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | Chave interna. Vai para o Mercado Pago como `external_reference` |
| `codigo` | text, único | Código público, aleatório e difícil de adivinhar (ex.: `DP-7K2M9QX4`). Aparece no endereço `/pedido/[codigo]` |
| `situacao` | enum | Ver seção 3 |
| `cliente_nome`, `cliente_email`, `cliente_celular`, `cliente_cpf` | text | |
| `endereco` | jsonb | CEP, rua, número, complemento, bairro, cidade e UF |
| `entrega_tipo` | text | `retirada`, `local` ou `envio` (`retirada` desde `supabase/008_retirada.sql`, sempre com frete zero e endereço vazio) |
| `entrega_servico` | text, opcional | Nome da transportadora (envio) |
| `entrega_servico_id` | text, opcional | Código do serviço na Frenet (`ServiceCode`) |
| `entrega_prazo_dias` | int, opcional | Prazo da transportadora, sem contar o preparo |
| `subtotal_centavos`, `frete_centavos`, `total_centavos` | int | Calculados no servidor. Com cupom, `total = subtotal - desconto + frete` |
| `cupom`, `desconto_centavos` | text opcional, int | Cupom usado (ex.: `NATAL10`) e quanto tirou do subtotal. `desconto_centavos` é 0 sem cupom e nunca passa do subtotal (`supabase/010_cupom.sql`) |
| `mp_preferencia_id` | text | `ordem:{id}` de um pagamento pendente no site (Pix ou cartão em análise). No Checkout Pro, a preferência |
| `mp_pagamento_id` | text, opcional | Preenchido pelo webhook |
| `rastreio` | text, opcional | Preenchido pela Rosangela, na página dela (seção 11) |
| `enviado_em`, `entregue_em`, `rastreio_consultado_em` | timestamptz, opcional | Despacho, chegada e última consulta do rastreio (`supabase/007_entregas.sql`) |
| `observacao_interna` | text, opcional | Ex.: estoque insuficiente na aprovação |
| `aceite_politicas_em` | timestamptz | Momento do aceite das políticas |
| `criado_em`, `pago_em`, `atualizado_em` | timestamptz | |

### `itens_pedido`

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | |
| `pedido_id` | uuid → `pedidos` | |
| `tamanho_id` | uuid → `tamanhos` | |
| `nome_produto`, `peso_g`, `preco_unitario_centavos` | cópias do momento da compra | |
| `quantidade` | int, > 0 | |

### `eventos_pagamento`

Registro de cada aviso do Mercado Pago, para auditoria e para não processar o mesmo aviso duas vezes.

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | uuid | |
| `pedido_id` | uuid, opcional | |
| `mp_pagamento_id` | text | |
| `status_mp` | text | Ex.: `approved`, `pending`, `rejected` |
| `processado` | boolean | |
| `recebido_em` | timestamptz | |

Único por (`mp_pagamento_id`, `status_mp`): o mesmo aviso repetido não é processado de novo.

## 3. Situações do pedido

```mermaid
stateDiagram-v2
    [*] --> aguardando_pagamento: pedido criado
    aguardando_pagamento --> pago: webhook approved
    aguardando_pagamento --> cancelado: recusado e expirado (48h)
    pago --> em_preparo: Rosangela
    em_preparo --> enviado: Rosangela (com rastreio)
    em_preparo --> entregue: entrega local
    enviado --> entregue: rastreio ou Rosangela
    pago --> cancelado: estorno ou contestação
```

| Status do Mercado Pago | Efeito no pedido |
|------------------------|------------------|
| `approved` | `pago`, `pago_em` preenchido, baixa de estoque, e-mails |
| `pending`, `in_process` | Continua `aguardando_pagamento` |
| `rejected`, `cancelled` | Continua `aguardando_pagamento` (o cliente pode tentar de novo). Vira `cancelado` depois de 48 horas sem pagamento |
| `refunded`, `charged_back` | `cancelado` e aviso para a Rosangela |

Na v1, a passagem para `cancelado` por tempo é feita pela Rosangela no painel, com uma lista dos pedidos parados. Uma tarefa automática fica para depois.

## 4. Criar o pedido

Linhas repetidas do mesmo pote são somadas no servidor, e o limite de 20 vale para o total. O botão de pagar trava no primeiro toque, para não criar pedidos repetidos. A sacola do navegador é acertada com o catálogo (nome, preço e itens que saíram) para o valor mostrado ser o cobrado.

Server Action em `src/app/finalizar/`. Entrada: dados do cliente, endereço, itens (`tamanho_id` e quantidade), entrega escolhida e aceite.

1. Validar todos os campos no servidor (formato de e-mail, CPF com dígitos verificadores, CEP, quantidades de 1 a 20).
2. Buscar os tamanhos no banco. Recusar itens inativos ou sem estoque suficiente, com a mensagem de `specs/conteudo.md`.
3. Calcular o subtotal com os preços do banco.
   - **Cupom (desde 2026-12-21):** se veio um cupom, o servidor o confere (`src/lib/cupom.ts`; cupom digitado e inválido recusa o pedido, não segue sem desconto). O desconto é de `percentual`% do subtotal, arredondado ao centavo mais perto (meio centavo sobe), e **não incide sobre o frete**. O navegador nunca manda o valor: o site passa à função `criar_pedido` só o nome e o percentual do cupom já conferidos, e o banco calcula o desconto com os preços dele (`supabase/010_cupom.sql`; a mesma conta está em `src/lib/desconto.ts`, com teste). A tela confere o cupom antes, em `POST /api/cupom` (20 tentativas por IP a cada 15 minutos), só para mostrar o desconto. Ao cobrar, os potes vão ao Mercado Pago numa linha só, "Geleias e antepastos (cupom NATAL10)", com o valor já descontado, mais o frete: o Mercado Pago não aceita item de valor negativo e dividir o desconto por pote deixaria a soma errada por centavos. O webhook segue conferindo o valor pago contra `total_centavos`, que já inclui o desconto. O NATAL10 vale até 2027-01-17 e uma vez por CPF: o servidor confere ao fechar o pedido e de novo ao cobrar (`cupomJaUsado`), e só pedido pago conta como uso. No pedido pelo WhatsApp sem o banco, o limite não é conferido.
4. Calcular o frete de novo:
   - `retirada`: não cota nada. Frete zero, e o endereço que vier do navegador é descartado (só nome, e-mail, celular e CPF são validados).
   - `local`: a cidade do CEP precisa estar em `entregas_locais`. Usa a taxa da tabela.
   - `local` e `envio`: a cidade e o estado do endereço precisam ser os do CEP (ViaCEP), porque o frete sai do CEP. Diferentes: o pedido é recusado, com o erro no campo Cidade. CEP que o ViaCEP não conhece: segue pelo WhatsApp. ViaCEP fora do ar: o pedido segue, sem essa conferência.
   - `envio`: nova cotação na Frenet. O serviço escolhido precisa estar na resposta, e vale o preço novo.
5. Gravar pedido e itens numa função do banco (uma transação só), com situação `aguardando_pagamento` e código aleatório.
6. Com a chave pública (`NEXT_PUBLIC_MP_PUBLIC_KEY`), devolver o código, o total e as parcelas: a página abre o Payment Brick. A cobrança é outra Server Action (`src/app/finalizar/pagar.ts`):
   - lê o pedido no banco e só cobra o que está `aguardando_pagamento`;
   - do navegador vêm só a forma de pagar e, no cartão, o código gerado pelo Mercado Pago, as parcelas e o documento do titular; valor, e-mail, nome e endereço saem do banco;
   - `POST /v1/orders` (API de pedidos, desde 2026-12-01) com `X-Idempotency-Key`, para um duplo toque não cobrar duas vezes; o frete vai como item, e a soma dos itens precisa fechar com o total;
   - cartão recusado volta com HTTP 402 e o pedido do Mercado Pago em `failed`;
   - limite de 10 tentativas por IP a cada 15 minutos e 6 por pedido a cada hora (contra teste de cartões roubados);
   - aprovado: registra o pagamento na hora (mesmo caminho do webhook); pendente: guarda o id; recusado: mostra o motivo e permite tentar de novo.

Sem a chave pública, o caminho é o Checkout Pro. Criar a preferência no Mercado Pago:
   - itens com nome, quantidade e preço unitário; frete como item separado;
   - `payer.email` do cliente;
   - `external_reference` = `pedidos.id`;
   - `notification_url` = `{site}/api/webhooks/mercado-pago`;
   - `back_urls` (sucesso, pendente e falha) = `{site}/pedido/{codigo}`, com `auto_return` em aprovado;
   - validade da preferência de 48 horas.
7. Salvar `mp_preferencia_id` e redirecionar o cliente para o checkout do Mercado Pago.

Se o pagamento falhar, o pedido continua `aguardando_pagamento`, e o cliente vê o erro geral com o link do WhatsApp.

## 5. Webhook do Mercado Pago

Desde `supabase/003_pagamentos.sql`: o pedido só é cancelado por estorno ou contestação **do pagamento que o quitou**; devolução de outro pagamento vira aviso em `observacao_interna`. Segundo pagamento aprovado, ou aprovado em pedido cancelado, também gera aviso para devolver.

Route Handler em `src/app/api/webhooks/mercado-pago/route.ts`.

```mermaid
sequenceDiagram
    participant C as Cliente
    participant S as Site (servidor)
    participant MP as Mercado Pago
    participant DB as Supabase
    C->>S: Ir para o pagamento
    S->>DB: grava pedido (aguardando)
    S-->>C: mostra o formulário de pagamento
    C->>MP: dados do cartão (viram um código)
    C->>S: pagar
    S->>MP: cria o pedido, que já cobra
    MP->>S: webhook (id do pedido ou do pagamento)
    S->>S: confere assinatura
    S->>MP: consulta o pedido
    S->>DB: atualiza pedido e estoque
    S-->>C: leva para /pedido/[codigo]
    C->>S: abre a página do pedido
    S->>DB: lê a situação
```

1. Conferir a assinatura do cabeçalho `x-signature` com a chave secreta do webhook. Assinatura inválida: responder 401 e não fazer nada.
2. Consultar a API do Mercado Pago pelo id recebido. O corpo do aviso não é usado como verdade. Há dois tipos de aviso:
   - `order` (pagamento dentro do site): consulta o pedido em `/v1/orders/{id}` e traduz o estado (`src/lib/ordens.ts`);
   - `payment`: da página do Mercado Pago (traz o número da compra em `order`), registra o pagamento; se for de um pedido da API de pedidos, procura o pedido e registra por ele, para o mesmo dinheiro não entrar duas vezes.
3. Achar o pedido pelo `external_reference` e conferir se o valor pago é igual ao `total_centavos`. Valor diferente: não marcar como pago e registrar em `observacao_interna`.
4. Registrar em `eventos_pagamento`. Se o par (pagamento, status) já foi processado, parar aqui.
5. Aplicar o efeito da tabela da seção 3. No `approved`, a baixa de estoque e a mudança para `pago` acontecem numa função do banco, na mesma transação.
6. Responder 200. O Mercado Pago reenvia o aviso se não receber resposta.

**Estoque na aprovação:** a regra é "esgotado" (confirmada em 2026-11-24). Tamanho com estoque zero aparece como esgotado e não entra na sacola. Se o estoque acabar entre a sacola e o pagamento, o pedido fica `pago` mesmo assim, o estoque vai a zero e a `observacao_interna` avisa a Rosangela, que faz mais ou devolve o valor. Os sabores sazonais ficam com estoque zero fora da época.

### E-mails (desde 2026-12-01)

Enviados por SMTP, pela caixa do domínio na Hostinger, com o `nodemailer` (`src/lib/email.ts`, textos em `src/lib/emails-do-pedido.ts`).

| Quando | Para quem | O que leva |
|--------|-----------|------------|
| Pagamento aprovado (webhook) | Rosangela | Itens, entrega, endereço e contato da cliente, com o CPF para a etiqueta (desde 2026-12-02). O e-mail da cliente nunca leva o CPF |
| Pagamento aprovado (webhook) | Cliente | Resumo, prazo de preparo, link da página do pedido e WhatsApp |
| Pedido marcado como enviado | Cliente | Código de rastreio, link da transportadora e da página do pedido |
| Pedido entregue (rastreio ou botão da Rosangela) | Cliente | Aviso de que chegou, link da página do pedido (para avaliar) e WhatsApp |
| Rastreio sem confirmar no prazo (prazo da transportadora mais 5 dias) | Rosangela | Pergunta se chegou, com o botão para confirmar |
| Pagamento em dobro, de valor diferente ou de pedido cancelado | Rosangela | Alerta para conferir |

- Cada e-mail sai uma vez só: o banco marca o envio (`email_*_em`, `supabase/006_emails.sql`) antes de mandar e desmarca se falhar. Se o e-mail do pagamento falhar, o webhook responde erro e o Mercado Pago tenta de novo.
- Envio: um gatilho do banco chama `POST /api/avisos/envio` com o código quando `situacao` vira `enviado`. Para transportadora, o e-mail espera o `rastreio`; na entrega própria, não. O endereço não pede senha porque só manda o que o banco confirma, uma vez.
- Para reenviar, apagar o valor da coluna `email_*_em` correspondente e salvar de novo o pedido.
- A página do pedido mostra o andamento (pago, em preparo, enviado, entregue) e o código de rastreio.

### Entrega sem o painel (desde 2026-12-03)

- O e-mail de pedido novo leva um botão para `/entrega/[codigo]?chave=...` (seção 11). A chave é um HMAC do código com a chave secreta do banco: se a chave do banco for trocada, os links já enviados deixam de valer.
- A cada 4 horas o banco chama `POST /api/avisos/rastreio` (`pg_cron`, `supabase/007_entregas.sql`). O site consulta na Frenet (`/tracking/trackinginfo`, só com o código do serviço e o de rastreio) os pedidos enviados, cada um no máximo uma vez a cada 3 horas, e reenvia os e-mails que falharam.
- Só vira `entregue` com sinal claro: evento de tipo 9 ou a frase de entrega ao destinatário. Na dúvida, a Rosangela recebe a pergunta.
- **A confirmar com um rastreio real:** se a consulta funciona para etiqueta feita fora da Frenet e se ela usa o tipo 9 (a documentação só o descreve no aviso automático).

## 6. Página do pedido

Código fora do formato, ou que o banco não conhece, mostra "Página não encontrada". Sem informação no endereço, o pedido aguardando aparece como "pagamento em andamento". A sacola só é esvaziada na volta de um pagamento aprovado, não ao rever o pedido.

- Lê a situação no banco pelo `codigo`, no servidor.
- Os parâmetros que o Mercado Pago coloca no endereço servem só de dica. Se dizem "aprovado" e o banco ainda diz "aguardando", a página mostra "Confirmando o pagamento…" e tenta de novo algumas vezes.
- Mostra o primeiro nome, os itens, a entrega, a cidade e o total. CPF, e-mail e endereço completo não aparecem na página.

## 7. Frete

Route Handler `POST /api/frete`. Entrada: CEP e itens (`slug`, `pesoG` e quantidade). O cálculo está em `src/lib/frete.ts`. Na finalizar compra, as opções aparecem depois do CEP, com a mais barata já escolhida; o servidor cota de novo ao fechar o pedido, grava o frete (`supabase/002_frete.sql`) e manda o frete ao Mercado Pago como item separado. Sem nenhuma opção, o pedido segue pelo WhatsApp.

1. Buscar o endereço do CEP (ViaCEP).
2. Se a cidade estiver em `entregas_locais`, incluir a opção "Entrega local" com a taxa da tabela. Cidades confirmadas: Três Rios, Areal, Comendador Levy Gasparian, Sapucaia e Posse (taxas **a confirmar**).
3. Chamar a cotação da Frenet: `POST https://api.frenet.com.br/shipping/quote`, com o cabeçalho `token`. Corpo: `SellerCEP` (CEP de origem em Três Rios, variável de ambiente), `RecipientCEP`, `ShipmentInvoiceValue` (valor dos produtos, em reais) e `ShippingItemArray`, um item por pote com `Weight` (kg), `Length`, `Height` e `Width` (cm) e `Quantity`. As medidas e o peso são os confirmados (10 × 10 × 10 cm e 300 g por pote) e ficam no código, porque a tabela `tamanhos` não foi criada.
4. A resposta traz a lista `ShippingSevicesArray` (a grafia é assim na documentação). Ficam só os itens sem `Error` e com preço, ordenados pelo preço, com transportadora, nome do serviço, prazo em dias (`DeliveryTime`) e valor (`ShippingPrice`, que vem como texto).
5. Falha da Frenet: devolver só a entrega local (se houver) e a mensagem de frete indisponível.

As etiquetas são geradas pela Rosangela no painel da Frenet na v1.

A documentação consultada (docs.frenet.com.br, em 2026-11-30) não mostra um ambiente de teste separado nem diz o alcance do token.

## 8. Segurança e privacidade

- **Row Level Security ligado em todas as tabelas.**
  - `produtos`, `tamanhos` e `entregas_locais`: leitura pública só de linhas `ativo = true`. Nenhuma escrita pública.
  - `pedidos`, `itens_pedido` e `eventos_pagamento`: nenhum acesso público. Só o servidor, com a chave de serviço.
- A chave de serviço do Supabase, o token do Mercado Pago, a chave do webhook e o token da Frenet só existem no servidor. Nunca com prefixo `NEXT_PUBLIC_`.
- Código do pedido aleatório, com pelo menos 8 caracteres sem ambiguidade (sem 0, O, 1, I), para não dar para adivinhar pedidos de outras pessoas.
- CPF guardado só para pagamento e envio. A política de privacidade diz por quanto tempo os dados ficam guardados (**a definir** com a Rosangela).
- Nenhum dado pessoal em endereço de página, em registro de erro ou em mensagem do WhatsApp.
- **Revisão de 2026-12-01:**
  - Cabeçalhos de segurança em todas as páginas (`next.config.mjs`): política de conteúdo (só o próprio site e o ViaCEP; nenhum site pode abrir este dentro de um quadro), HSTS, `nosniff`, `Referrer-Policy` e `Permissions-Policy`. O `X-Powered-By` não é enviado.
  - Limite de tentativas por IP, na memória do servidor (`src/lib/limite-de-tentativas.ts`): 8 pedidos a cada 15 minutos, 30 cotações de frete a cada 10 minutos e 3 avaliações por hora. Sem IP conhecido, não limita, para não bloquear clientes de verdade. O IP vem do `x-real-ip`, que a Hostinger escreve por cima do que o visitante mandar (o começo do `x-forwarded-for` pode ser forjado; conferido em 2026-12-01). No IPv6, conta o bloco (4 primeiros grupos).
  - Avaliações: campo-armadilha, tempo mínimo de preenchimento, comentário sem links e até 400 letras, tabela sem acesso público (`supabase/005_avaliacoes.sql`). O telefone nunca vai para a página.
  - Foto da avaliação (`supabase/009_fotos_avaliacoes.sql`): uma por avaliação, opcional. O navegador reduz para até 1280px em JPEG (o que apaga os dados escondidos, como o local); o servidor confere que é JPEG de até 700 KB e apaga de novo esses dados, porque um envio direto não passa pelo navegador.
    As avaliações entram com `visivel` falso e só aparecem quando a Rosangela publica, pelo link assinado do e-mail (`/avaliacao/[id]`, desde 2026-12-22).
    A foto fica num balde privado do Supabase Storage e sai por `/avaliacoes/foto/[nome]`, só se a avaliação estiver visível (cache de 5 minutos).
  - Conferido: segredos fora do git, `npm audit` sem vulnerabilidades, webhook sem assinatura recusado, pedido com código inventado dá 404, React escapa todo texto vindo do banco.
  - Pedido, pagamento e avaliação vão para endereços fixos (`/api/pedido`, `/api/pagamento` e `/api/avaliacoes`, desde 2026-12-08), que só aceitam o próprio site (`src/lib/envio-do-site.ts`) e limitam o tamanho (64 KB; a avaliação, 1 MB). Com uma ação do servidor, o envio falhava em página aberta antes de uma publicação. As ações do servidor que restam (página de entrega) têm a conferência de origem do Next.js.

## 9. Variáveis de ambiente

| Variável | Onde | Para quê |
|----------|------|----------|
| `NEXT_PUBLIC_SITE_URL` | público | Links de volta e do webhook |
| `NEXT_PUBLIC_WHATSAPP` | público | Número no formato `5524992145503` |
| `SUPABASE_URL` | servidor | Endereço do projeto |
| `SUPABASE_SECRET_KEY` | servidor | Chave secreta (`sb_secret_…`). O site fala com o Supabase só pelo servidor, por `fetch` na API REST, sem biblioteca e sem chave no navegador |
| `MP_ACCESS_TOKEN` | servidor | API do Mercado Pago |
| `MP_WEBHOOK_SECRET` | servidor | Conferir a assinatura do webhook |
| `FRENET_TOKEN` | servidor | Cotação de frete na Frenet |
| `CEP_ORIGEM` | servidor | De onde saem os envios |
| `SMTP_USER` e `SMTP_PASSWORD` | servidor | Caixa do domínio na Hostinger que envia os e-mails. Sem as duas, nada é enviado |
| `SMTP_HOST` e `SMTP_PORT` | servidor | Opcionais. Padrão: `smtp.hostinger.com`, 465 |
| `EMAIL_VENDEDORA` | servidor | Opcional. Para onde vão os avisos de pedido novo. Padrão: o e-mail do rodapé |

O repositório tem só o `.env.example`, sem valores.

## 10. Testes antes de abrir a loja

- Mercado Pago com usuários e cartões de teste: aprovado, recusado, Pix pendente e estorno.
- Webhook repetido, fora de ordem e com assinatura errada.
- Preço alterado no navegador (o servidor precisa ignorar).
- Estoque acabando entre a sacola e o pagamento.
- CEP inexistente, cidade de entrega local e cidade distante.
- Frenet fora do ar.
- Um pedido real de valor baixo, do começo ao fim, antes da divulgação.

## 11. Como a Rosangela cuida dos pedidos

Ela não usa o painel do Supabase (decisão de 2026-12-03). Tudo parte do e-mail de pedido novo:

| Entrega | O que ela faz | O que o site faz |
|---------|---------------|------------------|
| Transportadora | Toca em "Despachei o pedido" e cola o código de rastreio | Avisa a cliente do envio e, quando o rastreio confirma, da chegada |
| Própria | Toca em "Entreguei o pedido" e confirma | Avisa a cliente da chegada |

**Entrada (desde 2026-12-03):** o link do e-mail não basta. A página pede um código de 6 números, enviado só ao e-mail da Rosangela (`EMAIL_VENDEDORA` ou o do rodapé), sem senha. O código vale 10 minutos, uma vez, com 5 tentativas; há no máximo 3 pedidos de código por aparelho a cada 15 minutos, 6 por hora e 20 por dia no total. O aparelho fica conectado por 30 dias, num cookie assinado, até tocar em "Sair deste aparelho". Nada disso vai para o banco: a contagem fica na memória do servidor e zera quando ele reinicia. O e-mail de pedido novo não tem mais "Responder" para a cliente, para o botão não ir junto numa resposta.

Estoque e preços ainda só mudam no painel do Supabase; resolver isso depende do painel próprio da fase 2.
