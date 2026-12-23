// Entrega a foto de uma avaliação. O balde é privado: só sai a foto de uma
// avaliação visível, então esconder a avaliação esconde a foto.

import { BALDE_DAS_FOTOS, nomeDeFotoValido } from '@/lib/foto-da-avaliacao';
import { baixarArquivo, ler } from '@/lib/supabase';

const naoAchou = () => new Response('Foto não encontrada.', { status: 404 });

export async function GET(_pedido: Request, { params }: { params: Promise<{ nome: string }> }) {
  const { nome } = await params;
  if (!nomeDeFotoValido(nome)) return naoAchou();
  try {
    const linhas = await ler<{ id: string }[]>('avaliacoes', `select=id&foto=eq.${nome}&visivel=is.true&limit=1`);
    if (linhas.length === 0) return naoAchou();
    const arquivo = await baixarArquivo(BALDE_DAS_FOTOS, nome);
    return new Response(arquivo.body, {
      // Pouco tempo de cache: uma foto escondida sai do ar logo.
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300' },
    });
  } catch {
    return naoAchou();
  }
}
