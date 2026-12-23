// O diálogo de detalhes abre pelo endereço: /catalogo#produto-mexirica.
// Assim um card é só um link, o botão "voltar" fecha o diálogo e dá para
// mandar o link de um produto para alguém.

export const PREFIXO_DO_PRODUTO = '#produto-';

export const linkDoProduto = (slug: string) => `${PREFIXO_DO_PRODUTO}${slug}`;
