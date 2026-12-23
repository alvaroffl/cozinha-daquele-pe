// Recebe as avaliações (src/lib/receber-avaliacao.ts). Endereço fixo: ver
// src/lib/envio-do-site.ts.

import { doProprioSite } from '@/lib/envio-do-site';
import { ipDosCabecalhos } from '@/lib/limite-de-tentativas';
import { receberAvaliacao } from '@/lib/receber-avaliacao';

/** A foto (700 KB) e os campos, com folga. */
const TAMANHO_MAXIMO_DO_ENVIO = 1024 * 1024;

export async function POST(pedido: Request) {
  if (!doProprioSite(pedido.headers)) return new Response(null, { status: 403 });
  if (Number(pedido.headers.get('content-length')) > TAMANHO_MAXIMO_DO_ENVIO) {
    return new Response(null, { status: 413 });
  }

  let envio: FormData;
  let dados: unknown;
  try {
    envio = await pedido.formData();
    dados = JSON.parse(String(envio.get('dados')));
  } catch {
    return new Response(null, { status: 400 });
  }

  // A avaliação só aparece depois que a Rosangela publica (src/app/avaliacao/[id]).
  return Response.json(await receberAvaliacao(dados, envio.get('foto'), ipDosCabecalhos(pedido.headers)));
}
