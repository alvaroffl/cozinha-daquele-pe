# Cozinha D'aquele pé

Site e loja virtual da Cozinha D'aquele pé, marca de geleias artesanais e antepastos, com catálogo em 3D, cálculo de frete e pagamento online.

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?logo=threedotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)
![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-5FA04E?logo=nodedotjs&logoColor=white)

**Site:** [daquelepe.com](https://daquelepe.com)

## Sumário

- [Visão geral](#visão-geral)
- [Telas](#telas)
- [Depoimento da cliente](#depoimento-da-cliente)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura resumida](#arquitetura-resumida)
- [Como rodar localmente](#como-rodar-localmente)
- [Scripts disponíveis](#scripts-disponíveis)
- [Deploy](#deploy)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Créditos e uso](#créditos-e-uso)

## Visão geral

O projeto reúne a página institucional da marca e uma loja completa: a pessoa escolhe os potes, monta a sacola, calcula a entrega pelo CEP, aplica um cupom, revisa o pedido e paga sem sair do site. O WhatsApp fica disponível como canal alternativo e recebe o pedido já escrito quando algum serviço externo não responde.

Preços, frete e desconto são sempre recalculados no servidor. O que vem do navegador não define valores.

## Telas

| Home | Catálogo |
|------|----------|
| ![Página inicial, com o pote de geleia de laranja em 3D](docs/screenshots/home.png) | ![Catálogo, com o carrossel de sabores em 3D](docs/screenshots/catalogo.png) |

| Página de produto | Sacola |
|-------------------|--------|
| ![Diálogo de detalhes da geleia de frutas vermelhas](docs/screenshots/produto.png) | ![Sacola aberta com uma geleia](docs/screenshots/sacola.png) |

| Entrega por CEP | Revisão do pedido |
|-----------------|-------------------|
| ![Endereço e opções de frete calculadas pelo CEP](docs/screenshots/entrega-cep.png) | ![Formulário preenchido e resumo do pedido com o total](docs/screenshots/revisao-pedido.png) |

**Cupom**, antes e depois de aplicar:

![Resumo do pedido antes e depois do cupom de desconto](docs/screenshots/cupom.png)

As telas mostram dados fictícios de cliente.

## Depoimento da cliente

> Primeiramente, gostaria de agradecer pela parceria com a Cozinha D'aquele pé e pelo cuidado dedicado à criação do nosso site.
>
> Fazendo uma avaliação do resultado, posso dizer que fiquei muito satisfeita! O site ficou moderno, interativo e visualmente atraente, com uma excelente escolha de cores e imagens reais, que valorizam nossos produtos.
>
> A navegação é simples e intuitiva, facilitando a interação do cliente e tornando a experiência de compra muito prática e agradável.
>
> Outro ponto importante é que o site conseguiu traduzir muito bem a essência da marca D'aquele pé, transmitindo nosso conceito artesanal, o cuidado com a qualidade e a identidade acolhedora da nossa cozinha.
>
> Acredito que o resultado representa muito bem a nossa marca e será uma ferramenta importante para fortalecer nossa presença no mercado e aproximar ainda mais nossos clientes.
>
> Muito obrigada pela parceria, dedicação e profissionalismo!
>
> **Rosangela**, da Cozinha D'aquele pé

## Funcionalidades

**Vitrine**

- Página inicial com um pote em 3D que abre conforme a rolagem e um carrossel de sabores. A foto do produto entra no lugar quando o 3D não pode rodar.
- Catálogo com carrosséis em 3D por grupo e diálogo de detalhes de cada produto.
- Avaliações de clientes, com nota, comentário e foto opcional, publicadas depois de aprovadas pela vendedora.

**Compra**

- Sacola guardada no navegador e conferida com o catálogo atual.
- Entrega por transportadora, com cotação pelo CEP, entrega própria nas cidades habilitadas ou retirada.
- Cupom de desconto validado no servidor, aplicado sobre os produtos e não sobre o frete.
- Pagamento por Pix ou cartão, com o formulário do Mercado Pago dentro do site.
- Pedido pelo WhatsApp como alternativa.

**Pós-venda**

- Página de acompanhamento do pedido, com andamento e código de rastreio.
- E-mails de confirmação, envio e entrega.
- Página restrita para a vendedora registrar despacho e entrega, com acesso por código enviado ao e-mail dela.
- Conferência periódica do rastreio.

## Tecnologias

| Camada | Tecnologia |
|--------|------------|
| Aplicação | Next.js 16 (App Router), React 19 e TypeScript 6 |
| 3D | Three.js, React Three Fiber e Drei |
| Estilo | CSS Modules e tokens em CSS |
| Banco de dados e arquivos | Supabase (Postgres e Storage), acessado pela API REST |
| Pagamento | Mercado Pago (Payment Brick e Checkout Pro) |
| Frete e rastreio | Frenet |
| Busca de endereço | ViaCEP |
| E-mail | Nodemailer (SMTP) |
| Testes | Executor de testes nativo do Node.js |
| Hospedagem | Hostinger (aplicação Node.js) |

## Arquitetura resumida

```mermaid
flowchart LR
    N[Navegador] --> S[Next.js: páginas e rotas de API]
    N -->|dados do cartão| MP[Mercado Pago]
    N -->|busca de endereço| V[ViaCEP]
    S --> DB[(Supabase)]
    S --> MP
    S --> F[Frenet]
    S --> V
    S --> E[SMTP]
    MP -->|webhook assinado| S
    DB -->|avisos de envio e rastreio| S
```

- **Catálogo híbrido:** textos, fotos e modelos 3D ficam no código. Preço, disponibilidade e estoque vêm do banco.
- **Criação do pedido:** o servidor valida os dados, cota o frete de novo e chama uma função do Postgres que calcula o total com os preços do banco e grava tudo numa única transação.
- **Pagamento:** a confirmação vem da API do Mercado Pago, na resposta da cobrança ou pelo webhook, que tem a assinatura conferida. O número do cartão não passa pelo servidor do site.
- **Acesso ao banco:** todas as tabelas têm Row Level Security ligado e nenhuma permissão pública. Só o servidor lê e grava.

O detalhamento está em [`specs/loja.md`](specs/loja.md).

## Como rodar localmente

Requisitos: Node.js 24 ou mais novo e npm.

```bash
git clone https://github.com/alvaroffl/cozinha-daquele-pe.git
cd cozinha-daquele-pe
npm install
cp .env.example .env.local
npm run dev
```

O site abre em `http://localhost:3000`. Sem as credenciais dos serviços externos, ele funciona com o catálogo do código e encaminha o pedido pelo WhatsApp.

### Variáveis de ambiente

As variáveis com o prefixo `NEXT_PUBLIC_` ficam visíveis no navegador. As demais são usadas só no servidor e não devem ser versionadas.

| Variável | Finalidade |
|----------|------------|
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site |
| `NEXT_PUBLIC_WHATSAPP` | Número que recebe os pedidos pelo WhatsApp |
| `NEXT_PUBLIC_POTE_3D` | Liga ou desliga o pote em 3D da abertura |
| `NEXT_PUBLIC_MP_PUBLIC_KEY` | Chave pública do Mercado Pago; ativa o pagamento dentro do site |
| `MP_ACCESS_TOKEN` | Acesso à API do Mercado Pago |
| `MP_WEBHOOK_SECRET` | Conferência da assinatura do webhook |
| `MP_PARCELAS_MAXIMAS` | Número máximo de parcelas |
| `MP_PARCELAMENTO_MINIMO_REAIS` | Valor mínimo da compra para parcelar |
| `SUPABASE_URL` | Endereço do projeto no Supabase |
| `SUPABASE_SECRET_KEY` | Chave secreta do Supabase |
| `FRENET_TOKEN` | Acesso à API da Frenet |
| `CEP_ORIGEM` | CEP de saída dos envios |
| `SMTP_USER` | Usuário da caixa que envia os e-mails |
| `SMTP_PASSWORD` | Senha da caixa que envia os e-mails |
| `SMTP_HOST` | Servidor SMTP (opcional) |
| `SMTP_PORT` | Porta do servidor SMTP (opcional) |
| `EMAIL_VENDEDORA` | Destino dos avisos de pedido (opcional) |

### Banco de dados

Execute os arquivos de `supabase/` no SQL Editor do Supabase, em ordem numérica, de `001_loja.sql` a `010_cupom.sql`. Os arquivos `006` e `007` contêm o endereço de produção nos avisos automáticos: troque-o antes de usar em outro ambiente.

## Scripts disponíveis

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Copia as imagens e inicia o ambiente de desenvolvimento |
| `npm run build` | Copia as imagens e gera a versão de produção, com Webpack |
| `npm start` | Inicia a versão de produção já gerada |
| `npm run lint` | Verifica o código com o ESLint |
| `npm test` | Executa os testes automatizados |
| `npm run imagens` | Copia as fotos tratadas de `imagens-site/` para `public/img/` |

## Deploy

A produção roda na Hostinger, como aplicação Node.js, em [daquelepe.com](https://daquelepe.com). A configuração da hospedagem fica no painel do provedor; o repositório não tem arquivo de deploy nem fluxo de integração contínua.

1. Aplique as migrações novas de `supabase/` antes de publicar o código que depende delas.
2. Configure as variáveis de ambiente no painel. As que começam com `NEXT_PUBLIC_` entram no build: ao mudar uma delas, gere o site de novo.
3. Gere a versão com `npm run build` e inicie com `npm start`.
4. No Mercado Pago, cadastre o webhook em `/api/webhooks/mercado-pago`, com os eventos de pagamentos e de pedidos (Order).

## Estrutura de pastas

```text
.
├── src/
│   ├── app/            # Páginas e rotas de API
│   ├── components/     # Cena 3D, loja, seções, marca e interface
│   ├── dados/          # Catálogo, sabores e configuração dos potes 3D
│   ├── lib/            # Regras de negócio e integrações
│   └── styles/         # Tokens e estilos globais
├── supabase/           # Migrações SQL
├── testes/             # Testes automatizados
├── scripts/            # Tratamento de fotos e de fontes
├── public/             # Vídeos e imagens da marca
├── imagens-site/       # Fotos tratadas para o site
├── marca/              # Logo e elementos gráficos
├── specs/              # Especificações de design e da loja
└── docs/screenshots/   # Capturas de tela
```

Alguns comentários do código citam documentos internos do projeto (textos, entrevistas e fotos originais), que não fazem parte deste repositório.

## Créditos e uso

Projeto desenvolvido por [@alvaroffl](https://github.com/alvaroffl), com o [Claude](https://claude.com), da Anthropic, como assistente de desenvolvimento.

Marca, logo, fotos e textos pertencem à Cozinha D'aquele pé e não podem ser reutilizados sem autorização. O repositório não tem uma licença de código aberto. A fonte Fraunces é distribuída sob a [SIL Open Font License](src/app/fontes/OFL-Fraunces.txt).
