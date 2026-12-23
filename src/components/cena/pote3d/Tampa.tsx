import { useMemo, type Ref } from 'react';
import { CanvasTexture, SRGBColorSpace, type Group } from 'three';
import { ALTURA_DA_TAMPA, perfilDaTampa } from './formas';
import { Contorno, tresTons } from './tracado';

/**
 * Pintura da tampa: prata escovada, com frisos finos na lateral, como as
 * tampas de rosca, para o giro aparecer. Na textura do torno, a altura
 * acompanha os pontos do perfil (8 pontos): o topo fica no alto da imagem, a
 * lateral no meio e a aba embaixo. A largura dá uma volta inteira na tampa.
 */
function criarPintura() {
  const tela = document.createElement('canvas');
  tela.width = 960;
  tela.height = 280;
  const ctx = tela.getContext('2d');
  if (ctx) {
    const faixa = 280 / 7;
    ctx.fillStyle = '#c8c9cb';
    ctx.fillRect(0, 0, 960, 280);
    // Topo claro, com dois anéis finos que dão o acabamento de tampa boa.
    ctx.fillStyle = '#ebecec';
    ctx.fillRect(0, 0, 960, faixa * 2);
    ctx.fillStyle = '#f7f8f9';
    ctx.fillRect(0, faixa * 0.55, 960, 3);
    ctx.fillStyle = '#8f9296';
    ctx.fillRect(0, faixa * 1.55, 960, 3);
    // Aba enrolada, um tom mais escuro.
    ctx.fillStyle = '#8d9094';
    ctx.fillRect(0, faixa * 4, 960, faixa * 3);
    // Frisos finos na lateral: 80 riscos, com um fio de brilho ao lado.
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = '#8f9296';
      ctx.fillRect(i * 12 + 3, faixa * 2.4, 3, faixa * 1.4);
      ctx.fillStyle = '#f1f2f2';
      ctx.fillRect(i * 12 + 7, faixa * 2.4, 2, faixa * 1.4);
    }
  }
  const textura = new CanvasTexture(tela);
  textura.colorSpace = SRGBColorSpace;
  return textura;
}

/** Tampa de rosca prateada, desenhada. Quem a move é a Cena. */
export function Tampa({ ref, leve }: { ref: Ref<Group>; leve: boolean }) {
  const pintura = useMemo(() => criarPintura(), []);
  const segmentos = leve ? 64 : 112;

  return (
    <group ref={ref} position={[0, ALTURA_DA_TAMPA, 0]}>
      <mesh>
        <latheGeometry args={[perfilDaTampa, segmentos]} />
        <meshToonMaterial color="#ffffff" map={pintura} gradientMap={tresTons()} />
      </mesh>
      <Contorno perfil={perfilDaTampa} segmentos={segmentos} />
    </group>
  );
}
