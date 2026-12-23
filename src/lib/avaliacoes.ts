// Avaliações da loja: regras, leitura e resumo. As frases prontas e as regras
// valem no navegador (para avisar na hora) e no servidor (que é quem decide).
// Tabela em supabase/005_avaliacoes.sql e
// foto em supabase/009_fotos_avaliacoes.sql.

export const FRASES_PRONTAS = [
  'Adorei!',
  'Produto de ótima qualidade',
  'Sabor delicioso',
  'Entrega muito boa',
  'Ótimo atendimento',
  'Embalagem caprichada',
] as const;

export const LIMITE_DO_COMENTARIO = 400;
export const TAG_DAS_AVALIACOES = 'avaliacoes';

export type DadosDaAvaliacao = {
  nome: string;
  telefone: string;
  estrelas: number;
  frases: string[];
  comentario: string;
};

export type ErrosDaAvaliacao = Partial<Record<'nome' | 'telefone' | 'estrelas' | 'comentario' | 'foto', string>>;

/** O que aparece no site: nunca o telefone. */
export type AvaliacaoPublica = {
  id: string;
  nome: string;
  estrelas: number;
  frases: string[];
  comentario: string | null;
  /** Nome do arquivo da foto, quando houver. */
  foto: string | null;
  data: string;
};

export type ResumoDasAvaliacoes = { media: number; total: number; lista: AvaliacaoPublica[] };

const soDigitos = (valor: string) => valor.replace(/\D/g, '');

/** Nome e inicial do sobrenome: "Maria Souza" vira "Maria S.". */
export function nomeParaExibir(nome: string): string {
  const [primeiro = '', ...resto] = nome.trim().split(/\s+/);
  const ultimo = resto.at(-1);
  return ultimo ? `${primeiro} ${ultimo[0].toUpperCase()}.` : primeiro;
}

/*
 * Endereço de site é quase sempre propaganda: não passa. Depois de ".com",
 * ".site" e parecidos, uma palavra solta é só falta de espaço depois do ponto
 * ("Adorei.com certeza volto"), e passa.
 */
const TEM_LINK =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(net|org|br|io|xyz)\b|\b[a-z0-9-]+\.(com|info|site|online|shop)(\/|(?![\p{L}\p{N}])(?!\s+\p{L})))/iu;

export function validarAvaliacao(dados: DadosDaAvaliacao): ErrosDaAvaliacao {
  // Na ordem do formulário: o foco vai para o primeiro campo com erro.
  const erros: ErrosDaAvaliacao = {};
  if (!Number.isInteger(dados.estrelas) || dados.estrelas < 1 || dados.estrelas > 5)
    erros.estrelas = 'Escolha de 1 a 5 estrelas.';
  const comentario = dados.comentario.trim();
  if (comentario.length > LIMITE_DO_COMENTARIO) erros.comentario = `Escreva até ${LIMITE_DO_COMENTARIO} letras.`;
  else if (TEM_LINK.test(comentario)) erros.comentario = 'Tire o endereço de site do comentário.';
  const nome = dados.nome.trim();
  if (nome.length < 2 || nome.length > 60 || !/\p{L}/u.test(nome)) erros.nome = 'Preencha o seu nome.';
  else if (TEM_LINK.test(nome)) erros.nome = 'Use só o seu nome, sem endereço de site.';
  const telefone = soDigitos(dados.telefone);
  if (telefone.length < 10 || telefone.length > 11) erros.telefone = 'Confira o telefone. Ele precisa ter o DDD e o número.';
  return erros;
}

/** Deixa só as frases da lista, sem repetir. */
export const frasesValidas = (frases: unknown): string[] =>
  Array.isArray(frases)
    ? [...new Set(frases.filter((f): f is string => (FRASES_PRONTAS as readonly string[]).includes(f as string)))]
    : [];

/** Média e lista pública, a partir das linhas do banco. */
export function resumir(linhas: LinhaDaAvaliacao[]): ResumoDasAvaliacoes {
  const lista = linhas.map((l) => ({
    id: l.id,
    nome: nomeParaExibir(l.nome),
    estrelas: l.estrelas,
    frases: l.frases ?? [],
    comentario: l.comentario,
    foto: l.foto ?? null,
    data: l.criada_em,
  }));
  const total = lista.length;
  const media = total ? lista.reduce((soma, a) => soma + a.estrelas, 0) / total : 0;
  return { media, total, lista };
}

export type LinhaDaAvaliacao = {
  id: string;
  nome: string;
  estrelas: number;
  frases: string[] | null;
  comentario: string | null;
  /** Falta quando o 009_fotos_avaliacoes.sql ainda não rodou. */
  foto?: string | null;
  criada_em: string;
};
