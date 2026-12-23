// Cobra um pedido já gravado (src/lib/cobrar-pedido.ts). Endereço fixo: ver
// src/lib/envio-do-site.ts.

import { pagarPedido } from '@/lib/cobrar-pedido';
import { lerEnvio } from '@/lib/envio-do-site';
import { ipDosCabecalhos } from '@/lib/limite-de-tentativas';

export async function POST(pedido: Request) {
  const envio = await lerEnvio(pedido);
  if ('recusa' in envio) return envio.recusa;
  const { codigo, escolha, aparelho } = envio.corpo;
  return Response.json(await pagarPedido(ipDosCabecalhos(pedido.headers), codigo, escolha, aparelho));
}
