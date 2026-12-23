// Os sabores do carrossel da abertura (specs/design.md, seção 17). Cada um
// pinta a página: a geleia do pote 3D, o fio, as manchas, o fundo da história,
// as frutinhas, a mídia da panela e o quadro da geleia em destaque.
// Um sabor só entra aqui com material real: rótulo desenhado, foto ou vídeo
// da panela e foto do produto. Os outros entram um a um, conforme chegam.

import type { TipoDeRotulo } from '@/components/cena/pote3d/desenho-do-rotulo';

export type TipoFrutinha =
  | 'rodela'
  | 'meia'
  | 'morango'
  | 'framboesa'
  | 'mirtilo'
  | 'cereja'
  | 'limao'
  | 'pimenta'
  | 'manga'
  | 'cardamomo'
  | 'pera'
  | 'abacaxi'
  | 'anel'
  | 'damasco'
  | 'goiaba'
  | 'pessego'
  | 'folha'
  | 'gengibre'
  | 'berinjela'
  | 'azeitona'
  | 'maracuja'
  | 'mexerica'
  | 'gomo'
  | 'casca';

export type MidiaDaHistoria =
  | { tipo: 'video'; src: string; capa: string; largura: number; altura: number; descricao: string }
  | { tipo: 'foto'; src: string; largura: number; altura: number; alt: string };

export type SaborDaCena = {
  /** O mesmo slug do produto no catálogo. */
  slug: string;
  /** Nome curto, para as setas e o anúncio de leitor de tela. */
  nome: string;
  /** Plaquinha do quadro. Só fatos confirmados pela Rosangela. */
  plaquinha: string;
  /**
   * Cor do nome do sabor na abertura: o tom do pote, mais fundo e suave, para
   * ler bem sobre a baunilha (contraste de 3:1 ou mais, texto grande) sem
   * gritar.
   */
  corDoNome: string;
  /** Desenho do rótulo do pote 3D (desenho-do-rotulo.ts). */
  rotulo: TipoDeRotulo;
  cores: {
    geleia: string;
    funda: string;
    viva: string;
    /** Frutinhas desenhadas sobre o fundo de geleia. */
    sombra: string;
    /**
     * Texto sobre a geleia (história, com o rótulo acima do título, e poça do
     * convite). A assinatura "Rosangela" fica sempre em prata.
     */
    texto: string;
    /** Geleia do pote 3D: a parte exposta e a de dentro do vidro. */
    pote: string;
    poteDentro: string;
  };
  frutinhas: TipoFrutinha[];
  historia: MidiaDaHistoria;
};

