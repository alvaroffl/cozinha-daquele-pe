// Catálogo provisório, até o banco entrar (specs/loja.md).
// Preços, tamanhos, ingredientes e combinações foram confirmados pela Rosangela
// (conteudo/respostas-rosangela-rodada-2.md). A lista de sabores é a de
// 2026-11-24 (conteudo/perguntas-finais.md). Sabor novo entra sem foto e sem
// combinações até ela mandar. As versões com xilitol ficam fora da vitrine até
// o preço ser confirmado (specs/site.md, seção 3). As combinações que não
// vieram da Rosangela são sugestões publicadas para ela revisar, e os
// ingredientes seguem a regra que ela confirmou (conteudo/combinacoes-para-revisar.md).

import fotosTratadas from '../../imagens-site/fotos.json';

export type Familia = 'geleia' | 'antepasto';
export type Grupo = 'classicas' | 'surpreender' | 'xilitol';
export type CorSabor = 'cereja' | 'mel' | 'marmelada' | 'ambar' | 'paprica' | 'citrico' | 'alecrim';

export type Foto = {
  /** Versão de 600 px, para cards e miniaturas. */
  arquivo: string;
  alt: string;
  largura: number;
  altura: number;
  /** Versão maior (até 1024 px), para a galeria do diálogo. */
  grande: { arquivo: string; largura: number; altura: number };
  /** Recorte de 160 px, fechado no pote, para as bolinhas de escolher o sabor. */
  miniatura: string;
};

export type Tamanho = {
  pesoG: number;
  precoCentavos: number;
  /** Vem do banco: a Rosangela marcou como indisponível ou o estoque acabou. */
  esgotado?: boolean;
};

export type Produto = {
  slug: string;
  nome: string;
  familia: Familia;
  grupo?: Grupo;
  corSabor: CorSabor;
  sabor: string;
  descricaoCurta: string;
  harmonizacoes: string[];
  /** Só o que a Rosangela confirmou. Sem dado, o bloco não aparece. */
  ingredientes?: string;
  validade: string;
  conservacao: string;
  /** A primeira foto da galeria, ou null enquanto o sabor não tem foto: o card mostra "Foto em breve". */
  foto: Foto | null;
  /** Fotos do diálogo de detalhes, com a principal primeiro. */
  galeria: Foto[];
  tamanhos: Tamanho[];
  /** Sabor de época: aparece com a etiqueta "Sazonal". */
  sazonal?: boolean;
  /** Algo essencial ainda não foi confirmado (o preço, por exemplo): o produto não vai para o site. */
  aConfirmar?: string;
};

// A galeria aceita null: é a foto que ainda não está em fotos.json (ver foto()).
type ProdutoSemFoto = Omit<Produto, 'foto' | 'galeria'> & { galeria: (Foto | null)[] };

/**
 * Monta uma foto a partir de imagens-site/fotos.json, que o script
 * scripts/tratar_fotos.py grava com as medidas de cada arquivo. Se a foto
 * ainda não foi tratada, avisa no console e devolve null: o produto aparece
 * sem ela ("Foto em breve") e o resto do site continua de pé.
 */
function foto(pasta: string, cena: string, alt: string): Foto | null {
  const registro = fotosTratadas.produtos.find((f) => f.arquivos[0].arquivo.includes(`/${pasta}-${cena}-`));
  if (!registro) {
    console.warn(`Foto não encontrada em fotos.json: ${pasta}-${cena}. Rode python scripts/tratar_fotos.py.`);
    return null;
  }
  const pequena = registro.arquivos[0];
  const grande = registro.arquivos[registro.arquivos.length - 1];
  return {
    arquivo: `/img/${pequena.arquivo}`,
    alt,
    largura: pequena.largura,
    altura: pequena.altura,
    grande: { arquivo: `/img/${grande.arquivo}`, largura: grande.largura, altura: grande.altura },
    miniatura: `/img/${registro.miniatura.arquivo}`,
  };
}

