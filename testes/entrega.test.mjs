// Despacho e entrega: o link da Rosangela, o código de rastreio, a leitura da
// resposta da transportadora e o caminho até a mudança de situação.

import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.SUPABASE_URL = 'http://banco.teste';
process.env.SUPABASE_SECRET_KEY = 'chave-de-teste';
process.env.FRENET_TOKEN = 'token-de-teste';

const link = await import('@/lib/link-da-entrega');
const entregas = await import('@/lib/entregas');
const conferir = await import('@/lib/conferir-entregas');
const emails = await import('@/lib/emails-do-pedido');
const acesso = await import('@/lib/acesso');

test('entrada por código: vale uma vez, vence e trava depois de 5 erros', () => {
  const { codigo, desafio } = acesso.novoDesafio();
  assert.match(codigo, /^\d{6}$/);
  const errado = codigo === '000000' ? '111111' : '000000';
  assert.equal(acesso.conferirCodigo(desafio, errado), 'errado');
  assert.equal(acesso.conferirCodigo(desafio, `${codigo.slice(0, 3)} ${codigo.slice(3)}`), 'ok');
  assert.equal(acesso.conferirCodigo(desafio, codigo), 'vencido', 'já usado');

  const outro = acesso.novoDesafio();
  const ruim = outro.codigo === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) assert.equal(acesso.conferirCodigo(outro.desafio, ruim), 'errado');
  assert.equal(acesso.conferirCodigo(outro.desafio, outro.codigo), 'vencido', 'travado');

  const velho = acesso.novoDesafio(Date.now() - acesso.VALIDADE_DO_CODIGO_MS - 1);
  assert.equal(acesso.conferirCodigo(velho.desafio, velho.codigo), 'vencido');
});

test('sessão: só a assinada pelo servidor e dentro do prazo', () => {
  const sessao = acesso.novaSessao();
  assert.equal(acesso.sessaoValida(sessao), true);
  const [vence, assinatura] = sessao.split('.');
  for (const ruim of [undefined, '', vence, `${Number(vence) + 1}.${assinatura}`, acesso.novaSessao(0)]) {
    assert.equal(acesso.sessaoValida(ruim), false, String(ruim));
  }
});

test('o link só vale para o pedido dele', () => {
  const url = new URL(link.linkDaEntrega('ABCD2345', 'https://daquelepe.com'));
  const chave = url.searchParams.get('chave');
  assert.equal(url.pathname, '/entrega/ABCD2345');
  assert.equal(link.chaveValida('ABCD2345', chave), true);
  for (const [codigo, ruim] of [['ABCD2346', chave], ['ABCD2345', ''], ['ABCD2345', `${chave}a`], ['ABCD2345', 'a'.repeat(chave.length)]]) {
    assert.equal(link.chaveValida(codigo, ruim), false, `${codigo} ${ruim}`);
  }
});

test('código de rastreio colado', () => {
  assert.equal(entregas.lerRastreio(' aa 123 456 789 br '), 'AA123456789BR');
  for (const ruim of [null, '', 'oi', 'SEMNUMEROS', 'AA123456789BR,1', 'AA1)or=(2345678', '1'.repeat(41)]) {
    assert.equal(entregas.lerRastreio(ruim), null, String(ruim));
  }
});

test('só um sinal claro vale como entregue', () => {
  const sim = [{ EventType: '9', EventDescription: 'Objeto entregue' }, { EventDescription: 'Objeto entregue ao destinatário' }, { EventType: 9 }];
  const nao = [
    { EventType: '1', EventDescription: 'Objeto em trânsito' },
    { EventType: '9', EventDescription: 'Objeto entregue ao remetente' },
    { EventDescription: 'Objeto não entregue ao destinatário' },
    { EventDescription: 'Objeto saiu para entrega ao destinatário' },
  ];
  for (const evento of sim) assert.equal(conferir.foiEntregue([evento]), true, JSON.stringify(evento));
  for (const evento of nao) assert.equal(conferir.foiEntregue([evento]), false, JSON.stringify(evento));
  assert.equal(conferir.foiEntregue([]), false);
});

