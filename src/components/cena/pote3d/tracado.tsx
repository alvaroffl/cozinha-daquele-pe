import { useMemo } from 'react';
import { BackSide, DataTexture, LatheGeometry, NearestFilter, RedFormat, type Vector2 } from 'three';

// Estilo de ilustração: cor chapada em três tons, sem degradê, e contorno no
// Marrom do logo.

let degraus: DataTexture | null = null;

/** Faixas de luz do sombreado: sombra, meio-tom e luz, com corte seco entre elas. */
export function tresTons(): DataTexture {
  if (!degraus) {
    degraus = new DataTexture(new Uint8Array([150, 215, 255]), 3, 1, RedFormat);
    degraus.minFilter = NearestFilter;
    degraus.magFilter = NearestFilter;
    degraus.needsUpdate = true;
  }
  return degraus;
}

/** Tinta chapada, na cor dada. */
export function Tinta({ cor }: { cor: string }) {
  return <meshToonMaterial color={cor} gradientMap={tresTons()} />;
}

/** Torneia o perfil e empurra cada ponto para fora, na direção da sua normal. */
function casca(perfil: Vector2[], segmentos: number, espessura: number) {
  const geometria = new LatheGeometry(perfil, segmentos);
  const posicoes = geometria.attributes.position;
  const normais = geometria.attributes.normal;
  for (let i = 0; i < posicoes.count; i++) {
    posicoes.setXYZ(
      i,
      posicoes.getX(i) + normais.getX(i) * espessura,
      posicoes.getY(i) + normais.getY(i) * espessura,
      posicoes.getZ(i) + normais.getZ(i) * espessura,
    );
  }
  return geometria;
}

type Props = {
  /** Perfil maciço da peça (ver formas.ts). */
  perfil: Vector2[];
  segmentos: number;
  espessura?: number;
};

/**
 * Contorno de desenho: uma casca da mesma forma, um pouco maior, pintada só
 * por dentro. A peça na frente esconde quase tudo, e sobra a beirada em volta
 * da silhueta, como o traço de um desenho.
 */
export function Contorno({ perfil, segmentos, espessura = 0.16 }: Props) {
  const geometria = useMemo(() => casca(perfil, segmentos, espessura), [perfil, segmentos, espessura]);

  return (
    <mesh geometry={geometria}>
      <meshBasicMaterial color="#3f1d0b" side={BackSide} />
    </mesh>
  );
}
