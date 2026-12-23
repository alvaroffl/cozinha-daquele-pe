// Os envios da cliente (pedido, pagamento e avaliação) vão para endereços fixos
// em /api. Com uma Server Action, o endereço mudava a cada publicação do site, e
// quem estava com a página aberta (ou guardada no celular) não conseguia enviar.

/** Só o próprio site envia: o navegador diz de qual endereço a página veio. */
export function doProprioSite(h: Headers): boolean {
  const origem = h.get('origin');
  const aqui = h.get('x-forwarded-host')?.split(',')[0].trim() || h.get('host');
  return Boolean(origem && URL.canParse(origem) && new URL(origem).host === aqui);
}

/** O pedido e o pagamento são textos curtos: 64 KB sobram. */
const TAMANHO_MAXIMO = 64 * 1024;

/** O corpo de um envio em JSON, ou a resposta de recusa. */
export async function lerEnvio(pedido: Request): Promise<{ corpo: Record<string, unknown> } | { recusa: Response }> {
  const recusar = (status: number) => ({ recusa: new Response(null, { status }) });
  if (!doProprioSite(pedido.headers)) return recusar(403);
  const texto = await pedido.text();
  if (texto.length > TAMANHO_MAXIMO) return recusar(413);
  try {
    const corpo: unknown = JSON.parse(texto);
    return typeof corpo === 'object' && corpo !== null ? { corpo: corpo as Record<string, unknown> } : recusar(400);
  } catch {
    return recusar(400);
  }
}
