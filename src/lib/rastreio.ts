// Página oficial de rastreamento de cada transportadora. A cliente cola o código
// lá; o site não inventa endereços com o código dentro.

export function linkDeRastreio(servico: string | null): string | null {
  if (!servico) return null;
  if (/correios/i.test(servico)) return 'https://rastreamento.correios.com.br/app/index.php';
  if (/jadlog/i.test(servico)) return 'https://www.jadlog.com.br/jadlog/captcha';
  return null;
}
