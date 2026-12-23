'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import s from './BolinhasDeSabor.module.css';

export type BolinhaDeSabor = {
  slug: string;
  nome: string;
  /** Miniatura redonda da foto do pote; sem foto, mostra a cor da geleia. */
  miniatura: string | null;
  /** Cor da geleia: o anel da bolinha escolhida. */
  cor: string;
};

type Props = {
  itens: BolinhaDeSabor[];
  atual: string;
  aoEscolher: (slug: string) => void;
  /** As setas: 1 vai para o próximo sabor e -1 volta. Dão a volta nas pontas. */
  aoAndar: (passo: 1 | -1) => void;
  /** Nome do grupo, para leitores de tela (ex.: "Escolha a geleia"). */
  rotulo: string;
  /** Fora da vista (abertura já rolando): some e não recebe clique nem foco. */
  visiveis?: boolean;
  className?: string;
};

// Ponta de seta cheia e "gordinha", a mesma de antes ao lado do pote.
const PONTA = 'M4.5 4.2L20.5 12L4.5 19.8L8.6 12Z';

/**
 * O carrossel de sabores: setas dos lados, uma janela com algumas bolinhas
 * (3 no celular, 5 no computador) e, embaixo, a contagem ("2 de 6"). As setas
 * trocam o sabor, e a janela desliza para manter a bolinha escolhida no meio.
 * Clicar numa bolinha vai direto ao sabor dela. A escolhida fica maior, com
 * um anel na cor da geleia.
 */
export function BolinhasDeSabor({ itens, atual, aoEscolher, aoAndar, rotulo, visiveis = true, className }: Props) {
  const trilho = useRef<HTMLDivElement>(null);
  const total = itens.length;
  const i = Math.max(0, itens.findIndex((item) => item.slug === atual));
  const anterior = itens[(i - 1 + total) % total];
  const proximo = itens[(i + 1) % total];

  // A janela desliza para deixar a bolinha escolhida no meio. Só o trilho anda.
  useEffect(() => {
    const el = trilho.current;
    const bolinha = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !bolinha) return;
    // O trilho é o offsetParent das bolinhas (position: relative).
    el.scrollTo({ left: bolinha.offsetLeft - (el.clientWidth - bolinha.offsetWidth) / 2 });
  }, [atual]);

  return (
    <div
      className={[s.carrossel, className].filter(Boolean).join(' ')}
      role="group"
      aria-label={rotulo}
      data-visiveis={visiveis}
      style={{ '--quantas': total } as CSSProperties}
    >
      <div className={s.linha}>
        {total > 1 ? (
          <button
            type="button"
            className={s.seta}
            onClick={() => aoAndar(-1)}
            aria-label={`Sabor anterior: ${anterior.nome}`}
            tabIndex={visiveis ? 0 : -1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={PONTA} transform="rotate(180 12 12)" />
            </svg>
          </button>
        ) : null}

        <div ref={trilho} className={s.trilho}>
          {itens.map((item) => {
            const escolhida = item.slug === atual;
            return (
              <button
                key={item.slug}
                type="button"
                className={s.bolinha}
                aria-pressed={escolhida}
                aria-label={item.nome}
                title={item.nome}
                tabIndex={visiveis ? 0 : -1}
                onClick={() => aoEscolher(item.slug)}
                style={{ '--cor-anel': item.cor } as CSSProperties}
              >
                {item.miniatura ? (
                  // Miniatura de 160 px já recortada: não passa pelo next/image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.miniatura} alt="" width={160} height={160} loading="lazy" decoding="async" />
                ) : (
                  <span className={s.semFoto} />
                )}
              </button>
            );
          })}
        </div>

        {total > 1 ? (
          <button
            type="button"
            className={s.seta}
            onClick={() => aoAndar(1)}
            aria-label={`Próximo sabor: ${proximo.nome}`}
            tabIndex={visiveis ? 0 : -1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={PONTA} />
            </svg>
          </button>
        ) : null}
      </div>

      {total > 1 ? (
        <p className={s.contagem}>
          <span className="somente-leitor">Sabor </span>
          {i + 1} de {total}
        </p>
      ) : null}
    </div>
  );
}
