import { Vector2 } from 'three';

// As formas do pote, em "centímetros", nas proporções do pote real da
// Rosangela: baixo e largo, corpo reto, ombro curto e tampa alta, quase da
// largura do pote. Os perfis são torneados em volta do eixo Y (LatheGeometry):
// cada par é [raio, altura]. Todos são maciços e vão do eixo, embaixo, para
// fora, sobem e voltam ao eixo no alto. Assim as faces ficam viradas para fora.

const perfil = (pontos: [number, number][]) => pontos.map(([raio, altura]) => new Vector2(raio, altura));

/** Raio do corpo reto do pote. */
export const RAIO_DO_CORPO = 4.05;

/** Altura da boca do pote, de onde a geleia sobe e transborda. */
export const ALTURA_DA_BOCA = 7.02;

/** Altura em que a tampa fechada começa: ela cobre o ombro e o gargalo. */
export const ALTURA_DA_TAMPA = 6.1;

/** Fim do corpo reto, onde começa o ombro. */
export const FIM_DO_CORPO = 5.65;

/** Vidro: base arredondada, corpo reto, ombro curto e gargalo. */
export const perfilDoVidro = perfil([
  [0, 0], [3.75, 0], [3.98, 0.12], [RAIO_DO_CORPO, 0.45], [RAIO_DO_CORPO, FIM_DO_CORPO], [3.95, 6.0],
  [3.75, 6.2], [3.7, 6.3], [3.7, 6.95], [3.6, ALTURA_DA_BOCA], [0, ALTURA_DA_BOCA],
]);

/** A geleia enche o vidro por dentro, até a boca. */
export const perfilDaGeleia = perfil([
  [0, 0.35], [3.85, 0.4], [3.94, 0.6], [3.94, FIM_DO_CORPO], [3.84, 6.0], [3.64, 6.18], [3.58, 6.3],
  [3.58, 6.95], [0, 6.95],
]);

/** Tampa de rosca alta: aba, saia reta, borda arredondada e topo quase plano. */
export const perfilDaTampa = perfil([
  [0, 0], [3.95, 0], [4.15, 0.08], [4.2, 0.3], [4.2, 1.86], [4.13, 2.12], [3.92, 2.26], [0, 2.3],
]);

/**
 * A geleia que transborda: cobre a boca e desce pelo ombro até o começo do
 * corpo reto, um pouco por fora do vidro. Dela saem os pingos.
 */
export const perfilDaGeleiaQueTransborda = perfil([
  [0, FIM_DO_CORPO - 0.1], [RAIO_DO_CORPO + 0.1, FIM_DO_CORPO - 0.1], [RAIO_DO_CORPO + 0.12, FIM_DO_CORPO + 0.2],
  [4.06, 6.06], [3.86, 6.28], [3.8, 6.4], [3.8, 6.98], [3.66, 7.12], [0, 7.16],
]);

/** Rótulo de papel em volta do corpo reto. */
export const RAIO_DO_ROTULO = RAIO_DO_CORPO + 0.03;
export const ROTULO = { base: 0.55, altura: 4.95 };

/**
 * Os pingos que escorrem pelo corpo, a partir da geleia que transborda.
 * ângulo: 0 é a frente do pote. largura e comprimento em centímetros.
 * começo e duração: em que parte do escorrer cada pingo anda (de 0 a 1).
 * O primeiro fica na frente e não para na base: continua descendo pela página,
 * até o fim da abertura, onde a história começa.
 */
export const pingos = [
  { angulo: 0, largura: 0.85, comprimento: 60, comeco: 0.18, duracao: 0.82 },
  { angulo: -34, largura: 0.7, comprimento: 2.9, comeco: 0.24, duracao: 0.55 },
  { angulo: -18, largura: 0.5, comprimento: 1.3, comeco: 0.3, duracao: 0.4 },
  { angulo: 44, largura: 0.6, comprimento: 2.2, comeco: 0.26, duracao: 0.5 },
  { angulo: -62, largura: 0.5, comprimento: 1.0, comeco: 0.34, duracao: 0.35 },
  { angulo: 70, largura: 0.45, comprimento: 3.6, comeco: 0.22, duracao: 0.6 },
  { angulo: 24, largura: 0.38, comprimento: 0.7, comeco: 0.36, duracao: 0.3 },
  { angulo: 120, largura: 0.65, comprimento: 3.2, comeco: 0.22, duracao: 0.6 },
  { angulo: -140, largura: 0.7, comprimento: 4.0, comeco: 0.2, duracao: 0.7 },
  { angulo: 180, largura: 0.5, comprimento: 1.8, comeco: 0.3, duracao: 0.45 },
]
