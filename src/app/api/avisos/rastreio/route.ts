// Chamado pelo banco a cada 4 horas (supabase/007_entregas.sql). Não pede senha
// porque não recebe nada: o banco decide o que conferir, cada pedido no máximo
// uma vez a cada 3 horas, e cada e-mail sai uma vez só.

import { conferirEntregas } from '@/lib/conferir-entregas';
import { dentroDoLimite, ipDosCabecalhos } from '@/lib/limite-de-tentativas';
import { bancoLigado } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(requisicao: Request) {
  if (!dentroDoLimite(`rastreio:${ipDosCabecalhos(requisicao.headers)}`, 6, 10 * 60 * 1000)) {
    return new Response('Muitas tentativas', { status: 429 });
  }
  if (!bancoLigado()) return new Response('Não configurado', { status: 503 });
  try {
    await conferirEntregas();
    return new Response('OK', { status: 200 });
  } catch {
    return new Response('Tente de novo', { status: 500 });
  }
}
