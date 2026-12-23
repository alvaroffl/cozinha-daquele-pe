'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { AparenciaDoPote } from '@/components/cena/pote3d/aparencia';
import { useDepoisDeAbrir } from '@/lib/depois-de-abrir';
import { EsqueletoDoPote } from '@/components/cena/EsqueletoDoPote';
import s from './PoteDaVitrine.module.css';

// O 3D vem num arquivo à parte, baixado só no navegador.
const Pote3D = dynamic(() => import('@/components/cena/pote3d/Pote3D'), { ssr: false });

type Suporte = { webgl: boolean; leve: boolean };
let suporte: Suporte | null = null;

function lerSuporte(): Suporte {
  if (!suporte) {
    const tela = document.createElement('canvas');
    const contexto = tela.getContext('webgl2') ?? tela.getContext('webgl');
    contexto?.getExtension('WEBGL_lose_context')?.loseContext();
    suporte = {
      webgl: Boolean(contexto),
      leve: matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4,
    };
  }
  return suporte;
}

const semAssinatura = () => () => {};
/**
 * No servidor ainda não se sabe se há WebGL: sai a silhueta do pote, e a foto
 * só dentro de <noscript>. Antes saía a foto, que quase todo celular baixava à
 * toa, só para trocar pelo 3D logo em seguida.
 */
const noServidor = () => null;

class LimiteDeErro extends Component<{ aoFalhar: () => void; children: ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };
  static getDerivedStateFromError() {
    return { quebrou: true };
  }
  componentDidCatch() {
    this.props.aoFalhar();
  }
  render() {
    return this.state.quebrou ? null : this.props.children;
  }
}

type Props = {
  aparencia: AparenciaDoPote;
  lado: 1 | -1;
  /** Foto do produto, para quando o 3D não roda. */
  foto: { arquivo: string; largura: number; altura: number } | null;
};

/**
 * Pote 3D do catálogo, parado e de tampa fechada. Só carrega quando chega
 * perto da tela; até ficar pronto, mostra a silhueta do pote (skeleton). Sem
 * WebGL (ou se o 3D quebrar), mostra a foto do produto.
 */
export function PoteDaVitrine({ aparencia, lado, foto }: Props) {
  const aparelho = useSyncExternalStore(semAssinatura, lerSuporte, noServidor);
  const caixa = useRef<HTMLDivElement>(null);
  const [perto, setPerto] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setPerto(true);
          observador.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const usar3d = aparelho?.webgl === true && !falhou;
  const usarFoto = aparelho?.webgl === false || falhou;
  const aberta = useDepoisDeAbrir();

  const imagem = foto ? (
    <Image className={s.foto} src={foto.arquivo} alt="" width={foto.largura} height={foto.altura} sizes="320px" />
  ) : null;

  return (
    <div ref={caixa} className={s.caixa} data-pote={usar3d && pronto ? '3d' : 'foto'}>
      {usarFoto ? imagem : <noscript>{imagem}</noscript>}
      {usarFoto ? null : <EsqueletoDoPote visivel={!(usar3d && pronto)} />}
      {usar3d && perto && aberta ? (
        <LimiteDeErro aoFalhar={() => setFalhou(true)}>
          <div className={pronto ? `${s.tela} ${s.pronta}` : s.tela}>
            <Pote3D
              leve={aparelho.leve}
              modo="vitrine"
              aparencia={aparencia}
              lado={lado}
              aoPronto={() => setPronto(true)}
              aoFalhar={() => setFalhou(true)}
            />
          </div>
        </LimiteDeErro>
      ) : null}
    </div>
  );
}
