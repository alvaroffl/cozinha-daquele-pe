import { FormularioAvaliacao } from '@/components/secoes/FormularioAvaliacao';
import { ListaDeAvaliacoes } from '@/components/secoes/ListaDeAvaliacoes';
import { Estrelas } from '@/components/secoes/Estrelas';
import { resumir, TAG_DAS_AVALIACOES, type LinhaDaAvaliacao, type ResumoDasAvaliacoes } from '@/lib/avaliacoes';
import { bancoLigado, ler } from '@/lib/supabase';
import s from './Avaliacoes.module.css';

/** Até 1000 avaliações visíveis (o máximo por leitura do banco), das mais novas para as mais antigas. Sem banco, nenhuma. */
async function lerAvaliacoes(): Promise<ResumoDasAvaliacoes | null> {
  if (!bancoLigado()) return null;
  const buscar = (colunas: string) =>
    ler<LinhaDaAvaliacao[]>(
      'avaliacoes',
      `select=${colunas}&visivel=is.true&order=criada_em.desc&limit=1000`,
      60,
      [TAG_DAS_AVALIACOES],
    );
  const colunas = 'id,nome,estrelas,frases,comentario,criada_em';
  try {
    // Sem a coluna da foto (supabase/009_fotos_avaliacoes.sql), mostra as avaliações sem ela.
    return resumir(await buscar(`${colunas},foto`).catch(() => buscar(colunas)));
  } catch {
    // Tabela ainda não criada (supabase/005_avaliacoes.sql) ou banco fora do ar.
    return null;
  }
}

const umaCasa = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * Avaliações no rodapé: a média, os balões das mais novas e o botão para
 * avaliar. Sem nenhuma avaliação, fica o convite e o lugar onde elas vão
 * aparecer. Se o banco não estiver pronto, a seção não aparece.
 */
export async function Avaliacoes() {
  const resumo = await lerAvaliacoes();
  if (!resumo) return null;

  return (
    <section className={`conteudo ${s.avaliacoes}`} aria-labelledby="titulo-avaliacoes">
      <div className={s.topo}>
        <div className={s.cabeca}>
          <h2 id="titulo-avaliacoes" className={s.titulo}>
            {resumo.total ? 'O que dizem da Cozinha' : 'Já provou? Conte para a gente'}
          </h2>
          {resumo.total ? (
            <p className={s.media}>
              <strong>{umaCasa.format(resumo.media)}</strong>
              <Estrelas valor={resumo.media} />
              <span>
                {resumo.total} {resumo.total === 1 ? 'avaliação' : 'avaliações'}
              </span>
            </p>
          ) : null}
        </div>
        <FormularioAvaliacao />
      </div>

      {resumo.total ? (
        <ListaDeAvaliacoes avaliacoes={resumo.lista} />
      ) : (
        <p className={`${s.balao} ${s.vazio}`}>
          Ainda não há avaliações. A primeira, com foto e tudo, aparece aqui.
        </p>
      )}
    </section>
  );
}
