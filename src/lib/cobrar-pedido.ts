// Cobra um pedido já gravado. Chamado por src/app/api/pagamento/route.ts.

import { CUPOM_JA_USADO, cupomJaUsado, lerCupom } from '@/lib/cupom';
import { dentroDoLimite } from '@/lib/limite-de-tentativas';
import { parcelasPermitidas, pagamentoLigado } from '@/lib/mercado-pago';
import { comoPagamento } from '@/lib/ordens';
import { criarOrdemNoSite, lerEscolha, motivoDaRecusa, type PedidoParaPagar } from '@/lib/pagamento-no-site';
import { CODIGO_DE_PEDIDO, processarPagamento } from '@/lib/pagamentos';
import { atualizar, bancoLigado, ler } from '@/lib/supabase';

export type ResultadoDoPagamento =
  /** Aprovado ou esperando (Pix, análise): a página do pedido mostra o resto. */
  | { ok: true; situacao: 'approved' | 'pending' }
  | { ok: false; mensagem: string };

const FALHA = 'Não deu para processar o pagamento agora. Nada foi cobrado. Tente de novo ou fale com a Rosangela.';
const MUITAS = 'Muitas tentativas de pagamento. Espere alguns minutos ou fale com a Rosangela no WhatsApp.';

const REFAZER = 'Nada foi cobrado. Volte e feche o pedido de novo, sem o cupom.';

/**
 * Cobra um pedido já gravado. Os limites freiam quem tenta usar o site para
 * testar cartões roubados: poucas tentativas por pedido e por aparelho.
 */
export async function pagarPedido(
  ip: string,
  codigo: unknown,
  escolhaDoFormulario: unknown,
  aparelho?: unknown,
): Promise<ResultadoDoPagamento> {
  if (typeof codigo !== 'string' || !CODIGO_DE_PEDIDO.test(codigo)) return { ok: false, mensagem: FALHA };
  if (!pagamentoLigado() || !bancoLigado()) return { ok: false, mensagem: FALHA };

  if (
    !dentroDoLimite(`pagar-ip:${ip}`, 10, 15 * 60 * 1000) ||
    !dentroDoLimite(`pagar-pedido:${codigo}`, 6, 60 * 60 * 1000)
  ) {
    return { ok: false, mensagem: MUITAS };
  }

  let pedido: (PedidoParaPagar & { situacao: string }) | undefined;
  try {
    [pedido] = await ler<(PedidoParaPagar & { situacao: string })[]>(
      'pedidos',
      `select=codigo,situacao,total_centavos,cupom,desconto_centavos,cliente_nome,cliente_email,cliente_cpf,itens_pedido(slug,peso_g,nome_produto,preco_unitario_centavos,quantidade)&codigo=eq.${codigo}&limit=1`,
    );
  } catch {
    return { ok: false, mensagem: FALHA };
  }
  if (!pedido) return { ok: false, mensagem: FALHA };
  // Já pago: a página do pedido mostra a situação.
  if (pedido.situacao !== 'aguardando_pagamento') return { ok: true, situacao: 'approved' };

  const escolha = lerEscolha(escolhaDoFormulario, parcelasPermitidas(pedido.total_centavos));
  if (!escolha) return { ok: false, mensagem: 'Confira a forma de pagamento e tente de novo.' };

  // O pedido pode ter sido gravado antes de o cupom vencer, ou junto de outro
  // que já foi pago com o mesmo cupom: confere de novo antes de cobrar.
  if (pedido.cupom) {
    const cupom = lerCupom(pedido.cupom);
    if (!cupom) return { ok: false, mensagem: `O cupom ${pedido.cupom} já venceu. ${REFAZER}` };
    try {
      if (await cupomJaUsado(cupom, pedido.cliente_cpf)) return { ok: false, mensagem: `${CUPOM_JA_USADO} ${REFAZER}` };
    } catch {
      return { ok: false, mensagem: FALHA };
    }
  }

  let ordem;
  try {
    ordem = await criarOrdemNoSite(pedido, escolha, {
      token: process.env.MP_ACCESS_TOKEN!,
      aparelho: typeof aparelho === 'string' ? aparelho : undefined,
    });
  } catch {
    return { ok: false, mensagem: FALHA };
  }

  const pagamento = comoPagamento(ordem);
  if (pagamento.status === 'rejected' || pagamento.status === 'cancelled') {
    return { ok: false, mensagem: motivoDaRecusa(ordem.transactions?.payments?.[0]?.status_detail) };
  }

  if (pagamento.status === 'approved') {
    // Registra já, sem depender do aviso. Se falhar, o aviso do Mercado Pago tenta de novo.
    await processarPagamento(pagamento).catch(() =>
      console.error(`Pagamento do pedido ${codigo} aprovado, mas o registro ou o e-mail falhou.`),
    );
    return { ok: true, situacao: 'approved' };
  }

  await atualizar('pedidos', `codigo=eq.${codigo}`, { mp_preferencia_id: `ordem:${ordem.id}` }).catch(() => {});
  return { ok: true, situacao: 'pending' };
}
