// Chamado pelo banco quando a Rosangela marca um pedido como enviado
// (supabase/006_emails.sql). Não pede senha porque não aceita nada além do
// código: quem decide se há e-mail para mandar é o próprio banco (pedido
// enviado, com rastreio, ainda não avisado). Chamar à toa não faz nada.

import { avisarEnvio } from '@/lib/avisos';
import { dentroDoLimite, ipDosCabecalhos } from '@/lib/limite-de-tentativas';
import { bancoLigado } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(requisicao: Request) {
  if (!dentroDoLimite(`envio:${ipDosCabecalhos(requisicao.headers)}`, 30, 10 * 60 * 1000)) {
    return new Response('Muitas tentativas', { status: 429 });
  }
  if (Number(requisicao.headers.get('content-length') ?? 0) > 1000) return new Response('Inválido', { status: 413 });
  if (!bancoLigado()) return new Response('Não configurado', { status: 503 });

  let codigo = '';
  try {
    const corpo = (await requisicao.json()) as { codigo?: unknown } | null;
    if (typeof corpo?.codigo === 'string') codigo = corpo.codigo;
  } catch {
    // Sem corpo válido, cai no 400 abaixo.
  }
  if (!/^[A-Z2-9]{8}$/.test(codigo)) return new Response('Inválido', { status: 400 });

  try {
    await avisarEnvio(codigo);
    // A mesma resposta para qualquer código: não conta se o pedido existe.
    return new Response('OK', { status: 200 });
  } catch {
    return new Response('Tente de novo', { status: 500 });
  }
}
