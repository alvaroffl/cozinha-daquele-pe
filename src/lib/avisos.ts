// Quem recebe cada e-mail do pedido, e a garantia de que cada um sai uma vez só.
// As colunas email_*_em vêm de supabase/006_emails.sql e 007_entregas.sql.

import { emailLigado, enviarEmail, type Mensagem } from '@/lib/email';
import {
  emailDeAcesso,
  emailDeAtencao,
  emailDeAvaliacaoNova,
  emailDeChegada,
  emailDeConfirmacao,
  emailDeEnvio,
  emailDePedidoNovo,
  emailPerguntandoSeChegou,
  type AvaliacaoParaEmail,
  type PedidoParaEmail,
} from '@/lib/emails-do-pedido';
import { dentroDoLimite } from '@/lib/limite-de-tentativas';
import { linkDaAvaliacao } from '@/lib/link-da-avaliacao';
import { linkDaEntrega } from '@/lib/link-da-entrega';
import { atualizar, atualizarERetornar } from '@/lib/supabase';
import { VENDEDORA } from '@/lib/vendedora';

const CAMPOS =
  'codigo,cliente_nome,cliente_email,cliente_celular,cliente_cpf,endereco,entrega_tipo,entrega_servico,entrega_prazo_dias,' +
  'subtotal_centavos,frete_centavos,cupom,desconto_centavos,total_centavos,rastreio,' +
  'itens_pedido(nome_produto,peso_g,quantidade,preco_unitario_centavos)';

const site = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/** Para onde vão os avisos de pedido novo (specs/loja.md, seção 9). */
const emailDaVendedora = () => process.env.EMAIL_VENDEDORA || VENDEDORA.email;

/**
 * Marca o envio no banco antes de mandar (quem marcar primeiro manda, então não
 * sai em dobro) e desmarca se falhar, para uma próxima tentativa. `condicao` é
 * um filtro do PostgREST: o e-mail só sai se o pedido bater com ele.
 */
async function enviarUmaVez(
  codigo: string,
  coluna:
    | 'email_vendedora_pago_em'
    | 'email_cliente_pago_em'
    | 'email_cliente_envio_em'
    | 'email_cliente_entrega_em'
    | 'email_vendedora_chegou_em',
  condicao: string,
  montar: (pedido: PedidoParaEmail) => Mensagem,
): Promise<void> {
  const [pedido] = await atualizarERetornar<PedidoParaEmail>(
    'pedidos',
    `codigo=eq.${codigo}&${coluna}=is.null&${condicao}&select=${CAMPOS}`,
    { [coluna]: new Date().toISOString() },
  );
  if (!pedido) return;
  try {
    await enviarEmail(montar(pedido));
  } catch (erro) {
    await atualizar('pedidos', `codigo=eq.${codigo}`, { [coluna]: null }).catch(() => {});
    // Só o código do pedido vai para o registro: nada de endereço nem e-mail.
    console.error(`E-mail do pedido ${codigo} não saiu (${coluna}): ${(erro as Error).name}.`);
    throw erro;
  }
}

/** Pagamento aprovado: avisa a Rosangela e quem comprou. Pode ser chamada de novo sem repetir. */
export async function avisarPagamento(codigo: string): Promise<void> {
  if (!emailLigado()) return;
  const pago = 'situacao=in.(pago,em_preparo,enviado,entregue)';
  const resultados = await Promise.allSettled([
    enviarUmaVez(codigo, 'email_vendedora_pago_em', pago, (p) =>
      emailDePedidoNovo(p, emailDaVendedora(), linkDaEntrega(codigo, site())),
    ),
    enviarUmaVez(codigo, 'email_cliente_pago_em', pago, (p) => emailDeConfirmacao(p, site())),
  ]);
  const falha = resultados.find((r) => r.status === 'rejected');
  if (falha) throw new Error('Um dos e-mails do pagamento não saiu.');
}

/**
 * Pedido marcado como enviado: manda o código de rastreio para quem comprou.
 * Envio por transportadora espera o código; a entrega própria não precisa dele.
 */
export async function avisarEnvio(codigo: string): Promise<void> {
  if (!emailLigado()) return;
  await enviarUmaVez(
    codigo,
    'email_cliente_envio_em',
    'situacao=eq.enviado&or=(entrega_tipo.eq.local,rastreio.neq.)',
    (p) => emailDeEnvio(p, site()),
  );
}

/** Pedido entregue, pelo rastreio ou pelo botão da Rosangela: avisa quem comprou. */
export async function avisarEntrega(codigo: string): Promise<void> {
  if (!emailLigado()) return;
  await enviarUmaVez(codigo, 'email_cliente_entrega_em', 'situacao=eq.entregue', (p) => emailDeChegada(p, site()));
}

/** O rastreio não confirmou a chegada no prazo: pergunta à Rosangela, uma vez. */
export async function perguntarSeChegou(codigo: string): Promise<void> {
  if (!emailLigado()) return;
  await enviarUmaVez(codigo, 'email_vendedora_chegou_em', 'situacao=eq.enviado', (p) =>
    emailPerguntandoSeChegou(p, emailDaVendedora(), linkDaEntrega(codigo, site())),
  );
}

/** O código de entrada, sempre para o e-mail da vendedora. Falha vira exceção. */
export async function enviarCodigoDeAcesso(numero: string): Promise<void> {
  await enviarEmail(emailDeAcesso(numero, emailDaVendedora()));
}

/** Pagamento estranho (em dobro, valor diferente, pedido cancelado). Tenta uma vez. */
export async function alertarVendedora(codigo: string, motivo: string): Promise<void> {
  if (!emailLigado()) return;
  await enviarEmail(emailDeAtencao(codigo, motivo, emailDaVendedora()));
}

/**
 * Avaliação nova, para a Rosangela publicar. Com muitas no mesmo dia (robôs), os
 * e-mails param, para não gastar a cota da caixa que avisa dos pedidos.
 */
export async function avisarAvaliacao(avaliacao: AvaliacaoParaEmail & { id: string }): Promise<void> {
  if (!emailLigado()) throw new Error('E-mail não configurado.');
  if (!dentroDoLimite('avaliacao-email:todos', 30, 24 * 60 * 60 * 1000)) throw new Error('Limite diário.');
  await enviarEmail(emailDeAvaliacaoNova(avaliacao, emailDaVendedora(), linkDaAvaliacao(avaliacao.id, site())));
}