const pedido = {
  codigo: 'ABCD2345', cliente_nome: 'Maria da Silva', cliente_email: 'm@example.com', cliente_celular: '24999999999',
  cliente_cpf: '12345678909', endereco: {}, entrega_tipo: 'envio', entrega_servico: 'PAC', entrega_prazo_dias: 7,
  subtotal_centavos: 2000, frete_centavos: 0, total_centavos: 2000, rastreio: 'AA123456789BR', itens_pedido: [],
};

test('a vendedora recebe o botão certo; a cliente nunca recebe o link dela', () => {
  const novo = emails.emailDePedidoNovo(pedido, 'r@example.com', 'https://x/entrega/ABCD2345?chave=k');
  assert.match(novo.html, /Despachei o pedido/);
  assert.equal(novo.responderPara, undefined, 'responder não leva o botão a quem comprou');
  assert.match(emails.emailDePedidoNovo({ ...pedido, entrega_tipo: 'local' }, 'r@example.com', 'https://x/e').html, /Entreguei o pedido/);
  const chegada = emails.emailDeChegada(pedido, 'https://x');
  assert.equal(chegada.para, 'm@example.com');
  assert.doesNotMatch(chegada.html + chegada.texto, /\/entrega\/|123\.456/);
});

test('retirada: sem frete e sem endereço, combinada pelo WhatsApp', () => {
  const retirada = { ...pedido, entrega_tipo: 'retirada', entrega_servico: 'Retirar com a Rosangela', entrega_prazo_dias: null, rastreio: null };
  const novo = emails.emailDePedidoNovo(retirada, 'r@example.com', 'https://x/e');
  assert.match(novo.html, /Entreguei o pedido/);
  assert.match(novo.texto, /Retirar com a Rosangela, sem frete/);
  assert.match(novo.texto, /Frete: sem frete/);
  const confirmacao = emails.emailDeConfirmacao(retirada, 'https://x');
  assert.match(confirmacao.texto, /Retirada em Três Rios, RJ/);
  assert.match(confirmacao.texto, /combinar a retirada/);
  const chegada = emails.emailDeChegada(retirada, 'https://x');
  assert.match(chegada.assunto, /foi retirado/);
  assert.doesNotMatch(chegada.assunto + chegada.texto + chegada.html, /chegou|com a entrega/);
  // O e-mail da Rosangela fala com ela, não sobre ela.
  assert.match(novo.texto, /A cliente vai retirar com você em Três Rios, RJ/);
  assert.doesNotMatch(novo.texto, /A Rosangela te chama/);
});

test('o celular da cliente chega formatado no e-mail da Rosangela', () => {
  const novo = emails.emailDePedidoNovo(pedido, 'r@example.com', 'https://x/e');
  assert.match(novo.texto, /Celular: \(24\) 99999-9999/);
  assert.match(novo.html, /Celular: \(24\) 99999-9999/);
});

/** Banco e Frenet de mentira; devolve o que foi gravado. */
function falsos(t, eventos, enviado) {
  const gravados = [];
  const original = globalThis.fetch;
  t.after(() => (globalThis.fetch = original));
  globalThis.fetch = async (url, opcoes = {}) => {
    const endereco = String(url);
    const json = (dados) => ({ ok: true, status: 200, json: async () => dados });
    if (endereco.includes('frenet')) return json({ TrackingEvents: eventos });
    if (opcoes.method === 'PATCH') {
      gravados.push(JSON.parse(opcoes.body));
      return json(endereco.includes('entrega_prazo_dias') ? [enviado] : []);
    }
    return json(endereco.includes('order=') ? [{ codigo: 'ABCD2345' }] : []);
  };
  return gravados;
}

const enviado = { codigo: 'ABCD2345', rastreio: 'AA123456789BR', entrega_servico_id: '04510', entrega_prazo_dias: 7, enviado_em: new Date().toISOString() };

test('rastreio que diz "entregue" marca o pedido', async (t) => {
  const gravados = falsos(t, [{ EventType: '9' }], enviado);
  await conferir.conferirEntregas();
  assert.ok(gravados.some((g) => g.situacao === 'entregue' && g.entregue_em));
});

test('em trânsito não muda a situação', async (t) => {
  const gravados = falsos(t, [{ EventType: '1' }], enviado);
  await conferir.conferirEntregas();
  assert.deepEqual(gravados.map((g) => Object.keys(g)), [['rastreio_consultado_em']]);
});
