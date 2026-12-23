'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import type { PerspectiveCamera } from 'three';
import type { AparenciaDoPote } from './aparencia';
import { Cena } from './Cena';

type Props = {
  leve: boolean;
  modo?: 'cena' | 'vitrine';
  aparencia: AparenciaDoPote;
  lado?: 1 | -1;
  aoPronto: () => void;
  /** Chamado quando o rótulo termina de ser desenhado. */
  aoRotular?: () => void;
  aoFalhar: () => void;
};

// A câmera foi acertada para uma tela 30% mais alta que a caixa do pote em
// cima e 12% embaixo. A tela de verdade desce até o fim da abertura, para o
// pingo da frente escorrer direto até a história: o que passa disso é só
// mais chão para baixo, sem mudar o tamanho do pote.
const ALTURA_ACERTADA = 1.42;

/** Mantém o pote no mesmo tamanho e lugar, por mais que a tela desça. */
function Enquadramento() {
  const lerEstado = useThree((estado) => estado.get);
  const tamanho = useThree((estado) => estado.size);
  const tela = useThree((estado) => estado.gl.domElement);
  const invalidate = useThree((estado) => estado.invalidate);
  const gl = useThree((estado) => estado.gl);
  const cena = useThree((estado) => estado.scene);

  useLayoutEffect(() => {
    const caixa = tela.closest('[data-pote]');
    if (!caixa || !tamanho.height) return;
    const camera = lerEstado().camera as PerspectiveCamera;
    const altura = caixa.getBoundingClientRect().height * ALTURA_ACERTADA;
    camera.aspect = tamanho.width / altura;
    camera.setViewOffset(tamanho.width, altura, 0, 0, tamanho.width, tamanho.height);
    camera.updateProjectionMatrix();
    // Mudar o tamanho apaga a tela: desenha na hora, para o pote não piscar.
    gl.render(cena, camera);
    invalidate();
  }, [lerEstado, tamanho, tela, invalidate, gl, cena]);

  return null;
}

/**
 * O pote em 3D. Este arquivo só é baixado depois que a página abriu
 * (PoteDaCena.tsx), para não pesar na primeira carga.
 *
 * O estilo é de ilustração: cores chapadas em três tons e contorno, com volume
 * e giro de verdade.
 */
export default function Pote3D({ leve, aoPronto, aoRotular, aoFalhar, modo = 'cena', aparencia, lado = 1 }: Props) {
  return (
    <Canvas
      dpr={[1, leve ? 1.5 : 2]}
      frameloop="demand"
      // Sem correção de tom: as cores saem iguais às da paleta.
      flat
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      // Reajusta o tamanho na hora. Por padrão, cada evento de rolagem adiava o
      // reajuste, e o desenho antigo ficava fora do lugar enquanto a pessoa rolava.
      resize={{ scroll: false, debounce: 0 }}
      // manual: quem acerta a proporção da câmera é o Enquadramento.
      camera={{ fov: 25, near: 1, far: 120, position: [0, 11.4, 43.5], manual: true }}
      onCreated={({ gl, camera, invalidate }) => {
        camera.lookAt(0, 7.3, 0);
        // A placa de vídeo pode perder o contexto por um instante (muitas abas,
        // troca de aba, atualização do site). O three.js tenta recuperar sozinho;
        // só troca pela foto do produto se ele não voltar em 3 segundos.
        let espera: ReturnType<typeof setTimeout> | undefined;
        gl.domElement.addEventListener('webglcontextlost', (evento) => {
          evento.preventDefault();
          clearTimeout(espera);
          espera = setTimeout(aoFalhar, 3000);
        });
        gl.domElement.addEventListener('webglcontextrestored', () => {
          clearTimeout(espera);
          // Com o desenho sob demanda, nada redesenha sozinho: pede os quadros da volta.
          invalidate();
          requestAnimationFrame(() => invalidate());
        });
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* Luz simples: o sombreado é em faixas, como num desenho. */}
      <ambientLight intensity={1.5} />
      <directionalLight position={[-8, 10, 12]} intensity={1.6} />

      <Enquadramento />
      <Cena leve={leve} aoPronto={aoPronto} aoRotular={aoRotular} modo={modo} aparencia={aparencia} lado={lado} />

      {/* Sombra chapada no chão. */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.62, 1]}>
        <circleGeometry args={[5.2, 48]} />
        <meshBasicMaterial color="#4a3426" transparent opacity={0.1} depthWrite={false} />
      </mesh>
    </Canvas>
  );
}
