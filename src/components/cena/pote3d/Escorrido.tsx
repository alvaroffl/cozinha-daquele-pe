import { useMemo, type RefObject } from 'react';
import { BackSide, CylinderGeometry, type Group, type Mesh } from 'three';
import { FIM_DO_CORPO, perfilDaGeleiaQueTransborda, pingos, RAIO_DO_CORPO } from './formas';
import { MaterialDaGeleia } from './Geleia';
import { Contorno } from './tracado';

/** Quanto o pingo é achatado contra o vidro (1 seria redondo). */
const ACHATADO = 0.5;

/** Haste do pingo: um cilindro de altura 1, pendurado no topo, que a Cena estica. */
function criarHaste() {
  const geometria = new CylinderGeometry(1, 1, 1, 14, 1);
  geometria.translate(0, -0.5, 0);
  return geometria;
}

type Props = {
  /** A geleia que transborda pela boca e cobre o ombro. */
  camada: RefObject<Group | null>;
  /** Por pingo: a haste, que estica, e a gota da ponta, que desce junto. */
  hastes: RefObject<(Mesh | null)[]>;
  gotas: RefObject<(Mesh | null)[]>;
  leve: boolean;
};

/**
 * A geleia que escorre, em traço de desenho: transborda pela boca, cobre o
 * ombro e desce pelo corpo em pingos grossos, de comprimentos diferentes, com
 * uma gota redonda na ponta. O da frente passa da base e desce direto pela
 * página até a história.
 * Quem estica e mostra cada peça é a Cena.
 */
export function Escorrido({ camada, hastes, gotas, leve }: Props) {
  const haste = useMemo(() => criarHaste(), []);
  const segmentos = leve ? 48 : 96;
  const raio = RAIO_DO_CORPO + 0.06;

  return (
    <>
      {/* Pendurada na boca: a Cena estica para baixo. */}
      <group ref={camada} position={[0, 7.16, 0]} visible={false}>
        <group position={[0, -7.16, 0]}>
          <mesh>
            <latheGeometry args={[perfilDaGeleiaQueTransborda, segmentos]} />
            <MaterialDaGeleia viva />
          </mesh>
          <Contorno perfil={perfilDaGeleiaQueTransborda} segmentos={segmentos} espessura={0.12} />
        </group>
      </group>

      {pingos.map((pingo, i) => {
        const angulo = (pingo.angulo * Math.PI) / 180;
        const meia = pingo.largura / 2;
        return (
          <group
            key={pingo.angulo}
            position={[raio * Math.sin(angulo), FIM_DO_CORPO + 0.05, raio * Math.cos(angulo)]}
            rotation={[0, angulo, 0]}
          >
            <mesh
              ref={(malha) => {
                hastes.current[i] = malha;
              }}
              geometry={haste}
              scale={[meia, 0.001, meia * ACHATADO]}
              visible={false}
            >
              <MaterialDaGeleia viva />
              {/* Contorno da haste: a mesma haste, mais grossa, pintada por dentro. */}
              <mesh geometry={haste} scale={[1.28, 1, 1.5]}>
                <meshBasicMaterial color="#3f1d0b" side={BackSide} />
              </mesh>
            </mesh>
            <mesh
              ref={(malha) => {
                gotas.current[i] = malha;
              }}
              scale={[meia * 1.3, meia * 1.55, meia * 1.3 * ACHATADO]}
              visible={false}
            >
              <sphereGeometry args={[1, 20, 14]} />
              <MaterialDaGeleia viva />
              <mesh scale={[1.12, 1.1, 1.3]}>
                <sphereGeometry args={[1, 20, 14]} />
                <meshBasicMaterial color="#3f1d0b" side={BackSide} />
              </mesh>
            </mesh>
          </group>
        );
      })}

    </>
  );
}
