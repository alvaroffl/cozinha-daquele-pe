// A página em que a Rosangela publica uma avaliação, aberta pelo botão do e-mail.
// Abrir a página não muda nada: programas de e-mail costumam visitar os links.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import s from '@/app/entrega/[codigo]/entrega.module.css';
import { nomeParaExibir } from '@/lib/avaliacoes';
import { BALDE_DAS_FOTOS, nomeDeFotoValido } from '@/lib/foto-da-avaliacao';
import { chaveDaAvaliacaoValida } from '@/lib/link-da-avaliacao';
import { baixarArquivo, ler } from '@/lib/supabase';
import { mudarAvaliacao } from './acoes';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Avaliação recebida', robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type Linha = {
  nome: string;
  estrelas: number;
  frases: string[] | null;
  comentario: string | null;
  foto?: string | null;
  visivel: boolean;
};

const ERROS: Record<string, string> = {
  espere: 'Foram muitos toques seguidos. Espere alguns minutos e tente de novo.',
  falhou: 'Não deu para salvar agora. Tente de novo em instantes.',
};

/** A foto vai dentro da página: enquanto não é publicada, ela não tem endereço público. */
async function fotoEmTexto(nome: string | null | undefined): Promise<string | null> {
  if (!nome || !nomeDeFotoValido(nome)) return null;
  const arquivo = await baixarArquivo(BALDE_DAS_FOTOS, nome);
  return `data:image/jpeg;base64,${Buffer.from(await arquivo.arrayBuffer()).toString('base64')}`;
}

export default async function Avaliacao({ params, searchParams }: Props) {
  const { id } = await params;
  const busca = await searchParams;
  const chave = String(busca.chave ?? '');
  if (!chaveDaAvaliacaoValida(id, chave)) notFound();

  const [avaliacao] = await ler<Linha[]>('avaliacoes', `select=*&id=eq.${id}&limit=1`);
  if (!avaliacao) notFound();

  let foto: string | null = null;
  let fotoFalhou = false;
  try {
    foto = await fotoEmTexto(avaliacao.foto);
  } catch {
    fotoFalhou = true;
  }
  const erro = ERROS[String(busca.erro ?? '')];

  return (
    <div className={`conteudo ${s.pagina}`}>
      <h1 className={s.titulo}>Avaliação recebida</h1>

      <div className={s.cartao}>
        <p>
          <strong>{nomeParaExibir(avaliacao.nome)}</strong>
          <br />
          {avaliacao.estrelas} de 5 estrelas
        </p>
        {avaliacao.frases?.length ? <p>{avaliacao.frases.join(' · ')}</p> : null}
        {avaliacao.comentario ? <p>{avaliacao.comentario}</p> : null}
        {foto ? (
          // Imagem embutida na página: não passa pelo next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto} alt="Foto enviada com a avaliação" style={{ maxWidth: '100%', height: 'auto' }} />
        ) : null}
        {fotoFalhou ? <p>Esta avaliação tem uma foto que não abriu agora. Recarregue a página antes de publicar.</p> : null}
      </div>

      {erro ? (
        <p className={s.erro} role="alert">
          {erro}
        </p>
      ) : null}

      <p className={s.aviso} role="status">
        {avaliacao.visivel ? 'Esta avaliação está no site.' : 'Esta avaliação não aparece no site.'}
      </p>

      <form action={mudarAvaliacao} className={s.cartao}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="chave" value={chave} />
        <input type="hidden" name="publicar" value={avaliacao.visivel ? 'nao' : 'sim'} />
        {avaliacao.visivel ? null : <p>Se não quiser publicar, é só fechar esta página.</p>}
        <button type="submit" className={s.botao}>
          {avaliacao.visivel ? 'Tirar do site' : 'Publicar no site'}
        </button>
      </form>
    </div>
  );
}
