'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import type { AvaliacaoPublica } from '@/lib/avaliacoes';
import { enderecoDaFoto } from '@/lib/foto-da-avaliacao';
import { Estrelas } from './Estrelas';
import s from './Avaliacoes.module.css';

const PRIMEIRAS = 3;
const A_CADA_CLIQUE = 3;

const mesEAno = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });

/** Os balões: as três mais novas e, a cada clique em "Ver mais", mais três. */
export function ListaDeAvaliacoes({ avaliacoes }: { avaliacoes: AvaliacaoPublica[] }) {
  const [mostrar, setMostrar] = useState(PRIMEIRAS);
  const visiveis = avaliacoes.slice(0, mostrar);
  const faltam = avaliacoes.length - visiveis.length;
  const janela = useRef<HTMLDialogElement>(null);
  const [ampliada, setAmpliada] = useState<AvaliacaoPublica | null>(null);

  const ampliar = (avaliacao: AvaliacaoPublica) => {
    setAmpliada(avaliacao);
    janela.current?.showModal();
  };

  return (
    <>
      <ul className={s.lista}>
        {visiveis.map((a) => (
          <li key={a.id} className={s.balao}>
            <div className={s.linhaDoBalao}>
              <strong className={s.nome}>{a.nome}</strong>
              <Estrelas valor={a.estrelas} tamanho={16} />
            </div>
            {a.frases.length ? (
              <ul className={s.frasesDoBalao} aria-label="Destaques">
                {a.frases.map((frase) => (
                  <li key={frase}>{frase}</li>
                ))}
              </ul>
            ) : null}
            {a.comentario ? <p className={s.comentario}>{a.comentario}</p> : null}
            {a.foto ? (
              <button type="button" className={s.foto} onClick={() => ampliar(a)}>
                <Image src={enderecoDaFoto(a.foto)} alt={`Foto enviada por ${a.nome}`} width={96} height={96} />
                <span className="somente-leitor">Ampliar</span>
              </button>
            ) : null}
            <time className={s.data} dateTime={a.data}>
              {mesEAno.format(new Date(a.data))}
            </time>
          </li>
        ))}
      </ul>
      {faltam > 0 ? (
        <button type="button" className={s.verMais} onClick={() => setMostrar((n) => n + A_CADA_CLIQUE)}>
          <span aria-hidden="true">••• </span>
          Ver mais avaliações ({faltam})
        </button>
      ) : null}

      {/* A foto grande. Um toque em qualquer lugar fecha; Esc também. */}
      <dialog ref={janela} className={s.ampliada} aria-label="Foto da avaliação" onClick={() => janela.current?.close()}>
        {ampliada?.foto ? (
          <Image src={enderecoDaFoto(ampliada.foto)} alt={`Foto enviada por ${ampliada.nome}`} width={1280} height={1280} />
        ) : null}
        <button type="button" className={s.fechar} aria-label="Fechar">
          <span aria-hidden="true">×</span>
        </button>
      </dialog>
    </>
  );
}
