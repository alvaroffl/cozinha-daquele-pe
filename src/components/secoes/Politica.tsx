import type { ReactNode } from 'react';
import { IconeWhatsApp } from '@/components/marca/icones';
import { VENDEDORA } from '@/lib/vendedora';
import { linkWhatsApp } from '@/lib/whatsapp';
import s from './Politica.module.css';

export type SecaoDaPolitica = { id: string; titulo: string; conteudo: ReactNode };

/** Quem vende e como falar com ela. Usado nas duas políticas. */
export function ContatoDaVendedora({ mensagem }: { mensagem: string }) {
  return (
    <p>
      {VENDEDORA.nome} · CNPJ {VENDEDORA.cnpj} · {VENDEDORA.cidade}
      <br />
      E-mail: <a href={`mailto:${VENDEDORA.email}`}>{VENDEDORA.email}</a>
      <br />
      WhatsApp:{' '}
      <a className={s.whatsapp} href={linkWhatsApp(mensagem)} target="_blank" rel="noopener noreferrer">
        <IconeWhatsApp />
        {VENDEDORA.telefone}
        <span className="somente-leitor"> (abre em nova aba)</span>
      </a>
    </p>
  );
}

type Props = {
  titulo: string;
  atualizada: string;
  introducao: string;
  secoes: SecaoDaPolitica[];
};

/** Página de política (specs/design.md, seção 10): texto corrido, com índice no alto. */
export function Politica({ titulo, atualizada, introducao, secoes }: Props) {
  return (
    <article className={`conteudo ${s.pagina}`}>
      <header className={s.topo}>
        <h1 className={s.titulo}>{titulo}</h1>
        <p className={s.data}>Última atualização: {atualizada}</p>
        <p className="lead">{introducao}</p>
      </header>

      <nav className={s.indice} aria-label="Nesta página">
        <ul>
          {secoes.map((secao) => (
            <li key={secao.id}>
              <a href={`#${secao.id}`}>{secao.titulo}</a>
            </li>
          ))}
        </ul>
      </nav>

      {secoes.map((secao) => (
        <section key={secao.id} id={secao.id} className={s.secao} aria-labelledby={`titulo-${secao.id}`}>
          <h2 id={`titulo-${secao.id}`}>{secao.titulo}</h2>
          {secao.conteudo}
        </section>
      ))}
    </article>
  );
}
