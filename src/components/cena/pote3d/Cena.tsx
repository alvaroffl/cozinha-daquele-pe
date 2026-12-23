import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, type Group, type Mesh } from "three";
import { progressoDaCena } from "@/lib/progresso-cena";
import { CorDaGeleia, type AparenciaDoPote } from "./aparencia";
import { Escorrido } from "./Escorrido";
import { ALTURA_DA_BOCA, ALTURA_DA_TAMPA, pingos } from "./formas";
import { Geleia, MaterialDaGeleia } from "./Geleia";
import { assentar, prender, suave, trechosDaCena, viscoso } from "./ritmo";
import { Rotulo } from "./Rotulo";
import { Tampa } from "./Tampa";
import { Vidro } from "./Vidro";

type Props = {
  /** Versão mais leve, para celulares. */
  leve: boolean;
  /**
   * "cena": a abertura, com a tampa desenroscando e a geleia escorrendo com a
   * rolagem. "vitrine": o catálogo, com o pote parado e a tampa fechada.
   */
  modo: "cena" | "vitrine";
  aparencia: AparenciaDoPote;
  /** Para que lado o pote gira quando a aparência troca: 1 avança, -1 volta. */
  lado: 1 | -1;
  /** Chamado quando o primeiro quadro foi desenhado. */
  aoPronto: () => void;
  /** Chamado quando o rótulo termina de ser desenhado. */
  aoRotular?: () => void;
};

/**
 * Monta o pote e o move. A rolagem dá o progresso, e cada peça lê o seu trecho
 * em ritmo.ts. Por cima disso entram a
 * suavização (o pote segue a rolagem com um pequeno atraso), a mola da geleia
 * que sobe e o giro leve que acompanha o mouse.
 *
 * O desenho só é refeito enquanto algo se mexe. Com tudo assentado, para.
 */
