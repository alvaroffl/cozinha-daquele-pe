// Confere um cupom de desconto (src/lib/cupom.ts). Endereço fixo: ver
// src/lib/envio-do-site.ts.

import { conferirCupom } from '@/lib/cupom';
import { lerEnvio } from '@/lib/envio-do-site';
import { ipDosCabecalhos } from '@/lib/limite-de-tentativas';

export async function POST(pedido: Request) {
  const envio = await lerEnvio(pedido);
  if ('recusa' in envio) return envio.recusa;
  return Response.json(conferirCupom(ipDosCabecalhos(pedido.headers), envio.corpo.cupom));
}
