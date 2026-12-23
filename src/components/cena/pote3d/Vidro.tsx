import { perfilDoVidro } from './formas';
import { Contorno } from './tracado';

/**
 * O vidro do pote. No estilo de ilustração ele é um véu claro quase
 * invisível: quem desenha o pote é o contorno.
 */
export function Vidro({ leve }: { leve: boolean }) {
  const segmentos = leve ? 48 : 96;

  return (
    <>
      <mesh renderOrder={2}>
        <latheGeometry args={[perfilDoVidro, segmentos]} />
        <meshBasicMaterial color="#fbf6ec" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <Contorno perfil={perfilDoVidro} segmentos={segmentos} />
    </>
  );
}
