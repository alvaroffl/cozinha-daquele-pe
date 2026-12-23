// Conta do desconto do cupom. Roda no navegador (prévia do total) e no servidor.
// O banco faz a mesma conta em supabase/010_cupom.sql (função criar_pedido): se
// mudar aqui, muda lá. Dinheiro em centavos, sempre inteiro.

/** Desconto de `percentual`% sobre o subtotal, arredondado para o centavo mais perto (meio centavo sobe). */
export function descontoEmCentavos(subtotalCentavos: number, percentual: number): number {
  return Math.floor((subtotalCentavos * percentual + 50) / 100);
}
