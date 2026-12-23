// Conferência da assinatura dos avisos (webhooks) do Mercado Pago.

import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Assinatura do Mercado Pago: cabeçalho "ts=...,v1=..." e um HMAC-SHA256, com a
 * chave secreta, de "id:{data.id};request-id:{x-request-id};ts:{ts};".
 */
export function assinaturaValida(
  cabecalho: string | null,
  idDaRequisicao: string | null,
  idDoDado: string,
  segredo: string,
): boolean {
  if (!cabecalho) return false;
  const partes = Object.fromEntries(
    cabecalho.split(',').map((parte) => {
      const [chave, ...valor] = parte.trim().split('=');
      return [chave, valor.join('=')];
    }),
  );
  if (!partes.ts || !partes.v1) return false;

  const recebido = Buffer.from(partes.v1, 'hex');
  // A documentação pede o id alfanumérico em minúsculas nos avisos de pagamento e
  // não diz o mesmo dos avisos de pedido. As duas formas exigem a chave secreta.
  const formas = /^[a-z0-9]+$/i.test(idDoDado) ? [idDoDado.toLowerCase(), idDoDado] : [idDoDado];
  return formas.some((id) => {
    let manifesto = `id:${id};`;
    if (idDaRequisicao) manifesto += `request-id:${idDaRequisicao};`;
    manifesto += `ts:${partes.ts};`;
    const esperado = createHmac('sha256', segredo).update(manifesto).digest();
    return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
  });
}
