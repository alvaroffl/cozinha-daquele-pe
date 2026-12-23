const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Os valores são guardados em centavos: 2800 vira "R$ 28,00". */
export function formatarReais(centavos: number): string {
  return reais.format(centavos / 100);
}
