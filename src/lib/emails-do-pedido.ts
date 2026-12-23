// O texto dos e-mails do pedido (specs/conteudo.md, seção 12). Tudo o que veio
// da cliente passa por `escapar` antes de entrar no HTML. O CPF vai só no e-mail
// da Rosangela (para a etiqueta de envio), nunca no e-mail da cliente.

import { formatarReais } from '@/lib/dinheiro';
import type { Mensagem } from '@/lib/email';
import { linkDeRastreio } from '@/lib/rastreio';
import { COMO_RETIRAR, LUGAR_DA_RETIRADA } from '@/lib/retirada';
import { formatarCelular, formatarCpf } from '@/lib/validacao';
import { VENDEDORA } from '@/lib/vendedora';

export type PedidoParaEmail = {
  codigo: string;
  cliente_nome: string;
  cliente_email: string;
  cliente_celular: string;
  cliente_cpf: string;
  endereco: {
    cep?: string;
    rua?: string;
    numero?: string;
    complemento?: string;
    bairro?: string;
    cidade?: string;
    uf?: string;
  };
  entrega_tipo: 'combinar' | 'retirada' | 'local' | 'envio';
  entrega_servico: string | null;
  entrega_prazo_dias: number | null;
  subtotal_centavos: number;
  frete_centavos: number;
  /** Cupom usado e quanto ele tirou do subtotal (supabase/010_cupom.sql). */
  cupom?: string | null;
  desconto_centavos?: number | null;
  total_centavos: number;
  rastreio: string | null;
  itens_pedido: { nome_produto: string; peso_g: number; quantidade: number; preco_unitario_centavos: number }[];
};

const CORES = { fundo: '#f6ebd9', cartao: '#fbf6ec', texto: '#4a3426', suave: '#6e5443', botao: '#55704f', borda: '#d9c3a3' };

export const escapar = (valor: string) =>
  valor.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0];

