'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useDepoisDeAbrir } from '@/lib/depois-de-abrir';
import { progressoDaCena } from '@/lib/progresso-cena';
import { saborDaCena } from '@/lib/sabor-da-cena';
import { EsqueletoDoPote } from './EsqueletoDoPote';
import s from './PoteDaCena.module.css';

// O 3D vem num arquivo à parte, que só roda no navegador.
const carregarPote3D = () => import('./pote3d/Pote3D');
const Pote3D = dynamic(carregarPote3D, { ssr: false });

// NEXT_PUBLIC_POTE_3D=0 no .env.local troca o 3D pela foto do produto.
const LIGADO = process.env.NEXT_PUBLIC_POTE_3D !== '0';

type Suporte = { webgl: boolean; leve: boolean };

let suporte: Suporte | null = null;

/** Confere uma vez só se o navegador desenha em WebGL e se o aparelho pede a versão leve. */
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
/** A pessoa começou a rolar a abertura. */
const cenaComecou = () => progressoDaCena.ler() > 0.01;
const aindaParada = () => false;
/** No servidor ainda não se sabe: o espaço do pote sai vazio. */
const noServidor = () => null;

/** Se o 3D quebrar durante o desenho, avisa para a foto entrar no lugar. */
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

export type FotoDoPote = { arquivo: string; largura: number; altura: number };

/**
 * O pote da abertura, sempre em 3D. Enquanto o 3D carrega, a silhueta do pote
 * (skeleton) ocupa o espaço dele, e o pote aparece já pronto, com o rótulo. A
 * foto do produto só entra se o 3D não puder rodar: sem WebGL, com falha ou sem
 * JavaScript (decisões de Lisboa em 2026-12-01 e 2026-12-04).
 */
export function PoteDaCena({ fotos }: { fotos: Record<string, FotoDoPote | null> }) {
  const aparelho = useSyncExternalStore(semAssinatura, lerSuporte, noServidor);
  const sabor = useSyncExternalStore(saborDaCena.assinar, saborDaCena.ler, saborDaCena.lerNoServidor);
  const [desenhou, setDesenhou] = useState(false);
  const [rotulado, setRotulado] = useState(false);
  const [falhou, setFalhou] = useState(false);

  // O 3D é o arquivo mais pesado do site: espera o texto e as imagens chegarem.
  const aberta = useDepoisDeAbrir();
  const usar3d = LIGADO && !falhou && aparelho?.webgl === true && aberta;
  const usarFoto = !LIGADO || falhou || aparelho?.webgl === false;
  const rolando = useSyncExternalStore(progressoDaCena.assinar, cenaComecou, aindaParada);
  // Só aparece com o primeiro quadro desenhado e o rótulo completo.
  const pronto = desenhou && rotulado;
  const foto = fotos[sabor.slug];

  const imagem = foto ? (
    <Image
      className={s.foto}
      src={foto.arquivo}
      alt=""
      width={foto.largura}
      height={foto.altura}
      sizes="(min-width: 600px) 400px, 70vw"
    />
  ) : null;

  return (
    <div className={s.pilha} data-pote={usarFoto ? 'foto' : usar3d && pronto ? '3d' : 'carregando'}>
      {usarFoto ? null : <EsqueletoDoPote visivel={!(usar3d && pronto)} />}
      {usarFoto ? imagem : <noscript>{imagem}</noscript>}

      {usar3d ? (
        <LimiteDeErro aoFalhar={() => setFalhou(true)}>
          <div className={[s.tela, pronto && s.pronta, rolando && s.aberta].filter(Boolean).join(' ')}>
            <Pote3D
              leve={aparelho.leve}
              aparencia={{ rotulo: sabor.rotulo, pote: sabor.cores.pote, poteDentro: sabor.cores.poteDentro }}
              lado={saborDaCena.direcao()}
              aoPronto={() => setDesenhou(true)}
              aoRotular={() => setRotulado(true)}
              aoFalhar={() => setFalhou(true)}
            />
          </div>
        </LimiteDeErro>
      ) : null}
    </div>
  );
}
