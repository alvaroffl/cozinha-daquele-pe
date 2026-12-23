import { cache } from 'react';
import { produtosDeExemplo, type Grupo, type Produto } from '@/dados/catalogo-exemplo';
import { bancoLigado, ler } from '@/lib/supabase';

// Catálogo híbrido (specs/loja.md, seção 2): textos, fotos e potes 3D vêm do
// código; preço e disponibilidade de cada pote vêm do banco, onde a Rosangela
// muda pelo painel. Se o banco estiver fora do ar, o site continua mostrando o
// catálogo com os preços do código, e a compra segue pelo WhatsApp.

export type { Produto } from '@/dados/catalogo-exemplo';

/** Segundos até o site buscar de novo os preços no banco. */
const ATUALIZAR_A_CADA = 60;

type LinhaDoPote = {
  slug: string;
  peso_g: number;
  preco_centavos: number;
  disponivel: boolean;
  estoque: number | null;
};

// Produto com algo essencial a confirmar (o preço, por exemplo) não vai para o site.
const publicados = produtosDeExemplo.filter((p) => !p.aConfirmar);

/** Junta o que o banco diz sobre cada pote aos produtos do código. */
function aplicarBanco(linhas: LinhaDoPote[]): Produto[] {
  const porPote = new Map(linhas.map((l) => [`${l.slug}/${l.peso_g}`, l]));
  return publicados.map((produto) => ({
    ...produto,
    tamanhos: produto.tamanhos.map((tamanho) => {
      const linha = porPote.get(`${produto.slug}/${tamanho.pesoG}`);
      // Pote que ainda não está no banco não pode ser comprado: aparece como esgotado.
      if (!linha) return { ...tamanho, esgotado: true };
      return {
        pesoG: tamanho.pesoG,
        precoCentavos: linha.preco_centavos,
        esgotado: !linha.disponivel || linha.estoque === 0,
      };
    }),
  }));
}

export const listarProdutos = cache(async (): Promise<Produto[]> => {
  if (!bancoLigado()) return publicados;
  try {
    const linhas = await ler<LinhaDoPote[]>(
      'potes',
      'select=slug,peso_g,preco_centavos,disponivel,estoque',
      ATUALIZAR_A_CADA,
    );
    return aplicarBanco(linhas);
  } catch {
    return publicados;
  }
});

/** A geleia de laranja, a preferida da Rosangela, abre a vitrine da página inicial. */
export async function produtoEmDestaque(): Promise<Produto> {
  const produtos = await listarProdutos();
  return produtos.find((p) => p.slug === 'laranja') ?? produtos[0];
}

export async function geleiasDoGrupo(grupo: Grupo): Promise<Produto[]> {
  return (await listarProdutos()).filter((p) => p.familia === 'geleia' && p.grupo === grupo);
}

export async function antepastos(): Promise<Produto[]> {
  return (await listarProdutos()).filter((p) => p.familia === 'antepasto');
}

export function menorTamanho(produto: Produto) {
  return produto.tamanhos.reduce((menor, t) => (t.precoCentavos < menor.precoCentavos ? t : menor));
}
