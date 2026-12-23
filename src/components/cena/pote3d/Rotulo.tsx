import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { CanvasTexture, SRGBColorSpace, type MeshBasicMaterial } from 'three';
import { RAIO_DO_ROTULO, ROTULO } from './formas';
import { desenharRotulo, type TipoDeRotulo } from './desenho-do-rotulo';

/** O rótulo de papel, em volta do pote. O desenho vem de desenho-do-rotulo.ts e muda com o sabor. */
export function Rotulo({
  rotulo,
  nome,
  aoCompletar,
}: {
  rotulo: TipoDeRotulo;
  nome?: string;
  aoCompletar?: () => void;
}) {
  // Numa referência, para um aviso novo não redesenhar o rótulo.
  const aviso = useRef(aoCompletar);
  useEffect(() => {
    aviso.current = aoCompletar;
  });
  const material = useRef<MeshBasicMaterial>(null);
  const invalidate = useThree((estado) => estado.invalidate);

  useEffect(() => {
    const tela = document.createElement('canvas');
    const textura = new CanvasTexture(tela);
    textura.colorSpace = SRGBColorSpace;
    textura.anisotropy = 8;

    let ativo = true;
    const completar = () => {
      if (ativo) aviso.current?.();
    };
    // Mesmo que o desenho falhe no meio, o pote não fica escondido esperando.
    void desenharRotulo(
      tela,
      () => {
        if (!ativo) return;
      textura.needsUpdate = true;
      if (material.current) {
        material.current.map = textura;
        material.current.needsUpdate = true;
      }
      invalidate();
      },
      rotulo,
      nome,
    ).then(completar, completar);

    return () => {
      ativo = false;
      textura.dispose();
    };
  }, [invalidate, rotulo, nome]);

  return (
    <mesh position={[0, ROTULO.base + ROTULO.altura / 2, 0]}>
      {/* Começa atrás do pote, para o meio do desenho cair na frente. */}
      <cylinderGeometry args={[RAIO_DO_ROTULO, RAIO_DO_ROTULO, ROTULO.altura, 72, 1, true, Math.PI, Math.PI * 2]} />
      <meshBasicMaterial ref={material} color="#ffffff" />
    </mesh>
  );
}
