'use client';

import { useEffect, useRef, useState } from 'react';
import { Frutinha } from '@/components/cena/Frutinha';
import { ingredientesDoPote } from '@/dados/ingredientes-do-pote';
import { saborDaCena } from '@/lib/sabor-da-cena';
import s from './IngredientesDaAbertura.module.css';

const QUANTOS = 8;
/** Camadas atrás de cada desenho, que dão a espessura do 3D. */
const ESPESSURA = 4;
/** Quanto tempo os ingredientes do sabor anterior levam para sair. */
const SAIDA_MS = 750;

type Camada = { slug: string; saindo: boolean };

/**
 * Os ingredientes do sabor espalhados pela abertura inteira, em três planos
 * (atrás, meio e frente), desenhados em 3D: cada um tem espessura e se inclina
 * no espaço.
 *
 * Na troca de sabor, os novos caem do alto, girando, os grandes da frente
 * primeiro, e quicam ao pousar no lugar deles, como frutas caindo do pé; os
 * antigos se soltam e caem para fora da tela.
 * Depois disso, só se mexem quando a pessoa mexe (specs/design.md, seções 13
 * e 20): acompanham o mouse, cada plano num ritmo (os da frente mais), e se
 * inclinam para ele; com a rolagem, descem junto com a cena, balançando e
 * girando. Com a página parada, ficam parados. Com "menos movimento", o mouse
 * e a queda ficam de fora (cada ingrediente só surge do desfoque); a rolagem
 * continua, como a cena do pote, porque é a própria pessoa que comanda.
 */
export function IngredientesDaAbertura() {
  const caixa = useRef<HTMLDivElement>(null);
  const [camadas, setCamadas] = useState<Camada[]>(() => [{ slug: saborDaCena.lerNoServidor().slug, saindo: false }]);

  // A troca de sabor vem da loja: o atual entra, o anterior fica um instante saindo.
  useEffect(() => {
    let relogio = 0;
    const sincronizar = () => {
      const slug = saborDaCena.ler().slug;
      setCamadas((atuais) => {
        const atual = atuais.find((c) => !c.saindo);
        if (atual?.slug === slug) return atuais;
        return [...(atual ? [{ slug: atual.slug, saindo: true }] : []), { slug, saindo: false }];
      });
      clearTimeout(relogio);
      relogio = window.setTimeout(() => setCamadas((atuais) => atuais.filter((c) => !c.saindo)), SAIDA_MS);
    };
    sincronizar();
    const desligar = saborDaCena.assinar(sincronizar);
    return () => {
      desligar();
      clearTimeout(relogio);
    };
  }, []);

  // O mouse vira --mx e --my (de -1 a 1, a partir do centro da tela).
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const comMouse = matchMedia('(hover: hover) and (pointer: fine)');
    const calmo = matchMedia('(prefers-reduced-motion: reduce)');
    let quadro = 0;
    let x = 0;
    let y = 0;

    const aplicar = () => {
      quadro = 0;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
    };
    const mover = (evento: PointerEvent) => {
      if (!comMouse.matches || calmo.matches) return;
      x = (evento.clientX / innerWidth) * 2 - 1;
      y = (evento.clientY / innerHeight) * 2 - 1;
      if (!quadro) quadro = requestAnimationFrame(aplicar);
    };

    addEventListener('pointermove', mover, { passive: true });
    return () => {
      removeEventListener('pointermove', mover);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div ref={caixa} className={s.campo} aria-hidden="true">
      {camadas.map(({ slug, saindo }) => {
        const tipos = ingredientesDoPote(slug);
        return (
          <div key={slug} className={saindo ? `${s.sabor} ${s.saindo}` : s.sabor}>
            {Array.from({ length: QUANTOS }, (_, i) => {
              const tipo = tipos[i % tipos.length];
              return (
                <span key={i} className={`${s.lugar} ${s[`l${i + 1}`]}`}>
                  <span className={s.queda}>
                    <span className={s.corpo}>
                      {Array.from({ length: ESPESSURA }, (_, camada) => (
                        <span key={camada} className={s.espessura} style={{ translate: `0 0 ${-(camada + 1) * 2.5}px` }}>
                          <Frutinha tipo={tipo} className={s.desenho} />
                        </span>
                      ))}
                      <span className={s.face}>
                        <Frutinha tipo={tipo} className={s.desenho} />
                      </span>
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
