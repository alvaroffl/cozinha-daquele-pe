'use client';

import { createPortal } from 'react-dom';
import { useSyncExternalStore } from 'react';
import s from './AvisoDoPote.module.css';

// Uma vez fechado (ou passados os 10 segundos), o aviso não volta durante a
// visita (até recarregar).
let dispensado = false;
const ouvintes = new Set<() => void>();

function dispensar() {
  if (dispensado) return;
  dispensado = true;
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
  };
}

const ler = () => !dispensado;
const noServidor = () => false;

/** Seta do carrossel em miniatura, para a pessoa reconhecer na tela. */
function Seta({ lado }: { lado: 'esquerda' | 'direita' }) {
  return (
    <svg className={s.seta} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d={lado === 'esquerda' ? 'M9 1.5 2.5 6 9 10.5 7.5 6Z' : 'M3 1.5 9.5 6 3 10.5 4.5 6Z'} />
    </svg>
  );
}

/**
 * O aviso da abertura, num toast no canto inferior direito da tela; no celular,
 * no alto, logo abaixo do cabeçalho, porque embaixo ele cobriria as setas
 * (decisão de Lisboa em 2026-12-04; substitui o balão de pensamento, que
 * tampava o nome do sabor no celular). Conta que dá para trocar o sabor pelas setas e que o pote
 * é clicável (muita gente, principalmente quem tem mais idade, não imagina).
 * É a única exceção à regra de não usar pop-up (specs/design.md, seção 15):
 * pequeno, sem cobrir a página nem bloquear nada. Entra um instante depois da
 * página, fica 10 segundos (parado enquanto o mouse está em cima) e sai
 * sozinho; o X fecha antes.
 */
export function AvisoDoPote() {
  const visivel = useSyncExternalStore(assinar, ler, noServidor);
  if (!visivel) return null;

  // Fora da abertura, que se move com a rolagem: o toast fica preso à tela.
  return createPortal(
    <div className={s.toast} role="status">
      {/* Passo a passo numerado, pensando em quem tem mais idade (decisão de Lisboa em 2026-12-04). */}
      <ol className={s.passos}>
        <li>
          <span>
            Use as setas{' '}
            <span className={s.setas}>
              <Seta lado="esquerda" />
              <Seta lado="direita" />
            </span>{' '}
            para ver os sabores.
          </span>
        </li>
        <li>
          {/* "Toque" no celular, "Clique" com mouse: o CSS mostra um ou outro. */}
          <span>
            <span className={s.toque}>Toque</span>
            <span className={s.clique}>Clique</span> no pote para ver os detalhes e comprar.
          </span>
        </li>
      </ol>
      <button type="button" className={s.fechar} onClick={dispensar} aria-label="Fechar o aviso">
        <span className={s.bolinha}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </span>
      </button>
      {/* A barra conta os 10 segundos; quando acaba, o aviso sai. */}
      <span className={s.tempo} aria-hidden="true" onAnimationEnd={dispensar} />
    </div>,
    document.body,
  );
}