const linkDoWhatsApp = (numero: string, mensagem: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

/** Número da cliente com o 55 do Brasil, para o link de conversa. */
const comCodigoDoBrasil = (celular: string) => {
  const d = celular.replace(/\D/g, '');
  return d.length <= 11 ? `55${d}` : d;
};

function linhasDoEndereco({ endereco, entrega_tipo }: PedidoParaEmail): string[] {
  if (entrega_tipo === 'retirada') return [COMO_RETIRAR];
  const { rua, numero, complemento, bairro, cidade, uf, cep } = endereco;
  return [
    [rua, numero].filter(Boolean).join(', ') + (complemento ? ` (${complemento})` : ''),
    [bairro, [cidade, uf].filter(Boolean).join('/')].filter(Boolean).join(', '),
    cep ? `CEP ${cep.replace(/^(\d{5})(\d{3})$/, '$1-$2')}` : '',
  ].filter(Boolean);
}

function nomeDaEntrega(pedido: PedidoParaEmail): string {
  if (pedido.entrega_tipo === 'combinar') return 'A combinar';
  if (pedido.entrega_tipo === 'retirada') return 'Retirar com a Rosangela, sem frete';
  const dias = pedido.entrega_prazo_dias;
  const prazo = dias ? `, ${dias} ${dias === 1 ? 'dia' : 'dias'} depois do preparo` : '';
  return `${pedido.entrega_servico ?? 'Entrega'}${prazo}`;
}

const linhasDosItens = (pedido: PedidoParaEmail) =>
  pedido.itens_pedido.map(
    (i) => `${i.quantidade}x ${i.nome_produto}, ${i.peso_g} g: ${formatarReais(i.preco_unitario_centavos * i.quantidade)}`,
  );

const linhaDoFrete = (pedido: PedidoParaEmail) =>
  pedido.entrega_tipo === 'retirada' ? 'Frete: sem frete (retirada)' : `Frete: ${formatarReais(pedido.frete_centavos)}`;

/** "Cupom NATAL10: -R$ 5,00", ou nada se o pedido não usou cupom. */
const linhaDoCupom = (pedido: PedidoParaEmail): string[] =>
  pedido.cupom && pedido.desconto_centavos
    ? [`Cupom ${pedido.cupom}: -${formatarReais(pedido.desconto_centavos)}`]
    : [];

const resumoEmTexto = (pedido: PedidoParaEmail) =>
  [
    ...linhasDosItens(pedido),
    ...linhaDoCupom(pedido),
    linhaDoFrete(pedido),
    `Total: ${formatarReais(pedido.total_centavos)}`,
  ].join('\n');

const paragrafo = (texto: string) => `<p style="margin:0 0 12px">${texto}</p>`;

const lista = (linhas: string[]) =>
  `<ul style="margin:0 0 12px;padding-left:20px">${linhas.map((l) => `<li>${escapar(l)}</li>`).join('')}</ul>`;

const resumoEmHtml = (pedido: PedidoParaEmail) =>
  lista(linhasDosItens(pedido)) +
  paragrafo(
    `${[...linhaDoCupom(pedido), linhaDoFrete(pedido)].map(escapar).join('<br>')}<br><strong>Total: ${formatarReais(pedido.total_centavos)}</strong>`,
  );

const botao = (href: string, texto: string) =>
  `<p style="margin:20px 0"><a href="${escapar(href)}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:${CORES.botao};color:#fbf6ec;font-weight:bold;text-decoration:none">${escapar(texto)}</a></p>`;

function moldura(titulo: string, corpo: string): string {
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:${CORES.fundo};color:${CORES.texto};font-family:Arial,Helvetica,sans-serif;line-height:1.5">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:${CORES.cartao};border:1px solid ${CORES.borda};border-radius:16px;padding:24px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px">${escapar(titulo)}</h1>
${corpo}
</div>
<p style="margin:16px 0 0;font-size:12px;color:${CORES.suave};text-align:center">Cozinha D&#39;aquele pé · ${escapar(VENDEDORA.cidade)}</p>
</div></body></html>`;
}

const conversaComAVendedora = (codigo: string) =>
  linkDoWhatsApp(
    process.env.NEXT_PUBLIC_WHATSAPP ?? '5524992145503',
    `Olá, Rosangela! Fiz o pedido ${codigo} pelo site.`,
  );

/** Para quem comprou: o pagamento foi aprovado. */
export function emailDeConfirmacao(pedido: PedidoParaEmail, site: string): Mensagem {
  const acompanhar = `${site}/pedido/${pedido.codigo}`;
  const whatsapp = conversaComAVendedora(pedido.codigo);
  const nome = primeiroNome(pedido.cliente_nome);
  const preparo =
    pedido.entrega_tipo === 'retirada'
      ? 'A Rosangela já vai preparar o seu com carinho. Em até 5 dias ele fica pronto, e ela te chama no WhatsApp para combinar a retirada.'
      : 'A Rosangela já vai preparar o seu com carinho. Em até 5 dias ele sai para entrega ou é despachado.';
  const endereco = linhasDoEndereco(pedido);
  return {
    para: pedido.cliente_email,
    responderPara: VENDEDORA.email,
    assunto: `Seu pedido ${pedido.codigo} foi recebido 💛`,
    texto: [
      `Olá, ${nome}!`,
      `Recebemos o pagamento do pedido ${pedido.codigo}. ${preparo}`,
      resumoEmTexto(pedido),
      `Entrega: ${nomeDaEntrega(pedido)}`,
      endereco.join('\n'),
      `Acompanhe o pedido: ${acompanhar}`,
      `Dúvidas? WhatsApp: ${whatsapp}`,
    ].join('\n\n'),
    html: moldura(
      'Pedido recebido!',
      paragrafo(`Olá, ${escapar(nome)}! Recebemos o pagamento do pedido <strong>${pedido.codigo}</strong>. ${preparo}`) +
        resumoEmHtml(pedido) +
        paragrafo(`<strong>Entrega:</strong> ${escapar(nomeDaEntrega(pedido))}<br>${endereco.map(escapar).join('<br>')}`) +
        botao(acompanhar, 'Acompanhar o pedido') +
        paragrafo(`Dúvidas? <a href="${escapar(whatsapp)}" style="color:${CORES.texto}">Fale com a Rosangela no WhatsApp</a>.`),
    ),
  };
}

/** Para a Rosangela: pedido pago, com o que separar, para onde e quem é. */
export function emailDePedidoNovo(pedido: PedidoParaEmail, para: string, entrega: string): Mensagem {
  const potes = pedido.itens_pedido.reduce((soma, i) => soma + i.quantidade, 0);
  // O texto da retirada em linhasDoEndereco fala com a cliente; aqui, com a Rosangela.
  const endereco =
    pedido.entrega_tipo === 'retirada' ? [`A cliente vai retirar com você em ${LUGAR_DA_RETIRADA}.`] : linhasDoEndereco(pedido);
  const celular = formatarCelular(pedido.cliente_celular);
  const cpfFormatado = formatarCpf(pedido.cliente_cpf);
  const whatsapp = linkDoWhatsApp(
    comCodigoDoBrasil(pedido.cliente_celular),
    `Olá, ${primeiroNome(pedido.cliente_nome)}! Aqui é a Rosangela, sobre o seu pedido ${pedido.codigo}.`,
  );
  const porTransportadora = pedido.entrega_tipo === 'envio';
  const rotulo = porTransportadora ? 'Despachei o pedido' : 'Entreguei o pedido';
  const comoAvisar = porTransportadora
    ? 'Guarde este e-mail. Quando despachar, toque em "Despachei o pedido" e cole o código de rastreio: a cliente é avisada sozinha, agora e quando chegar.'
    : pedido.entrega_tipo === 'retirada'
      ? 'A cliente vai retirar com você: chame no WhatsApp para combinar o local e o horário. Guarde este e-mail. Quando ela retirar, toque em "Entreguei o pedido": a cliente é avisada sozinha.'
      : 'Guarde este e-mail. Quando entregar, toque em "Entreguei o pedido": a cliente é avisada sozinha.';
  return {
    para,
    assunto: `Pedido novo: ${pedido.codigo}, ${potes} ${potes === 1 ? 'item' : 'itens'}`,
    texto: [
      `Pagamento aprovado no pedido ${pedido.codigo}.`,
      resumoEmTexto(pedido),
      `Entrega: ${nomeDaEntrega(pedido)}`,
      endereco.join('\n'),
      `Cliente: ${pedido.cliente_nome}\nE-mail: ${pedido.cliente_email}\nCelular: ${celular}\nCPF: ${cpfFormatado}\nWhatsApp: ${whatsapp}`,
      comoAvisar,
      entrega ? `${rotulo}: ${entrega}` : '',
    ]
      .filter(Boolean)
      .join('\n\n'),
    html: moldura(
      `Pedido novo: ${pedido.codigo}`,
      paragrafo('Pagamento aprovado. Já pode preparar.') +
        resumoEmHtml(pedido) +
        paragrafo(`<strong>Entrega:</strong> ${escapar(nomeDaEntrega(pedido))}<br>${endereco.map(escapar).join('<br>')}`) +
        paragrafo(
          `<strong>Cliente:</strong> ${escapar(pedido.cliente_nome)}<br>E-mail: ${escapar(pedido.cliente_email)}<br>Celular: ${escapar(celular)}<br>CPF (para a etiqueta): ${escapar(cpfFormatado)}`,
        ) +
        paragrafo(escapar(comoAvisar)) +
        (entrega ? botao(entrega, rotulo) : '') +
        paragrafo(`<a href="${escapar(whatsapp)}" style="color:${CORES.texto}">Chamar a cliente no WhatsApp</a>`),
    ),
  };
}

/** Para quem comprou: o pedido saiu, com o código de rastreio quando houver. */
export function emailDeEnvio(pedido: PedidoParaEmail, site: string): Mensagem {
  const acompanhar = `${site}/pedido/${pedido.codigo}`;
  const nome = primeiroNome(pedido.cliente_nome);
  const codigo = pedido.rastreio?.trim() ?? '';
  const transportadora = linkDeRastreio(pedido.entrega_servico);
  const local = pedido.entrega_tipo === 'local';
  const abertura = local
    ? 'A Rosangela já está levando o seu pedido até você.'
    : `O seu pedido foi despachado${pedido.entrega_servico ? ` (${pedido.entrega_servico})` : ''}.`;
  return {
    para: pedido.cliente_email,
    responderPara: VENDEDORA.email,
    assunto: `Seu pedido ${pedido.codigo} está a caminho`,
    texto: [
      `Olá, ${nome}!`,
      abertura,
      codigo ? `Código de rastreio: ${codigo}` : '',
      codigo && transportadora ? `Rastrear na transportadora: ${transportadora}` : '',
      `Acompanhe o pedido: ${acompanhar}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    html: moldura(
      'Seu pedido está a caminho',
      paragrafo(`Olá, ${escapar(nome)}! ${escapar(abertura)}`) +
        (codigo
          ? paragrafo(
              `Código de rastreio:<br><strong style="font-size:18px;letter-spacing:1px">${escapar(codigo)}</strong>`,
            )
          : '') +
        (codigo && transportadora ? paragrafo(`<a href="${transportadora}" style="color:${CORES.texto}">Rastrear na transportadora</a>`) : '') +
        botao(acompanhar, 'Acompanhar o pedido'),
    ),
  };
}

