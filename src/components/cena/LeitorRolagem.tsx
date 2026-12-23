'use client';

import { useEffect } from 'react';
import { progressoDaCena } from '@/lib/progresso-cena';

/**
 * Escreve o progresso de rolagem (de 0 a 1) na variável CSS --p de cada
 * elemento com data-progresso. Todo o movimento é feito em CSS a partir dela.
 *
 * - data-progresso="travessia": 0 quando o topo do elemento encosta no topo da
 *   tela, 1 quando o fim dele chega ao fim da tela (a cena do pote).
 * - data-progresso="entrada": 0 quando o elemento aponta na base da tela,
 *   1 quando o topo dele passa de um quarto da tela (as manchas).
 * - data-progresso="passagem": 0 quando o elemento aponta na base da tela,
 *   1 quando ele some pelo alto (as frutinhas, que boiam o caminho todo).
 */
export function LeitorRolagem() {
  useEffect(() => {
    const naTela = new Set<HTMLElement>();
    let quadro = 0;

    const medir = () => {
      quadro = 0;
      const alturaTela = innerHeight;
      for (const el of naTela) {
        const caixa = el.getBoundingClientRect();
        const modo = el.dataset.progresso;
        const p =
          modo === 'travessia'
            ? -caixa.top / Math.max(1, caixa.height - alturaTela)
            : modo === 'passagem'
              ? (alturaTela - caixa.top) / (alturaTela + caixa.height)
              : (alturaTela - caixa.top) / (alturaTela * 0.75);
        const limitado = Math.min(1, Math.max(0, p));
        el.style.setProperty('--p', limitado.toFixed(4));
        // O pote 3D lê o mesmo número, fora do CSS.
        if (modo === 'travessia') progressoDaCena.escrever(limitado);
      }
    };

    const pedirMedida = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          const el = entrada.target as HTMLElement;
          if (entrada.isIntersecting) naTela.add(el);
          else naTela.delete(el);
        }
        pedirMedida();
      },
      { rootMargin: '15% 0px' },
    );

    document.querySelectorAll<HTMLElement>('[data-progresso]').forEach((el) => observador.observe(el));
    addEventListener('scroll', pedirMedida, { passive: true });
    addEventListener('resize', pedirMedida);

    return () => {
      observador.disconnect();
      removeEventListener('scroll', pedirMedida);
      removeEventListener('resize', pedirMedida);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return null;
}
