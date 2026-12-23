'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  conferirCodigo,
  COOKIE_DA_SESSAO,
  COOKIE_DO_DESAFIO,
  novaSessao,
  novoDesafio,
  opcoesDoCookie,
  sessaoValida,
  VALIDADE_DA_SESSAO_MS,
  VALIDADE_DO_CODIGO_MS,
} from '@/lib/acesso';
import { enviarCodigoDeAcesso } from '@/lib/avisos';
import { lerRastreio, marcarDespachado, marcarEntregue } from '@/lib/entregas';
import { dentroDoLimite, ipDaRequisicao } from '@/lib/limite-de-tentativas';
import { chaveValida } from '@/lib/link-da-entrega';

type Acao = (codigo: string) => Promise<string | void>;

/**
 * Confere a chave de novo no servidor e volta para a página, com o aviso se algo
 * falhar. Quem mexe no pedido (`exigeEntrada`) precisa também ter entrado.
 */
async function executar(formulario: FormData, acao: Acao, exigeEntrada = true): Promise<never> {
  const codigo = String(formulario.get('codigo') ?? '');
  const chave = String(formulario.get('chave') ?? '');
  if (!/^[A-Z2-9]{8}$/.test(codigo) || !chaveValida(codigo, chave)) redirect('/');

  let erro: string | void;
  if (!dentroDoLimite(`entrega:${await ipDaRequisicao()}`, 30, 10 * 60 * 1000)) erro = 'espere';
  else if (exigeEntrada && !sessaoValida((await cookies()).get(COOKIE_DA_SESSAO)?.value)) erro = 'entrada';
  else {
    try {
      erro = await acao(codigo);
    } catch {
      erro = 'falhou';
    }
  }
  // O número muda a cada toque: sem ele, o Next reaproveitaria a tela antiga em vez de buscar a nova.
  const aviso = erro ? `&erro=${erro}` : '';
  redirect(`/entrega/${codigo}?chave=${encodeURIComponent(chave)}${aviso}&vez=${Date.now()}#pedido`);
}

/** Manda um código novo para o e-mail da Rosangela, nunca para outro endereço. */
export async function pedirCodigo(formulario: FormData) {
  await executar(
    formulario,
    async () => {
      const hora = 60 * 60 * 1000;
      // Primeiro por aparelho, depois no total: um robô não gasta a cota dela.
      if (
        !dentroDoLimite(`acesso:${await ipDaRequisicao()}`, 3, hora / 4) ||
        !dentroDoLimite('acesso-hora:todos', 6, hora) ||
        !dentroDoLimite('acesso-dia:todos', 20, 24 * hora)
      ) {
        return 'espere';
      }
      const { codigo, desafio } = novoDesafio();
      await enviarCodigoDeAcesso(codigo);
      (await cookies()).set(COOKIE_DO_DESAFIO, desafio, opcoesDoCookie(VALIDADE_DO_CODIGO_MS));
    },
    false,
  );
}

export async function entrar(formulario: FormData) {
  await executar(
    formulario,
    async () => {
      const guardados = await cookies();
      const resultado = conferirCodigo(
        guardados.get(COOKIE_DO_DESAFIO)?.value ?? '',
        String(formulario.get('numero') ?? ''),
      );
      if (resultado === 'errado') return 'numero';
      guardados.delete(COOKIE_DO_DESAFIO);
      if (resultado === 'vencido') return 'vencido';
      guardados.set(COOKIE_DA_SESSAO, novaSessao(), opcoesDoCookie(VALIDADE_DA_SESSAO_MS));
    },
    false,
  );
}

export async function sair(formulario: FormData) {
  await executar(
    formulario,
    async () => {
      (await cookies()).delete(COOKIE_DA_SESSAO);
    },
    false,
  );
}

export async function despachar(formulario: FormData) {
  await executar(formulario, async (codigo) => {
    const rastreio = lerRastreio(formulario.get('rastreio'));
    if (!rastreio) return 'codigo';
    await marcarDespachado(codigo, rastreio);
  });
}

export async function entregar(formulario: FormData) {
  await executar(formulario, async (codigo) => {
    if (formulario.get('certeza') !== 'sim') return 'certeza';
    await marcarEntregue(codigo);
  });
}
