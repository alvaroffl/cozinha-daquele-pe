'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { TAG_DAS_AVALIACOES } from '@/lib/avaliacoes';
import { dentroDoLimite, ipDaRequisicao } from '@/lib/limite-de-tentativas';
import { chaveDaAvaliacaoValida } from '@/lib/link-da-avaliacao';
import { atualizar } from '@/lib/supabase';

/** Publica a avaliação ou tira do site. A chave do link é conferida de novo aqui. */
export async function mudarAvaliacao(formulario: FormData) {
  const id = String(formulario.get('id') ?? '');
  const chave = String(formulario.get('chave') ?? '');
  if (!chaveDaAvaliacaoValida(id, chave)) redirect('/');

  let erro = '';
  if (!dentroDoLimite(`avaliacao-link:${await ipDaRequisicao()}`, 60, 10 * 60 * 1000)) erro = '&erro=espere';
  else {
    try {
      await atualizar('avaliacoes', `id=eq.${id}`, { visivel: formulario.get('publicar') === 'sim' });
      // A mudança vale na hora, em todas as páginas.
      revalidateTag(TAG_DAS_AVALIACOES, { expire: 0 });
      revalidatePath('/', 'layout');
    } catch {
      erro = '&erro=falhou';
    }
  }
  redirect(`/avaliacao/${id}?chave=${encodeURIComponent(chave)}${erro}&vez=${Date.now()}`);
}
