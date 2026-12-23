// O que a página do pedido diz em cada situação. Muda com a forma de entrega:
// na retirada nada é enviado, e só a transportadora tem código de rastreio.

export type Situacao =
  | 'aprovado'
  | 'preparando'
  | 'enviado'
  | 'entregue'
  | 'confirmando'
  | 'pendente'
  | 'recusado'
  | 'cancelado';

export type TipoDeEntrega = 'combinar' | 'retirada' | 'local' | 'envio';

type Texto = { rotulo: string; titulo: string; texto: string };

/** As etapas depois do pagamento, na ordem, para a linha do tempo. */
const ETAPAS: { situacao: Situacao; nome: string }[] = [
  { situacao: 'aprovado', nome: 'Pagamento aprovado' },
  { situacao: 'preparando', nome: 'Em preparo' },
  { situacao: 'enviado', nome: 'Enviado' },
  { situacao: 'entregue', nome: 'Entregue' },
];

export const etapasDoPedido = (entrega?: TipoDeEntrega) =>
  entrega === 'retirada'
    ? ETAPAS.filter((e) => e.situacao !== 'enviado').map((e) =>
        e.situacao === 'entregue' ? { ...e, nome: 'Retirado' } : e,
      )
    : ETAPAS;

const TEXTOS: Record<Situacao, { rotulo: string; titulo: string; texto: string }> = {
  aprovado: {
    rotulo: 'Pagamento aprovado',
    titulo: 'Obrigada pelo seu pedido!',
    texto: 'A Rosangela já vai separar os seus potes. Para combinar a entrega, é só chamar no WhatsApp com o código do pedido.',
  },
  preparando: {
    rotulo: 'Pedido em preparo',
    titulo: 'Seus potes estão sendo preparados',
    texto: 'A Rosangela está separando o seu pedido. Quando ele sair, o código de rastreio aparece aqui e vai para o seu e-mail.',
  },
  enviado: {
    rotulo: 'Pedido enviado',
    titulo: 'Seu pedido está a caminho',
    texto: 'Os potes já saíram da cozinha. Em caso de dúvida, chame no WhatsApp com o código do pedido.',
  },
  entregue: {
    rotulo: 'Pedido entregue',
    titulo: 'Bom apetite!',
    texto: 'Seu pedido foi entregue. Se quiser, conte para a gente o que achou, no botão "Avaliar" no fim da página.',
  },
  confirmando: {
    rotulo: 'Confirmando o pagamento…',
    titulo: 'Quase lá',
    texto: 'O Mercado Pago já aprovou e estamos só confirmando. Esta página se atualiza sozinha em alguns segundos.',
  },
  pendente: {
    rotulo: 'Pagamento em andamento',
    titulo: 'Estamos esperando o pagamento',
    texto: 'O pedido segue assim que o pagamento cair. Se tiver alguma dúvida, chame no WhatsApp com o código do pedido.',
  },
  recusado: {
    rotulo: 'Pagamento não concluído',
    titulo: 'O pagamento não foi concluído',
    texto: 'Nada foi cobrado. Os potes continuam na sua sacola: você pode tentar de novo ou fazer o pedido pelo WhatsApp.',
  },
  cancelado: {
    rotulo: 'Pedido cancelado',
    titulo: 'Este pedido foi cancelado',
    texto: 'Se não foi você quem pediu o cancelamento, ou se tiver qualquer dúvida, chame a Rosangela no WhatsApp com o código do pedido.',
  },
};

/** O que muda em relação ao texto geral, conforme a forma de entrega. */
const POR_ENTREGA: Partial<Record<TipoDeEntrega, Partial<Record<Situacao, Partial<Texto>>>>> = {
  envio: {
    aprovado: {
      texto: 'A Rosangela já vai separar os seus potes. Quando o pedido sair, o código de rastreio aparece aqui e vai para o seu e-mail.',
    },
  },
  local: {
    preparando: {
      texto: 'A Rosangela está separando o seu pedido. Para combinar o dia da entrega, é só chamar no WhatsApp com o código do pedido.',
    },
  },
  retirada: {
    aprovado: {
      texto: 'A Rosangela já vai separar os seus potes e te chama no WhatsApp para combinar o local e o horário da retirada.',
    },
    preparando: {
      texto: 'A Rosangela está separando o seu pedido. Ela te chama no WhatsApp para combinar o local e o horário da retirada.',
    },
    entregue: {
      rotulo: 'Pedido retirado',
      texto: 'Seu pedido foi retirado. Se quiser, conte para a gente o que achou, no botão "Avaliar" no fim da página.',
    },
  },
};

export const textosDoPedido = (situacao: Situacao, entrega?: TipoDeEntrega): Texto => ({
  ...TEXTOS[situacao],
  ...(entrega ? POR_ENTREGA[entrega]?.[situacao] : undefined),
});
