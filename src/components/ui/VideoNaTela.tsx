'use client';

import { useEffect, useRef, useState } from 'react';
import s from './VideoNaTela.module.css';

type Props = {
  src: string;
  capa: string;
  largura: number;
  altura: number;
  /** O que o vídeo mostra, para leitores de tela. */
  descricao: string;
  className?: string;
};

/**
 * Vídeo curto e sem som que toca uma vez quando aparece na tela, sem repetir
 * (specs/design.md, seção 13: nada em loop). Para quando sai da tela. Com
 * "menos movimento" ligado no sistema, não toca sozinho: fica a capa e o botão.
 */
export function VideoNaTela({ src, capa, largura, altura, descricao, className }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  // A capa só baixa perto da tela: há um vídeo por sabor, e só um aparece.
  const [perto, setPerto] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const vizinhanca = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setPerto(true);
          vizinhanca.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    vizinhanca.observe(el);
    return () => vizinhanca.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let jaTocou = false;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting && !jaTocou && !calmo) {
          jaTocou = true;
          el.play().catch(() => {});
        } else if (!entrada.isIntersecting) {
          el.pause();
        }
      },
      { threshold: 0.5 },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const alternar = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className={[s.caixa, className].filter(Boolean).join(' ')}>
      <video
        ref={video}
        className={s.video}
        src={src}
        poster={perto ? capa : undefined}
        width={largura}
        height={altura}
        muted
        playsInline
        preload="none"
        aria-label={descricao}
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
        onEnded={() => setTocando(false)}
      />
      <button type="button" className={s.botao} onClick={alternar}>
        {tocando ? 'Pausar o vídeo' : 'Assistir ao vídeo'}
      </button>
    </div>
  );
}
