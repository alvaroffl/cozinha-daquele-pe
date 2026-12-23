// O ritmo da cena do pote. Os trechos são os de specs/design.md, seção 13:
// mudou lá, muda aqui.

export const prender = (valor: number, minimo = 0, maximo = 1) => Math.min(maximo, Math.max(minimo, valor));

const trecho = (p: number, inicio: number, duracao: number) => prender((p - inicio) / duracao);

/** Cada etapa da cena, de 0 a 1, a partir do progresso de rolagem. */
export function trechosDaCena(p: number) {
  return {
    /** A tampa desenrosca. */
    giro: trecho(p, 0.06, 0.34),
    /** A tampa sai. */
    sai: trecho(p, 0.4, 0.16),
    /** A geleia sobe acima da boca. */
    sobe: trecho(p, 0.52, 0.14),
    /** A geleia escorre pelo vidro. */
    escorre: trecho(p, 0.62, 0.2),
  };
}

/** Começa e termina devagar. */
export const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Sai rápido e assenta devagar. */
export const assentar = (t: number) => 1 - Math.pow(1 - t, 3);

/** Líquido grosso: demora a soltar, corre e freia. */
export const viscoso = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