export const SABORES_DA_CENA: SaborDaCena[] = [
  {
    slug: 'laranja',
    nome: 'Laranja',
    plaquinha: 'A Preferida da Rosangela',
    corDoNome: '#c8621a',
    rotulo: 'laranja',
    cores: {
      geleia: '#e6883e',
      funda: '#b8611f',
      viva: '#f0a05a',
      sombra: '#cf6f27',
      // Café do logo sobre o laranja: ~5,7:1.
      texto: '#3f1d0b',
      pote: '#ef8d24',
      poteDentro: '#d2711a',
    },
    frutinhas: ['rodela', 'meia', 'rodela', 'meia', 'rodela', 'meia', 'rodela'],
    historia: {
      tipo: 'video',
      src: '/video/panela-geleia-laranja.mp4',
      capa: '/video/panela-geleia-laranja-capa.webp',
      largura: 478,
      altura: 850,
      descricao: 'A Rosangela mexe a geleia de laranja na panela com uma colher de pau',
    },
  },
  {
    slug: 'frutas-vermelhas',
    nome: 'Frutas vermelhas',
    plaquinha: 'A Primeira Geleia da Rosangela',
    corDoNome: '#8e2d3a',
    rotulo: 'frutas-vermelhas',
    cores: {
      geleia: '#8e2d3a',
      funda: '#6b1d2a',
      viva: '#a93a4b',
      sombra: '#5a1622',
      // Creme claro sobre a Cereja: ~7,5:1.
      texto: '#fbf6ec',
      pote: '#9a2f3f',
      poteDentro: '#741f2c',
    },
    frutinhas: ['morango', 'framboesa', 'mirtilo', 'cereja', 'morango', 'mirtilo', 'framboesa'],
    historia: {
      tipo: 'foto',
      src: '/img/processo/geleia-frutas-vermelhas-artesanal-panela-cozimento-600.webp',
      largura: 600,
      altura: 1066,
      alt: 'Panela no fogo com morangos, amoras e framboesas, antes de virarem geleia',
    },
  },
  {
    slug: 'limao-siciliano-pimenta',
    nome: 'Limão siciliano',
    // Fato confirmado pela Rosangela: a de limão é uma geleia líquida e sem polpa, com Brix de 67 a 68.
    plaquinha: 'Uma Geleia sem Polpa',
    corDoNome: '#9a7a10',
    rotulo: 'limao-siciliano',
    cores: {
      geleia: '#e7b54a',
      funda: '#b98a2a',
      viva: '#f2cd73',
      sombra: '#cf9a2e',
      // Café do logo sobre o âmbar claro: ~8:1.
      texto: '#3f1d0b',
      pote: '#ebb03e',
      poteDentro: '#cf8f22',
    },
    frutinhas: ['limao', 'rodela', 'pimenta', 'meia', 'limao', 'rodela', 'pimenta'],
    historia: {
      tipo: 'video',
      src: '/video/panela-geleia-limao-siciliano-pimenta.mp4',
      capa: '/video/panela-geleia-limao-siciliano-pimenta-capa.webp',
      largura: 478,
      altura: 850,
      descricao: 'A Rosangela mexe a geleia de limão-siciliano na panela com uma colher',
    },
  },
  {
    slug: 'manga-cardamomo',
    nome: 'Manga',
    // Ingredientes confirmados pela Rosangela: manga e cardamomo.
    plaquinha: 'Com o Perfume do Cardamomo',
    corDoNome: '#b86a10',
    rotulo: 'manga-cardamomo',
    cores: {
      geleia: '#eca23a',
      funda: '#c07a1c',
      viva: '#f5bb5e',
      sombra: '#d4861f',
      // Café do logo sobre a manga.
      texto: '#3f1d0b',
      pote: '#f0a432',
      poteDentro: '#d4841a',
    },
    frutinhas: ['manga', 'cardamomo', 'manga', 'cardamomo', 'manga', 'cardamomo', 'manga'],
    historia: {
      tipo: 'video',
      src: '/video/panela-geleia-manga-cardamomo.mp4',
      capa: '/video/panela-geleia-manga-cardamomo-capa.webp',
      largura: 478,
      altura: 850,
      descricao: 'A Rosangela mexe a geleia de manga com cardamomo na panela com uma colher',
    },
  },
  {
    slug: 'peras-ao-vinho',
    nome: 'Peras ao vinho',
    // Confirmado pela Rosangela: pera e vinho bordô.
    plaquinha: 'Pera com Vinho Bordô',
    corDoNome: '#6e1f33',
    rotulo: 'peras-ao-vinho',
    cores: {
      geleia: '#6e1f33',
      funda: '#4f1424',
      viva: '#8a2c44',
      sombra: '#4a1220',
      // Creme claro sobre o vinho.
      texto: '#fbf6ec',
      pote: '#6e1f33',
      poteDentro: '#521526',
    },
    frutinhas: ['pera', 'pera', 'pera', 'pera', 'pera', 'pera', 'pera'],
    historia: {
      tipo: 'video',
      src: '/video/panela-geleia-peras-ao-vinho.mp4',
      capa: '/video/panela-geleia-peras-ao-vinho-capa.webp',
      largura: 478,
      altura: 850,
      descricao: 'A Rosangela enche os potes de vidro com a geleia de peras ao vinho, ao lado da panela',
    },
  },
  {
    slug: 'abacaxi',
    nome: 'Abacaxi',
    // Fato do vídeo: a Rosangela descasca e corta o abacaxi à mão.
    plaquinha: 'Abacaxi Descascado à Mão',
    corDoNome: '#9c7a10',
    rotulo: 'abacaxi',
    cores: {
      geleia: '#f0c64e',
      funda: '#c69a26',
      viva: '#f6d679',
      sombra: '#d8aa30',
      // Café do logo sobre o amarelo.
      texto: '#3f1d0b',
      pote: '#f2c84a',
      poteDentro: '#d8a826',
    },
    frutinhas: ['abacaxi', 'anel', 'abacaxi', 'anel', 'abacaxi', 'anel', 'abacaxi'],
    historia: {
      tipo: 'video',
      src: '/video/panela-geleia-abacaxi.mp4',
      capa: '/video/panela-geleia-abacaxi-capa.webp',
      largura: 478,
      altura: 850,
      descricao: 'A Rosangela descasca e corta abacaxis com uma faca, sobre uma tábua',
    },
  },
];

export const SABOR_INICIAL = SABORES_DA_CENA[0];

/**
 * CSS do tema de cada sabor: as cores da geleia em variáveis e, para cada
 * variante de conteúdo (data-variante), só a do sabor escolhido aparece.
 * O sabor escolhido fica em <html data-sabor="...">.
 */
export function cssDosSabores(): string {
  return SABORES_DA_CENA.map(
    ({ slug, cores }) =>
      `html[data-sabor="${slug}"]{--cor-geleia:${cores.geleia};--cor-geleia-funda:${cores.funda};` +
      `--cor-geleia-viva:${cores.viva};--cor-geleia-sombra:${cores.sombra};--cor-sobre-geleia:${cores.texto}}` +
      `html:not([data-sabor="${slug}"]) [data-variante="${slug}"]{display:none!important}`,
  ).join('');
}
