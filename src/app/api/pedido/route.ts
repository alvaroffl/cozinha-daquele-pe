// Confere e grava o pedido (src/lib/receber-pedido.ts). Endereço fixo: ver
// src/lib/envio-do-site.ts.

import { lerEnvio } from '@/lib/envio-do-site';
import { ipDosCabecalhos } from '@/lib/limite-de-tentativas';
import { conferirPedido } from '@/lib/receber-pedido';

export async function POST(pedido: Request) {
  const envio = await lerEnvio(pedido);
  if ('recusa' in envio) return envio.recusa;
  const { dados, itens, entrega, aceite, cupom } = envio.corpo;
  return Response.json(await conferirPedido(ipDosCabecalhos(pedido.headers), dados, itens, entrega, aceite, cupom));
}