// Toda geleia tem os mesmos tamanhos, preços e validade.
const geleia = {
  familia: 'geleia',
  tamanhos: [
    { pesoG: 150, precoCentavos: 2000 },
    { pesoG: 250, precoCentavos: 3200 },
  ],
  validade: '12 meses fechada, fora da geladeira.',
  conservacao: 'Depois de aberta, 30 dias na geladeira.',
} satisfies Partial<ProdutoSemFoto>;

const produtos: ProdutoSemFoto[] = [
  {
    ...geleia,
    slug: 'frutas-vermelhas',
    nome: 'Geleia Artesanal de Frutas Vermelhas',
    grupo: 'classicas',
    corSabor: 'cereja',
    sabor: 'Frutas vermelhas',
    descricaoCurta: 'A primeira geleia que a Rosangela fez. Do café da manhã à tábua de queijos.',
    harmonizacoes: ['Pães', 'Queijos brie, camembert, parmesão e gorgonzola', 'Cheesecake', 'Iogurte natural'],
    ingredientes: 'Frutas vermelhas, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-artesanal-frutas-vermelhas', 'frente-frutas-frescas', 'Pote de geleia de frutas vermelhas ao lado de morangos, framboesas e mirtilos'),
      foto('geleia-artesanal-frutas-vermelhas', 'frente-queijos-figos', 'Pote de geleia de frutas vermelhas ao lado de queijo brie, figos e nozes'),
      foto('geleia-artesanal-frutas-vermelhas', 'colher-escorrendo-iogurte', 'Colher com geleia de frutas vermelhas escorrendo sobre iogurte com granola'),
      foto('geleia-artesanal-frutas-vermelhas', 'vista-superior-tabua-frios', 'Pote aberto de geleia de frutas vermelhas numa tábua de frios, visto de cima'),
    ],
  },
  {
    ...geleia,
    slug: 'frutas-amarelas',
    nome: 'Geleia Artesanal de Frutas Amarelas',
    grupo: 'classicas',
    corSabor: 'mel',
    sabor: 'Frutas amarelas',
    descricaoCurta: 'Para o pão, o croissant e a sobremesa.',
    harmonizacoes: ['Pães, torradas e croissant', 'Iogurtes e sorvetes', 'Cheesecake e bolos simples'],
    ingredientes: 'Frutas amarelas, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-frutas-amarelas', 'frente-padrao', 'Pote aberto de geleia de frutas amarelas numa bancada clara, entre maracujás inteiros e cortados'),
    ],
  },
  {
    ...geleia,
    slug: 'laranja',
    nome: 'Geleia Artesanal de Laranja',
    grupo: 'classicas',
    corSabor: 'marmelada',
    sabor: 'Laranja',
    descricaoCurta: 'A preferida da Rosangela. Vai do café da manhã à tábua de queijos.',
    harmonizacoes: [
      'Pães, torradas e croissant',
      'Queijo brie e queijo minas',
      'Iogurte natural',
      'Bolo simples e panqueca',
      'Porco e pato assados',
    ],
    ingredientes: 'Laranja, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-laranja', 'frente-padrao', 'Pote aberto de geleia de laranja numa bancada clara, entre laranjas inteiras e cortadas e flores de laranjeira'),
    ],
  },
  {
    ...geleia,
    slug: 'manga-cardamomo',
    nome: 'Geleia de Manga com Cardamomo',
    grupo: 'surpreender',
    corSabor: 'ambar',
    sabor: 'Manga e cardamomo',
    descricaoCurta: 'Manga com o perfume do cardamomo. Para queijos, carnes brancas e iogurte.',
    harmonizacoes: [
      'Queijo brie e queijo de cabra',
      'Frango e peixe grelhados',
      'Iogurte natural com granola',
      'Torradas e pão de fermentação natural',
    ],
    ingredientes: 'Manga, açúcar, limão, pectina e cardamomo.',
    galeria: [
      foto('geleia-manga-cardamomo-gengibre', 'frente-padrao', 'Pote aberto de geleia de manga com cardamomo numa bancada clara, entre mangas cortadas e sementes de cardamomo'),
    ],
  },
  {
    ...geleia,
    slug: 'mexirica',
    nome: 'Geleia Artesanal de Mexirica',
    grupo: 'classicas',
    corSabor: 'marmelada',
    sabor: 'Mexirica',
    descricaoCurta: 'Boa com queijo canastra, com pão e com sorvete de creme.',
    harmonizacoes: [
      'Queijos canastra, brie, camembert e gorgonzola',
      'Pães',
      'Sorvete de creme e bolos amanteigados',
    ],
    ingredientes: 'Mexirica, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-mexirica', 'frente-padrao', 'Pote aberto de geleia de mexirica numa bancada clara, entre mexiricas inteiras e descascadas'),
    ],
    sazonal: true,
  },
  {
    ...geleia,
    slug: 'laranja-baia-casquinhas',
    nome: 'Geleia de Laranja Baía com Casquinhas',
    grupo: 'classicas',
    corSabor: 'marmelada',
    sabor: 'Laranja baía',
    descricaoCurta: 'Laranja baía com as casquinhas. Para a torrada e para os queijos mais fortes.',
    harmonizacoes: [
      'Torradas e pão de fermentação natural',
      'Queijos maturados, como parmesão e gruyère',
      'Recheio de bolos e tortas',
      'Chá e café da tarde',
    ],
    ingredientes: 'Laranja baía com as casquinhas, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-laranja-baia-casquinhas', 'frente-padrao', 'Pote aberto de geleia de laranja baía com casquinhas numa bancada clara, entre laranjas inteiras, gomos e tiras de casca'),
    ],
  },
  {
    ...geleia,
    slug: 'damasco-laranja',
    nome: 'Geleia de Damasco com Laranja',
    grupo: 'classicas',
    corSabor: 'marmelada',
    sabor: 'Damasco e laranja',
    descricaoCurta: 'Damasco com laranja. Boa com queijos macios e com a tábua de frios.',
    harmonizacoes: [
      'Queijo brie e camembert',
      'Tábua de frios, com presunto cru',
      'Pães e croissant',
      'Frango e lombo assados',
    ],
    ingredientes: 'Damasco, laranja, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-damasco-laranja', 'frente-padrao', 'Pote aberto de geleia de damasco com laranja numa bancada clara, entre damascos e uma laranja cortada'),
    ],
  },
  {
    ...geleia,
    slug: 'abacaxi',
    nome: 'Geleia Artesanal de Abacaxi',
    grupo: 'classicas',
    corSabor: 'mel',
    sabor: 'Abacaxi',
    descricaoCurta: 'Abacaxi para o pão, o bolo e o queijo branco.',
    harmonizacoes: [
      'Torradas e pão de forma',
      'Queijo minas e cream cheese',
      'Bolo de fubá e bolo simples',
      'Iogurte e sorvete de creme',
      'Presunto e lombo',
    ],
    ingredientes: 'Abacaxi, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-abacaxi', 'frente-padrao', 'Pote aberto de geleia de abacaxi numa bancada clara, entre um abacaxi inteiro e fatias de abacaxi'),
    ],
  },
  {
    ...geleia,
    slug: 'amora',
    nome: 'Geleia Artesanal de Amora',
    grupo: 'classicas',
    corSabor: 'cereja',
    sabor: 'Amora',
    descricaoCurta: 'Amora, só na época da fruta. Do pão à sobremesa.',
    harmonizacoes: [
      'Pães e torradas',
      'Queijo brie e queijo de cabra',
      'Cheesecake e panqueca',
      'Iogurte natural',
    ],
    ingredientes: 'Amora, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-amora', 'frente-padrao', 'Pote aberto de geleia de amora numa bancada clara, entre amoras e folhas'),
    ],
    sazonal: true,
  },
  {
    ...geleia,
    slug: 'goiaba',
    nome: 'Geleia Artesanal de Goiaba',
    grupo: 'classicas',
    corSabor: 'cereja',
    sabor: 'Goiaba',
    descricaoCurta: 'Goiaba, só na época da fruta. Com queijo, vira Romeu e Julieta.',
    harmonizacoes: [
      'Queijo minas, o Romeu e Julieta',
      'Queijo canastra e requeijão',
      'Torradas e bolo de fubá',
      'Sorvete de creme',
    ],
    ingredientes: 'Goiaba, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-goiaba', 'frente-padrao', 'Pote aberto de geleia de goiaba numa bancada clara, entre goiabas inteiras e cortadas'),
    ],
    sazonal: true,
  },
  {
    ...geleia,
    slug: 'pessego',
    nome: 'Geleia Artesanal de Pêssego',
    grupo: 'classicas',
    corSabor: 'ambar',
    sabor: 'Pêssego',
    descricaoCurta: 'Pêssego, só na época da fruta. Para o café da manhã e a sobremesa.',
    harmonizacoes: [
      'Pães e torradas',
      'Queijo brie e cream cheese',
      'Iogurte, granola e sorvete',
      'Lombo de porco assado',
    ],
    ingredientes: 'Pêssego, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-pessego', 'frente-padrao', 'Pote aberto de geleia de pêssego numa bancada clara, entre pêssegos inteiros e cortados'),
    ],
    sazonal: true,
  },
  {
    ...geleia,
    slug: 'pimenta-agridoce',
    nome: 'Geleia Artesanal de Pimenta Agridoce',
    grupo: 'surpreender',
    corSabor: 'paprica',
    sabor: 'Pimenta',
    descricaoCurta: 'Doce com pimenta, para levar à mesa do churrasco.',
    harmonizacoes: ['Churrasco', 'Frango grelhado', 'Torresmo'],
    ingredientes: 'Pimenta, açúcar, limão e pectina.',
    galeria: [
      foto('geleia-pimenta-agridoce', 'frente-padrao', 'Pote aberto de geleia de pimenta agridoce numa bancada clara, entre pimentas vermelhas inteiras e picadas'),
    ],
  },
  {
    ...geleia,
    slug: 'limao-siciliano-pimenta',
    nome: 'Geleia de Limão Siciliano, Pimenta e Tomilho',
    grupo: 'surpreender',
    corSabor: 'citrico',
    sabor: 'Limão siciliano',
    descricaoCurta: 'Limão-siciliano, pimenta e tomilho, para a tábua de frios.',
    harmonizacoes: [
      'Tábuas de frios e embutidos',
      'Queijos finos e cremosos',
      'Carnes grelhadas e assadas',
      'Peixes',
    ],
    ingredientes: 'Limão-siciliano, açúcar, pectina, pimenta e tomilho.',
    galeria: [
      foto('geleia-limao-siciliano-pimenta', 'frente-padrao', 'Pote aberto de geleia de limão-siciliano com pimenta e tomilho numa bancada clara, entre limões-sicilianos, pimentas vermelhas e tomilho'),
    ],
  },
  {
    ...geleia,
    slug: 'abacaxi-pimenta',
    nome: 'Geleia de Abacaxi com Pimenta',
    grupo: 'surpreender',
    corSabor: 'paprica',
    sabor: 'Abacaxi e pimenta',
    descricaoCurta: 'Abacaxi com pimenta, para queijos e churrasco.',
    harmonizacoes: [
      'Queijos intensos ou cremosos',
      'Carnes e churrasco',
      'Carne de porco, frango e bife de chorizo',
    ],
    ingredientes: 'Abacaxi, açúcar, limão, pectina e pimenta.',
    galeria: [
      foto('geleia-abacaxi-pimenta', 'frente-padrao', 'Pote aberto de geleia de abacaxi com pimenta numa bancada clara, entre pedaços de abacaxi e pimentas vermelhas'),
    ],
  },
  {
    ...geleia,
    slug: 'abacaxi-hortela',
    nome: 'Geleia de Abacaxi com Hortelã',
    grupo: 'surpreender',
    corSabor: 'mel',
    sabor: 'Abacaxi e hortelã',
    descricaoCurta: 'Abacaxi com hortelã, um sabor fresco para queijos e carnes grelhadas.',
    harmonizacoes: [
      'Queijos frescos, como minas e ricota',
      'Carne de porco e frango grelhados',
      'Iogurte e sorvete de creme',
      'Torradas',
    ],
    ingredientes: 'Abacaxi, açúcar, limão, pectina e hortelã.',
    galeria: [
      foto('geleia-abacaxi-hortela', 'frente-padrao', 'Pote aberto de geleia de abacaxi com hortelã numa bancada clara, entre pedaços de abacaxi e folhas de hortelã'),
    ],
  },
  {
    ...geleia,
    slug: 'peras-ao-vinho',
    nome: 'Geleia de Peras ao Vinho',
    grupo: 'surpreender',
    corSabor: 'cereja',
    sabor: 'Pera e vinho',
    descricaoCurta: 'Pera com vinho bordô, para queijos azuis e maturados.',
    harmonizacoes: ['Queijos de mofo, azuis ou maturados', 'Cream cheese', 'Carne de cordeiro e de porco'],
    ingredientes: 'Pera, açúcar, limão, pectina e vinho bordô.',
    galeria: [
      foto('geleia-peras-ao-vinho', 'frente-padrao', 'Pote aberto de geleia de peras ao vinho numa bancada clara, entre peras e uma taça de vinho tinto'),
    ],
  },
  {
    ...geleia,
    slug: 'laranja-gengibre',
    nome: 'Geleia de Laranja com Gengibre',
    grupo: 'surpreender',
    corSabor: 'ambar',
    sabor: 'Laranja e gengibre',
    descricaoCurta: 'Perfeita para um queijo mais forte, como parmesão.',
    harmonizacoes: [
      'Queijo branco, de mofo ou mais intenso, como parmesão',
      'Carne de porco e frango',
      'Pães, torradas e croissant',
    ],
    ingredientes: 'Laranja, açúcar, limão, pectina e gengibre.',
    galeria: [
      foto('geleia-laranja-gengibre', 'frente-padrao', 'Pote aberto de geleia de laranja com gengibre numa bancada clara, entre laranjas, gomos e gengibre'),
    ],
  },
  {
    ...geleia,
    slug: 'frutas-vermelhas-xilitol',
    nome: 'Geleia de Frutas Vermelhas com Xilitol',
    grupo: 'xilitol',
    corSabor: 'cereja',
    sabor: 'Frutas vermelhas',
    descricaoCurta: 'A geleia de frutas vermelhas, adoçada com xilitol.',
    harmonizacoes: [
      'Pães e torradas',
      'Queijos brie e camembert',
      'Iogurte natural',
    ],
    galeria: [],
    aConfirmar: 'preço da versão com xilitol',
  },
  {
    ...geleia,
    slug: 'damasco-laranja-xilitol',
    nome: 'Geleia de Damasco com Laranja com Xilitol',
    grupo: 'xilitol',
    corSabor: 'marmelada',
    sabor: 'Damasco e laranja',
    descricaoCurta: 'A geleia de damasco com laranja, adoçada com xilitol.',
    harmonizacoes: [
      'Queijo brie e camembert',
      'Pães e croissant',
      'Iogurte natural',
    ],
    galeria: [],
    aConfirmar: 'preço da versão com xilitol',
  },
  {
    slug: 'caponata-berinjela',
    nome: 'Caponata de Berinjela',
    familia: 'antepasto',
    corSabor: 'alecrim',
    sabor: 'Antepasto',
    descricaoCurta: 'Berinjela, pimentões, azeitonas e alcaparras no azeite.',
    harmonizacoes: [
      'Pão italiano e torradas',
      'Bruschetta',
      'Massas',
      'Tábua de frios e queijos',
      'Carnes grelhadas',
    ],
    ingredientes:
      'Berinjela, pimentão vermelho, pimentão amarelo, cebola, alho, alcaparras, azeitonas, azeite, sal, pimenta calabresa e cheiro-verde.',
    validade: '60 dias fechada, fora da geladeira.',
    conservacao: 'Depois de aberta, 30 dias na geladeira.',
    galeria: [
      foto('caponata-berinjela', 'frente-legumes', 'Pote de caponata de berinjela ao lado de legumes'),
    ],
    tamanhos: [{ pesoG: 200, precoCentavos: 2800 }],
  },
];

export const produtosDeExemplo: Produto[] = produtos.map((produto) => {
  const galeria = produto.galeria.filter((f): f is Foto => f !== null);
  return { ...produto, galeria, foto: galeria[0] ?? null };
});
