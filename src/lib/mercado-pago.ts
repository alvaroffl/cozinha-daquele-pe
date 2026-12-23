// Pagamento pelo Mercado Pago (Checkout Pro), direto pela API REST, sem
// biblioteca. Só roda no servidor: o token nunca vai para o navegador.
// Guia de conexão da conta em specs/guia-mercado-pago.md.

import { randomBytes } from 'node:crypto';

const API = 'https://api.mercadopago.com/checkout/preferences';

/** Liga quando existe o token no .env.local (teste) ou nas variáveis da Hostinger (produção). */
export const pagamentoLigado = () => Boolean(process.env.MP_ACCESS_TOKEN);

/**
 * Com a chave pública, a cliente paga dentro do site (Payment Brick). Sem ela,
 * vai para a tela do Mercado Pago (Checkout Pro).
 */
export const pagamentoNoSite = () => Boolean(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY);

/** Código do pedido: 8 letras e números, sem os que se confundem (0, O, 1, I). */
export function novoCodigoDePedido(): string {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return [...randomBytes(8)].map((b) => letras[b % letras.length]).join('');
}

/**
 * Até quantas vezes a compra pode ser parcelada. Abaixo do valor mínimo, só à
 * vista. Os dois números vêm do ambiente e ainda são a confirmar com a
 * Rosangela; sem eles, só à vista.
 */
export function parcelasPermitidas(totalCentavos: number): number {
  const maximo = Number(process.env.MP_PARCELAS_MAXIMAS ?? 1);
  const minimoReais = Number(process.env.MP_PARCELAMENTO_MINIMO_REAIS ?? 0);
  if (!Number.isFinite(maximo) || maximo <= 1) return 1;
  return totalCentavos >= minimoReais * 100 ? Math.floor(maximo) : 1;
}

type ItemDoPagamento = { id: string; titulo: string; quantidade: number; precoCentavos: number };

type Pedido = {
  codigo: string;
  itens: ItemDoPagamento[];
  comprador: { nome: string; email: string };
};

/** Endereço público do site, sem barra no fim. */
const site = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/**
 * Cria a preferência de pagamento e devolve o endereço do checkout do Mercado
 * Pago, para onde a cliente é levada. Os preços já vêm conferidos pelo servidor.
 */
export async function criarPagamento({ codigo, itens, comprador }: Pedido): Promise<{ url: string; preferenciaId: string }> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new Error('Pagamento não configurado.');

  const totalCentavos = itens.reduce((soma, i) => soma + i.precoCentavos * i.quantidade, 0);
  const volta = `${site()}/pedido/${codigo}`;
  const expira = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const local = /localhost|127\.0\.0\.1/.test(site());
  const [primeiroNome, ...resto] = comprador.nome.trim().split(/\s+/);

  const corpo = {
    items: itens.map((item) => ({
      id: item.id,
      title: item.titulo,
      quantity: item.quantidade,
      unit_price: item.precoCentavos / 100,
      currency_id: 'BRL',
    })),
    payer: { name: primeiroNome, surname: resto.join(' '), email: comprador.email.trim() },
    external_reference: codigo,
    back_urls: { success: volta, pending: volta, failure: volta },
    // O Mercado Pago só aceita voltar sozinho para endereços públicos (https).
    ...(local ? {} : { auto_return: 'approved' }),
    // "ticket" é o boleto, que a loja não aceita.
    payment_methods: { installments: parcelasPermitidas(totalCentavos), excluded_payment_types: [{ id: 'ticket' }] },
    statement_descriptor: 'DAQUELE PE',
    expires: true,
    expiration_date_to: expira.toISOString(),
    // Aviso de pagamento (webhook, specs/loja.md, seção 5). Só com endereço público.
    ...(!local
      ? { notification_url: `${site()}/api/webhooks/mercado-pago` }
      : {}),
  };

  const resposta = await fetch(API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': codigo,
    },
    body: JSON.stringify(corpo),
    cache: 'no-store',
    // Sem limite, uma lentidão do Mercado Pago prenderia a cliente na tela.
    signal: AbortSignal.timeout(10000),
  });

  if (!resposta.ok) {
    // Só o código do erro vai para o registro: nada de dados da cliente.
    console.error(`Mercado Pago recusou a preferência do pedido ${codigo}: HTTP ${resposta.status}`);
    throw new Error('Não foi possível criar o pagamento.');
  }

  const dados = (await resposta.json()) as { id?: string; init_point?: string };
  if (!dados.init_point || !dados.id) throw new Error('Resposta do Mercado Pago sem endereço de pagamento.');
  return { url: dados.init_point, preferenciaId: dados.id };
}