/** Para quem comprou: o pedido chegou. */
export function emailDeChegada(pedido: PedidoParaEmail, site: string): Mensagem {
  const acompanhar = `${site}/pedido/${pedido.codigo}`;
  const nome = primeiroNome(pedido.cliente_nome);
  const whatsapp = conversaComAVendedora(pedido.codigo);
  const retirada = pedido.entrega_tipo === 'retirada';
  const abertura = `O seu pedido ${pedido.codigo} foi ${retirada ? 'retirado' : 'entregue'}. Bom apetite!`;
  const titulo = retirada ? 'Seu pedido foi retirado' : 'Seu pedido chegou';
  const problema = retirada ? 'Algum problema com o pedido?' : 'Algum problema com a entrega?';
  const convite = 'Se quiser, conte para a gente o que achou, no botão "Avaliar" no fim da página do pedido.';
  return {
    para: pedido.cliente_email,
    responderPara: VENDEDORA.email,
    assunto: retirada ? `Seu pedido ${pedido.codigo} foi retirado` : `Seu pedido ${pedido.codigo} chegou`,
    texto: [
      `Olá, ${nome}!`,
      abertura,
      convite,
      `Ver o pedido: ${acompanhar}`,
      `${problema} WhatsApp: ${whatsapp}`,
    ].join('\n\n'),
    html: moldura(
      titulo,
      paragrafo(`Olá, ${escapar(nome)}! ${escapar(abertura)}`) +
        paragrafo(escapar(convite)) +
        botao(acompanhar, 'Ver o pedido') +
        paragrafo(`${problema} <a href="${escapar(whatsapp)}" style="color:${CORES.texto}">Fale com a Rosangela no WhatsApp</a>.`),
    ),
  };
}

