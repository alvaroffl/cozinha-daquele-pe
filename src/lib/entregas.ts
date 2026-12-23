// As duas mudanças de situação que a Rosangela faz pela página dela, e a que o
// rastreio faz sozinho. Cada uma só vale a partir das situações certas.

import { avisarEntrega, avisarEnvio } from '@/lib/avisos';
import { atualizar } from '@/lib/supabase';

/** Código de rastreio sem espaços e em maiúsculas; null se não parecer um código. */
export function lerRastreio(valor: unknown): string | null {
  const codigo = typeof valor === 'string' ? valor.replace(/\s+/g, '').toUpperCase() : '';
  return /^(?=.*\d)[A-Z0-9-]{8,40}$/.test(codigo) ? codigo : null;
}

/** Um e-mail que falha não desfaz a mudança: a conferência periódica tenta de novo. */
const semTravar = (envio: Promise<void>) => envio.catch(() => {});

/**
 * Grava o código e marca como enviado. Corrigir um código já gravado manda o
 * e-mail de novo, com o certo.
 */
export async function marcarDespachado(codigo: string, rastreio: string): Promise<void> {
  const filtro = `codigo=eq.${codigo}&entrega_tipo=eq.envio&situacao=in.(pago,em_preparo,enviado)`;
  // Código novo: zera os avisos e a contagem do anterior.
  await atualizar('pedidos', `${filtro}&or=(rastreio.is.null,rastreio.neq.${rastreio})`, {
    email_cliente_envio_em: null,
    email_vendedora_chegou_em: null,
    rastreio_consultado_em: null,
    enviado_em: new Date().toISOString(),
  });
  await atualizar('pedidos', filtro, { situacao: 'enviado', rastreio });
  await semTravar(avisarEnvio(codigo));
}

export async function marcarEntregue(codigo: string): Promise<void> {
  await atualizar('pedidos', `codigo=eq.${codigo}&situacao=in.(pago,em_preparo,enviado)`, {
    situacao: 'entregue',
    entregue_em: new Date().toISOString(),
  });
  await semTravar(avisarEntrega(codigo));
}
