// O que acontece quando o Mercado Pago diz o estado de um pagamento. Vale para
// o aviso (webhook) e para a resposta na hora do pagamento dentro do site. Os
// dois podem chegar: o banco ignora o repetido e cada e-mail sai uma vez só.

import { alertarVendedora, avisarPagamento } from '@/lib/avisos';
import { funcao } from '@/lib/supabase';

/** Resultados do banco que pedem atenção da Rosangela, com o que dizer a ela. */
const PEDE_ATENCAO: Record<string, string> = {
  pago_em_dobro: 'chegou um segundo pagamento aprovado (a cliente pode ter pago duas vezes).',
  pago_cancelado: 'chegou um pagamento aprovado de um pedido cancelado.',
  valor_diferente: 'o valor pago é diferente do valor do pedido.',
};

export type PagamentoDoMp = {
  /** Número do pagamento, ou o código do pedido do Mercado Pago (pagamento dentro do site). */
  id: number | string;
  status: string;
  external_reference: string | null;
  transaction_amount: number;
};

export const CODIGO_DE_PEDIDO = /^[A-Z2-9]{8}$/;

/**
 * Registra no banco, avisa a Rosangela se algo estiver estranho e manda os
 * e-mails do pagamento aprovado. Só use com dados que vieram da API do Mercado
 * Pago, nunca do navegador. Falha (banco ou e-mail) vira exceção.
 */
export async function processarPagamento(pagamento: PagamentoDoMp): Promise<string> {
  const codigo = pagamento.external_reference ?? '';
  const resultado = await funcao<string>('registrar_pagamento', {
    p_codigo: codigo,
    p_mp_pagamento_id: String(pagamento.id),
    p_status: pagamento.status,
    p_valor_centavos: Math.round(pagamento.transaction_amount * 100),
  });
  // Só o código do pedido e o resultado vão para o registro: nada de dados da cliente.
  console.info(`Pagamento: pedido ${codigo}, ${pagamento.status} → ${resultado}.`);

  if (PEDE_ATENCAO[resultado]) {
    // Um alerta que não sai não pode travar o registro: o aviso também fica no pedido.
    await alertarVendedora(codigo, PEDE_ATENCAO[resultado]).catch(() =>
      console.error(`Pagamento: o alerta do pedido ${codigo} não saiu por e-mail.`),
    );
  }
  // Também nos avisos repetidos: se um e-mail falhou antes, esta é a nova tentativa.
  if (pagamento.status === 'approved') await avisarPagamento(codigo);
  return resultado;
}
