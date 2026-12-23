// Confere e grava uma avaliação. Chamada por src/app/api/avaliacoes/route.ts.

import {
  frasesValidas,
  validarAvaliacao,
  type DadosDaAvaliacao,
  type ErrosDaAvaliacao,
} from '@/lib/avaliacoes';
import { avisarAvaliacao } from '@/lib/avisos';
import { BALDE_DAS_FOTOS, semDadosEscondidos, TAMANHO_MAXIMO_DA_FOTO } from '@/lib/foto-da-avaliacao';
import { dentroDoLimite } from '@/lib/limite-de-tentativas';
import { apagarArquivo, bancoLigado, guardarArquivo, inserir } from '@/lib/supabase';

export type ResultadoDaAvaliacao = { ok: true } | { ok: false; erros: ErrosDaAvaliacao; mensagem?: string };

const TEMPO_MINIMO_MS = 2000;

const texto = (valor: unknown, maximo: number) => (typeof valor === 'string' ? valor.slice(0, maximo) : '');

const FOTO_RECUSADA: ResultadoDaAvaliacao = {
  ok: false,
  erros: { foto: 'Essa foto não serviu. Escolha outra.' },
};

/** A foto do envio, já conferida. `null`: sem foto. `false`: veio algo que não é uma foto aceita. */
async function lerFoto(arquivo: FormDataEntryValue | null): Promise<ArrayBuffer | null | false> {
  if (!arquivo) return null;
  if (typeof arquivo === 'string' || arquivo.size > TAMANHO_MAXIMO_DA_FOTO) return false;
  const limpa = semDadosEscondidos(new Uint8Array(await arquivo.arrayBuffer()));
  return limpa ? limpa.buffer : false;
}

/**
 * Grava uma avaliação, ainda fora do site, e avisa a Rosangela, que publica pelo
 * botão do e-mail. Nada do que vem do navegador é confiável: tudo é conferido de
 * novo aqui. Robôs são freados pelo campo escondido ("site"), por um tempo
 * mínimo de preenchimento e pelo limite de envios por IP.
 */
export async function receberAvaliacao(
  entrada: unknown,
  arquivo: FormDataEntryValue | null,
  ip: string,
): Promise<ResultadoDaAvaliacao> {
  const bruto = typeof entrada === 'object' && entrada !== null ? (entrada as Record<string, unknown>) : {};

  // Campo que pessoas não veem. Preenchido, é robô: finge que deu certo.
  if (texto(bruto.armadilha, 200)) return { ok: true };

  const dados: DadosDaAvaliacao = {
    nome: texto(bruto.nome, 80),
    telefone: texto(bruto.telefone, 30),
    estrelas: Number(bruto.estrelas),
    frases: frasesValidas(bruto.frases),
    comentario: texto(bruto.comentario, 2000),
  };
  const erros = validarAvaliacao(dados);
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const foto = await lerFoto(arquivo);
  if (foto === false) return FOTO_RECUSADA;

  // Rápido demais para uma pessoa. Avisa em vez de descartar calado.
  if (!(Number(bruto.tempoMs) >= TEMPO_MINIMO_MS)) {
    return { ok: false, erros: {}, mensagem: 'Confira as suas respostas e toque em enviar de novo.' };
  }

  if (!bancoLigado()) {
    return { ok: false, erros: {}, mensagem: 'As avaliações estão fora do ar agora. Tente de novo mais tarde.' };
  }

  if (!dentroDoLimite(`avaliacao:${ip}`, 3, 60 * 60 * 1000)) {
    return { ok: false, erros: {}, mensagem: 'Recebemos várias avaliações deste aparelho. Tente de novo mais tarde.' };
  }

  let nomeDaFoto: string | null = null;
  if (foto) {
    try {
      const nomeNovo = `${crypto.randomUUID()}.jpg`;
      await guardarArquivo(BALDE_DAS_FOTOS, nomeNovo, foto, 'image/jpeg');
      nomeDaFoto = nomeNovo;
    } catch {
      return {
        ok: false,
        erros: { foto: 'Não deu para enviar a foto agora. Tente de novo ou envie sem ela.' },
      };
    }
  }

  const id = crypto.randomUUID();
  const nome = dados.nome.trim().replace(/\s+/g, ' ');
  const telefone = dados.telefone.replace(/\D/g, '');
  const comentario = dados.comentario.trim() || null;
  try {
    await inserir('avaliacoes', {
      id,
      visivel: false,
      nome,
      telefone,
      estrelas: dados.estrelas,
      frases: dados.frases,
      comentario,
      // A coluna só entra quando há foto: sem o 009, a avaliação sem foto continua funcionando.
      ...(nomeDaFoto ? { foto: nomeDaFoto } : {}),
    });
  } catch {
    // Sem a avaliação, a foto não pode ficar sobrando no banco.
    if (nomeDaFoto) await apagarArquivo(BALDE_DAS_FOTOS, nomeDaFoto).catch(() => {});
    return { ok: false, erros: {}, mensagem: 'Não deu para salvar a sua avaliação agora. Tente de novo em instantes.' };
  }

  // A avaliação já está guardada: um e-mail que falha não vira erro para a cliente.
  await avisarAvaliacao({ ...dados, id, nome, telefone, comentario, temFoto: nomeDaFoto !== null }).catch((erro) =>
    console.error(`E-mail da avaliação ${id} não saiu: ${(erro as Error).name}. Ela espera na tabela avaliacoes.`),
  );
  return { ok: true };
}
