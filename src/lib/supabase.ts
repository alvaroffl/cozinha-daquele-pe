// Acesso ao banco (Supabase) pela API REST, sem biblioteca. Só roda no
// servidor: a chave secreta nunca vai para o navegador (specs/loja.md, seção 8).
// As tabelas e funções estão em supabase/001_loja.sql.

const TEMPO_MAXIMO_MS = 8000;

/** Liga quando existem a URL e a chave secreta no ambiente. */
export const bancoLigado = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

export class ErroDoBanco extends Error {
  constructor(
    message: string,
    /** Mensagem de erro do Postgres (ex.: 'esgotado'), quando houver. */
    readonly codigo?: string,
    /** Detalhe do erro do Postgres (ex.: 'laranja/250'). */
    readonly detalhe?: string,
  ) {
    super(message);
    this.name = 'ErroDoBanco';
  }
}

type Opcoes = {
  method?: 'GET' | 'POST' | 'PATCH';
  corpo?: unknown;
  /** Segundos de cache para leituras. Sem valor, sempre busca de novo. */
  revalidar?: number;
  /** Etiquetas do cache, para limpar a leitura depois de uma gravação. */
  etiquetas?: string[];
  /** Pede ao banco para não devolver a linha gravada. */
  semRetorno?: boolean;
  /** Pede ao banco para devolver as linhas alteradas. */
  comRetorno?: boolean;
};

async function chamar<T>(
  caminho: string,
  { method = 'GET', corpo, revalidar, etiquetas, semRetorno, comRetorno }: Opcoes = {},
): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new ErroDoBanco('Banco não configurado.');

  let resposta: Response;
  try {
    resposta = await fetch(`${url.replace(/\/$/, '')}/rest/v1/${caminho}`, {
      method,
      headers: {
        apikey: chave,
        Authorization: `Bearer ${chave}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(semRetorno ? { Prefer: 'return=minimal' } : {}),
        ...(comRetorno ? { Prefer: 'return=representation' } : {}),
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
      ...(revalidar === undefined
        ? { cache: 'no-store' as const }
        : { next: { revalidate: revalidar, tags: etiquetas } }),
    });
  } catch {
    throw new ErroDoBanco('Banco fora do ar ou lento demais.');
  }

  if (!resposta.ok) {
    let codigo: string | undefined;
    let detalhe: string | undefined;
    try {
      const erro = (await resposta.json()) as { message?: string; details?: string };
      codigo = erro.message;
      detalhe = erro.details ?? undefined;
    } catch {
      // Corpo sem JSON: fica só o código HTTP.
    }
    // Só o código do erro vai para o registro: nada de dados de clientes.
    console.error(`Supabase: ${method} ${caminho.split('?')[0]} → HTTP ${resposta.status}`);
    throw new ErroDoBanco(`HTTP ${resposta.status}`, codigo, detalhe);
  }

  if (resposta.status === 204 || resposta.status === 201) return undefined as T;
  return (await resposta.json()) as T;
}

/** Lê uma tabela. `filtro` segue a sintaxe do PostgREST (ex.: 'select=*&codigo=eq.ABC'). */
export const ler = <T>(tabela: string, filtro: string, revalidar?: number, etiquetas?: string[]) =>
  chamar<T>(`${tabela}?${filtro}`, { revalidar, etiquetas });

/** Grava uma linha nova, sem pedir nada de volta. */
export const inserir = (tabela: string, dados: Record<string, unknown>) =>
  chamar<void>(tabela, { method: 'POST', corpo: dados, semRetorno: true });

/** Chama uma função do banco (supabase/001_loja.sql). */
export const funcao = <T>(nome: string, argumentos: Record<string, unknown>) =>
  chamar<T>(`rpc/${nome}`, { method: 'POST', corpo: argumentos });

/** Atualiza as linhas que batem com o filtro e devolve as que mudaram (vazio: nenhuma bateu). */
export const atualizarERetornar = <T>(tabela: string, filtro: string, dados: Record<string, unknown>) =>
  chamar<T[]>(`${tabela}?${filtro}`, { method: 'PATCH', corpo: dados, comRetorno: true });

/** Atualiza linhas que batem com o filtro. */
export const atualizar = (tabela: string, filtro: string, dados: Record<string, unknown>) =>
  chamar<void>(`${tabela}?${filtro}`, { method: 'PATCH', corpo: dados });

/** Arquivos no Storage (balde privado: só o servidor, com a chave secreta). */
async function arquivo(caminho: string, init: RequestInit): Promise<Response> {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new ErroDoBanco('Banco não configurado.');

  let resposta: Response;
  try {
    resposta = await fetch(`${url.replace(/\/$/, '')}/storage/v1/object/${caminho}`, {
      ...init,
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, ...init.headers },
      signal: AbortSignal.timeout(TEMPO_MAXIMO_MS),
      cache: 'no-store',
    });
  } catch {
    throw new ErroDoBanco('Banco fora do ar ou lento demais.');
  }
  if (!resposta.ok) {
    console.error(`Supabase: ${init.method ?? 'GET'} arquivo → HTTP ${resposta.status}`);
    throw new ErroDoBanco(`HTTP ${resposta.status}`);
  }
  return resposta;
}

export const guardarArquivo = async (balde: string, nome: string, conteudo: ArrayBuffer, tipo: string) => {
  await arquivo(`${balde}/${nome}`, { method: 'POST', headers: { 'Content-Type': tipo }, body: conteudo });
};

export const baixarArquivo = (balde: string, nome: string) => arquivo(`${balde}/${nome}`, {});

export const apagarArquivo = async (balde: string, nome: string) => {
  await arquivo(`${balde}/${nome}`, { method: 'DELETE' });
};
