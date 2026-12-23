// Aviso de pagamento do Mercado Pago (webhook). specs/loja.md, seção 5.
//
// Só este aviso confirma um pagamento. Ordem:
// 1. confere a assinatura (x-signature) com a chave secreta do webhook;
// 2. consulta o pagamento na API do Mercado Pago (o corpo do aviso não é verdade).
//    Chegam dois tipos: "order" (pagamento dentro do site) e "payment" (página
//    do Mercado Pago). Um pagamento que pertence a um pedido do Mercado Pago é
//    tratado pelo pedido, para o mesmo dinheiro não ser registrado duas vezes;
// 3. o banco registra o aviso, ignora repetidos, confere o valor e, se aprovado,
//    marca o pedido como pago e dá baixa no estoque, numa transação só.
// 4. com o pagamento aprovado, os e-mails saem (uma vez só cada um).
// Responder com erro (5xx) faz o Mercado Pago tentar de novo mais tarde.

import { assinaturaValida } from '@/lib/assinatura-mercado-pago';
import { buscarOrdens, comoPagamento, consultarOrdem } from '@/lib/ordens';
import { CODIGO_DE_PEDIDO, processarPagamento, type PagamentoDoMp } from '@/lib/pagamentos';
import { bancoLigado } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type PagamentoConsultado = PagamentoDoMp & { order?: { id?: string | number } };

async function consultarPagamento(id: string, token: string): Promise<PagamentoConsultado> {
  const resposta = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  return (await resposta.json()) as PagamentoConsultado;
}

/** O que o aviso quer registrar. Lista vazia: não é de um pedido do site. */
async function pagamentosDoAviso(tipo: 'payment' | 'order', id: string, token: string): Promise<PagamentoDoMp[]> {
  if (tipo === 'order') {
    const pagamento = comoPagamento(await consultarOrdem(id, token));
    return CODIGO_DE_PEDIDO.test(pagamento.external_reference ?? '') ? [pagamento] : [];
  }
  const pagamento = await consultarPagamento(id, token);
  const codigo = pagamento.external_reference ?? '';
  // Pagamento que não é de um pedido do site (ex.: uma venda pela maquininha).
  if (!CODIGO_DE_PEDIDO.test(codigo)) return [];
  // O da página do Mercado Pago traz o número da compra em "order".
  if (pagamento.order?.id) return [pagamento];
  const ordens = await buscarOrdens(codigo, token);
  // Pedidos ainda sem pagamento não têm o que registrar.
  return ordens.length > 0 ? ordens.map(comoPagamento).filter((p) => p.status !== 'pending') : [pagamento];
}

export async function POST(requisicao: Request) {
  const segredo = process.env.MP_WEBHOOK_SECRET;
  const token = process.env.MP_ACCESS_TOKEN;
  if (!segredo || !token || !bancoLigado()) {
    console.error('Webhook do Mercado Pago chegou, mas o site não está configurado (chave, token ou banco).');
    return new Response('Não configurado', { status: 503 });
  }

  const endereco = new URL(requisicao.url);
  let corpo: { type?: string; data?: { id?: string | number } } = {};
  try {
    // Um corpo "null" também é JSON válido.
    corpo = (await requisicao.json()) ?? {};
  } catch {
    // Alguns avisos chegam sem corpo; o id também vem no endereço.
  }
  const tipo = endereco.searchParams.get('type') ?? corpo.type;
  const idDoDado = endereco.searchParams.get('data.id') ?? String(corpo.data?.id ?? '');
  if (!idDoDado || !/^[\w-]{1,64}$/.test(idDoDado)) return new Response('Sem id', { status: 400 });

  if (!assinaturaValida(requisicao.headers.get('x-signature'), requisicao.headers.get('x-request-id'), idDoDado, segredo)) {
    console.warn('Webhook do Mercado Pago com assinatura inválida: ignorado.');
    return new Response('Assinatura inválida', { status: 401 });
  }

  // Só avisos de pagamento e de pedido interessam. Os outros são aceitos e ignorados.
  if (tipo !== 'payment' && tipo !== 'order') return new Response('Ignorado', { status: 200 });

  let pagamentos: PagamentoDoMp[];
  try {
    pagamentos = await pagamentosDoAviso(tipo, idDoDado, token);
  } catch (erro) {
    console.error(`Webhook: não deu para consultar ${tipo} ${idDoDado} (${(erro as Error).message}).`);
    return new Response('Tente de novo', { status: 502 });
  }
  if (pagamentos.length === 0) return new Response('Nada a registrar', { status: 200 });

  try {
    for (const pagamento of pagamentos) await processarPagamento(pagamento);
    return new Response('OK', { status: 200 });
  } catch {
    return new Response('Tente de novo', { status: 500 });
  }
}