/** Para a Rosangela: o rastreio não confirmou a chegada. */
export function emailPerguntandoSeChegou(pedido: PedidoParaEmail, para: string, entrega: string): Mensagem {
  const rastreio = pedido.rastreio?.trim();
  const titulo = `O pedido ${pedido.codigo} já chegou?`;
  const pergunta = `O pedido ${pedido.codigo}, de ${pedido.cliente_nome}, já chegou? O site não conseguiu confirmar pelo rastreio${rastreio ? ` (${rastreio})` : ''}.`;
  const comoResponder = 'Se já chegou, toque no botão e confirme: a cliente é avisada sozinha.';
  return {
    para,
    assunto: titulo,
    texto: [pergunta, comoResponder, entrega].filter(Boolean).join('\n\n'),
    html: moldura(
      titulo,
      paragrafo(escapar(pergunta)) + paragrafo(escapar(comoResponder)) + (entrega ? botao(entrega, 'Confirmar a chegada') : ''),
    ),
  };
}

/** Para a Rosangela: o código para entrar. */
export function emailDeAcesso(numero: string, para: string): Mensagem {
  const explicacao = 'Digite este número na página. Ele vale por 10 minutos. Se você não pediu, não precisa fazer nada. Não passe o número para ninguém.';
  return {
    para,
    assunto: `Seu código de entrada: ${numero}`,
    texto: [`Código: ${numero}`, explicacao].join('\n\n'),
    html: moldura(
      'Seu código de entrada',
      paragrafo(`<strong style="font-size:32px;letter-spacing:6px">${escapar(numero)}</strong>`) + paragrafo(escapar(explicacao)),
    ),
  };
}

/** Para a Rosangela: um pagamento que pede atenção (em dobro, valor errado, pedido cancelado). */
export function emailDeAtencao(codigo: string, motivo: string, para: string): Mensagem {
  const texto = `Atenção ao pedido ${codigo}: ${motivo} Confira no Mercado Pago.`;
  return {
    para,
    assunto: `Atenção no pedido ${codigo}`,
    texto,
    html: moldura(`Atenção no pedido ${codigo}`, paragrafo(escapar(texto))),
  };
}

export type AvaliacaoParaEmail = {
  nome: string;
  telefone: string;
  estrelas: number;
  frases: string[];
  comentario: string | null;
  temFoto: boolean;
};

/** Para a Rosangela: uma avaliação nova, que só aparece no site se ela publicar. */
export function emailDeAvaliacaoNova(avaliacao: AvaliacaoParaEmail, para: string, link: string): Mensagem {
  const linhas = [
    `Nota: ${avaliacao.estrelas} de 5 estrelas`,
    avaliacao.frases.join(' · '),
    avaliacao.comentario ?? '',
    avaliacao.temFoto ? 'Tem uma foto: veja na página antes de publicar.' : '',
    `Quem avaliou: ${avaliacao.nome}, ${formatarCelular(avaliacao.telefone)}`,
  ].filter(Boolean);
  const explicacao = 'Ela ainda não aparece no site. Para ver e publicar, toque no botão. Se não quiser publicar, não precisa fazer nada.';
  return {
    para,
    assunto: `Avaliação nova: ${avaliacao.estrelas} de 5 estrelas`,
    texto: [...linhas, explicacao, link].join('\n\n'),
    html: moldura(
      'Chegou uma avaliação',
      linhas.map((linha) => paragrafo(escapar(linha))).join('') + paragrafo(escapar(explicacao)) + botao(link, 'Ver e publicar'),
    ),
  };
}
