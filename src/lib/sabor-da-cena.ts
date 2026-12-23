import { SABOR_INICIAL, SABORES_DA_CENA, type SaborDaCena } from '@/dados/sabores-da-cena';

// O sabor escolhido no carrossel da abertura. Fica em <html data-sabor>, que
// o CSS de cada sabor usa (cssDosSabores), e numa pequena loja que o pote 3D e
// as setas assinam. Guardado na sessão, para a escolha valer ao voltar à página.

export const CHAVE_DO_SABOR = 'daquele-pe:sabor';

type Ouvinte = () => void;
const ouvintes = new Set<Ouvinte>();

/** -1 quando a pessoa voltou, 1 quando avançou: o pote gira para esse lado. */
let direcao: 1 | -1 = 1;

function slugAtual(): string {
  if (typeof document === 'undefined') return SABOR_INICIAL.slug;
  return document.documentElement.dataset.sabor ?? SABOR_INICIAL.slug;
}

export const saborDaCena = {
  ler(): SaborDaCena {
    const slug = slugAtual();
    return SABORES_DA_CENA.find((sabor) => sabor.slug === slug) ?? SABOR_INICIAL;
  },
  lerNoServidor(): SaborDaCena {
    return SABOR_INICIAL;
  },
  direcao(): 1 | -1 {
    return direcao;
  },
  assinar(ouvinte: Ouvinte) {
    ouvintes.add(ouvinte);
    return () => {
      ouvintes.delete(ouvinte);
    };
  },
  /** Anda pelo carrossel: 1 é a próxima geleia, -1 a anterior. Dá a volta nas pontas. */
  andar(passo: 1 | -1) {
    const total = SABORES_DA_CENA.length;
    const i = SABORES_DA_CENA.findIndex((sabor) => sabor.slug === slugAtual());
    trocar(SABORES_DA_CENA[(i + passo + total) % total].slug, passo);
  },
  /** Vai direto a uma geleia (bolinhas de sabor). O pote gira para o lado de onde ela está na fila. */
  escolher(slug: string) {
    const de = SABORES_DA_CENA.findIndex((sabor) => sabor.slug === slugAtual());
    const para = SABORES_DA_CENA.findIndex((sabor) => sabor.slug === slug);
    if (para < 0 || para === de) return;
    trocar(slug, para > de ? 1 : -1);
  },
};

function trocar(slug: string, passo: 1 | -1) {
  direcao = passo;
  document.documentElement.dataset.sabor = slug;
  try {
    sessionStorage.setItem(CHAVE_DO_SABOR, slug);
  } catch {
    // Sem armazenamento (janela anônima, por exemplo), a escolha vale só nesta visita.
  }
  for (const ouvinte of ouvintes) ouvinte();
}