export function Cena({ leve, aoPronto, aoRotular, modo, aparencia, lado }: Props) {
  const vitrine = modo === "vitrine";
  const invalidate = useThree((estado) => estado.invalidate);
  const tela = useThree((estado) => estado.gl.domElement);

  const pote = useRef<Group>(null);
  const tampa = useRef<Group>(null);
  const cupula = useRef<Mesh>(null);
  const camada = useRef<Group>(null);
  const hastes = useRef<(Mesh | null)[]>([]);
  const gotas = useRef<(Mesh | null)[]>([]);

  const vivo = useRef({
    p: 0,
    mouseX: 0,
    mouseY: 0,
    /** Giro pelo dedo, de -1 a 1 (celular). Volta a 0 quando o dedo sai. */
    arrasto: 0,
    giroX: 0,
    giroY: 0,
    cupula: 0,
    velCupula: 0,
    balanco: 0,
    velBalanco: 0,
    naTela: true,
    pronto: false,
    /** Troca de sabor no carrossel: quando começou (ms) e para que lado gira. */
    troca: -1,
    ladoDaTroca: 1,
  });

  // Trocou o sabor: o pote dá uma volta inteira para o lado da seta (não na primeira vez).
  const chave = `${aparencia.rotulo}|${aparencia.nome ?? ""}`;
  const chaveAnterior = useRef(chave);
  useEffect(() => {
    if (chaveAnterior.current === chave) return;
    chaveAnterior.current = chave;
    vivo.current.troca = performance.now();
    vivo.current.ladoDaTroca = lado;
    invalidate();
  }, [chave, lado, invalidate]);

  const cores = useMemo(
    () => ({ pote: aparencia.pote, poteDentro: aparencia.poteDentro }),
    [aparencia.pote, aparencia.poteDentro],
  );

  // A rolagem muda o progresso: pede um quadro novo. Na vitrine, o pote fica fechado.
  useEffect(() => {
    if (vitrine) return;
    vivo.current.p = progressoDaCena.ler();
    return progressoDaCena.assinar(() => invalidate());
  }, [invalidate, vitrine]);

  // Fora da tela, o mouse e o toque não pedem desenho.
  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => {
      vivo.current.naTela = entrada.isIntersecting;
    });
    observador.observe(tela);
    return () => observador.disconnect();
  }, [tela]);

  // No computador o pote acompanha o mouse. No toque, dá uma balançada e,
  // arrastando o dedo para os lados, gira junto com ele.
  useEffect(() => {
    if (vitrine) return;
    const comMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (comMouse) {
      const aoMover = (evento: PointerEvent) => {
        if (!vivo.current.naTela) return;
        vivo.current.mouseX = (evento.clientX / innerWidth) * 2 - 1;
        vivo.current.mouseY = (evento.clientY / innerHeight) * 2 - 1;
        invalidate();
      };
      addEventListener("pointermove", aoMover, { passive: true });
      return () => removeEventListener("pointermove", aoMover);
    }

    // A caixa do pote (não a tela do 3D, que é bem maior que ele).
    const caixaDoPote = () =>
      (tela.closest("[data-pote]") ?? tela).getBoundingClientRect();
    let dedo: { id: number; x: number; largura: number } | null = null;
    let arrastou = false;
    let soltouEm = 0;

    const aoTocar = (evento: PointerEvent) => {
      if (!vivo.current.naTela || dedo) return;
      const caixa = caixaDoPote();
      const dentro =
        evento.clientX > caixa.left &&
        evento.clientX < caixa.right &&
        evento.clientY > caixa.top &&
        evento.clientY < caixa.bottom;
      if (!dentro) return;
      dedo = { id: evento.pointerId, x: evento.clientX, largura: caixa.width };
      arrastou = false;
      vivo.current.velBalanco +=
        evento.clientX < caixa.left + caixa.width / 2 ? 1.8 : -1.8;
      invalidate();
    };

    const aoArrastar = (evento: PointerEvent) => {
      if (!dedo || evento.pointerId !== dedo.id) return;
      const andou = evento.clientX - dedo.x;
      if (Math.abs(andou) > 8) arrastou = true;
      vivo.current.arrasto = prender(andou / dedo.largura, -1, 1);
      invalidate();
    };

    const aoSoltar = (evento: PointerEvent) => {
      if (!dedo || evento.pointerId !== dedo.id) return;
      dedo = null;
      soltouEm = performance.now();
      vivo.current.arrasto = 0;
      invalidate();
    };

    // Depois de arrastar, o toque não conta como clique no pote.
    const aoClicar = (evento: MouseEvent) => {
      if (arrastou && performance.now() - soltouEm < 400) {
        evento.preventDefault();
        evento.stopPropagation();
      }
      arrastou = false;
    };

    addEventListener("pointerdown", aoTocar, { passive: true });
    addEventListener("pointermove", aoArrastar, { passive: true });
    addEventListener("pointerup", aoSoltar);
    addEventListener("pointercancel", aoSoltar);
    addEventListener("click", aoClicar, true);
    return () => {
      removeEventListener("pointerdown", aoTocar);
      removeEventListener("pointermove", aoArrastar);
      removeEventListener("pointerup", aoSoltar);
      removeEventListener("pointercancel", aoSoltar);
      removeEventListener("click", aoClicar, true);
    };
  }, [invalidate, tela, vitrine]);

  useFrame((_, dt) => {
    const v = vivo.current;
    const delta = Math.min(dt, 0.05);

    // O progresso segue a rolagem com um atraso curto, que tira os trancos.
    const alvo = vitrine ? 0 : progressoDaCena.ler();
    v.p = MathUtils.damp(v.p, alvo, 8, delta);
    if (Math.abs(alvo - v.p) < 0.0003) v.p = alvo;
    const t = trechosDaCena(v.p);

    // Tampa: gira o tempo todo. Desenrosca subindo pela rosca (2,5 voltas),
    // solta com um pequeno pulo e sai girando para o lado.
    const giro = suave(t.giro);
    const sai = assentar(t.sai);
    if (tampa.current) {
      const opacidade = 1 - prender((t.sai - 0.6) / 0.4);
      const voltas = giro * 2.5 + sai * 1.5;
      const balanco = Math.sin(t.sai * Math.PI) * 0.22;
      const pulo = Math.sin(prender(t.sai / 0.3) * Math.PI) * 0.4;
      tampa.current.rotation.set(balanco, -voltas * Math.PI * 2, -sai * 0.42);
      // Sai mais para o lado do que para cima, para não passar sobre os textos.
      tampa.current.position.set(
        sai * sai * 7,
        ALTURA_DA_TAMPA + giro * 0.7 + pulo + sai * 3.6,
        sai * 0.8,
      );
      // No traço de desenho a tampa não desbota: encolhe até sumir.
      tampa.current.visible = opacidade > 0.01;
      tampa.current.scale.setScalar(Math.max(0.001, opacidade));
    }

    // Geleia que sobe: uma mola leva a cúpula até a altura, com um balanço no fim.
    const alvoCupula = suave(t.sobe);
    v.velCupula += ((alvoCupula - v.cupula) * 90 - v.velCupula * 10) * delta;
    v.cupula += v.velCupula * delta;
    if (cupula.current) {
      cupula.current.visible = v.cupula > 0.004;
      cupula.current.scale.set(1, Math.max(0.001, v.cupula * 0.26), 1);
    }

    // A geleia transborda pela boca e cobre o ombro, de cima para baixo.
    const cobriu = assentar(prender(t.escorre / 0.25));
    if (camada.current) {
      camada.current.visible = cobriu > 0.01;
      camada.current.scale.set(1, Math.max(0.001, cobriu), 1);
    }

    // Pingos: cada um demora a soltar, corre e freia, como líquido grosso.
    // A haste estica para baixo e a gota vai na ponta.
    pingos.forEach((pingo, i) => {
      const andou = viscoso(
        prender((t.escorre - pingo.comeco) / pingo.duracao),
      );
      const comprimento = Math.max(0.001, andou * pingo.comprimento);
      const haste = hastes.current[i];
      const gota = gotas.current[i];
      if (haste) {
        haste.visible = andou > 0.001;
        haste.scale.y = comprimento;
      }
      if (gota) {
        gota.visible = andou > 0.001;
        gota.position.y = -comprimento;
      }
    });

    // Enquanto a geleia escorre, o pote volta de frente, para o pingo mais
    // longo cair bem no centro, onde o fio continua.
    const deFrente = 1 - suave(prender(t.escorre / 0.4));
    const alvoGiroY = (v.mouseX * 0.2 + v.arrasto * 1.1 + (v.p - 0.5) * 0.35) * deFrente;
    const alvoGiroX = v.mouseY * 0.05 * deFrente;
    v.giroY = MathUtils.damp(v.giroY, alvoGiroY, 4, delta);
    v.giroX = MathUtils.damp(v.giroX, alvoGiroX, 4, delta);
    // Volta do carrossel: começa girada e assenta de frente, em 0,8 s.
    let volta = 0;
    if (v.troca >= 0) {
      const k = prender((performance.now() - v.troca) / 800);
      volta = -v.ladoDaTroca * (1 - assentar(k)) * Math.PI * 2;
      if (k >= 1) v.troca = -1;
    }
    pote.current?.rotation.set(v.giroX, v.giroY + volta, v.balanco * 0.05);

    // Enquanto algo ainda se mexe, pede o próximo quadro.
    const assentou =
      v.p === alvo &&
      Math.abs(v.velCupula) < 0.003 &&
      Math.abs(alvoCupula - v.cupula) < 0.002 &&
      Math.abs(v.velBalanco) < 0.003 &&
      Math.abs(v.balanco) < 0.002 &&
      Math.abs(alvoGiroY - v.giroY) < 0.0008 &&
      Math.abs(alvoGiroX - v.giroX) < 0.0008 &&
      v.troca < 0;
    if (!assentou) invalidate();

    if (!v.pronto) {
      v.pronto = true;
      aoPronto();
    }
  });

  return (
    <CorDaGeleia.Provider value={cores}>
      <group ref={pote}>
        <Geleia leve={leve} />
        <mesh ref={cupula} position={[0, ALTURA_DA_BOCA, 0]} visible={false}>
          <sphereGeometry
            args={[3.66, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <MaterialDaGeleia viva />
        </mesh>

        <Rotulo rotulo={aparencia.rotulo} nome={aparencia.nome} aoCompletar={aoRotular} />
        <Vidro leve={leve} />

        <Escorrido camada={camada} hastes={hastes} gotas={gotas} leve={leve} />

        <Tampa ref={tampa} leve={leve} />
      </group>
    </CorDaGeleia.Provider>
  );
}
