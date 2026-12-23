// Cupom de desconto: o código digitado, a conta do desconto, a conferência no
// servidor, o corpo enviado ao Mercado Pago e os textos dos e-mails e do WhatsApp.

import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

// O NATAL10 tem data de fim: os testes rodam sempre num dia em que ele vale.
mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-22T12:00:00-03:00') });

const c = await import('@/lib/cupom');
const { descontoEmCentavos } = await import('@/lib/desconto');
const p = await import('@/lib/pagamento-no-site');
const r = await import('@/lib/receber-pedido');
const e = await import('@/lib/emails-do-pedido');
const w = await import('@/lib/whatsapp');

test('o código digitado: maiúsculas, minúsculas e espaços valem; o resto não', () => {
  for (const digitado of ['NATAL10', 'natal10', ' Natal10 ', 'Natal 10', 'n a t a l 1 0']) {
    const { codigo, percentual } = c.lerCupom(digitado);
    assert.deepEqual({ codigo, percentual }, { codigo: 'NATAL10', percentual: 10 }, digitado);
  }
  for (const ruim of ['NATAL100', 'NATAL1', 'NATAL', 'NATAL10;', '', '   ', null, undefined, 10, {}, ['NATAL10'], 'N'.repeat(41)]) {
    assert.equal(c.lerCupom(ruim), null, JSON.stringify(ruim));
  }
});

test('cupom com data de fim deixa de valer depois dela', () => {
  const cupom = { codigo: 'X', percentual: 10, ate: '2026-12-31T23:59:59-03:00' };
  assert.equal(c.cupomVale(cupom, new Date('2026-12-31T23:00:00-03:00')), true);
  assert.equal(c.cupomVale(cupom, new Date('2027-01-01T00:00:00-03:00')), false);
  assert.equal(c.cupomVale({ codigo: 'Y', percentual: 5 }, new Date('2100-01-01')), true, 'sem data de fim, vale sempre');
});

test('NATAL10 vale até o fim de 17 de janeiro de 2027, no horário de Brasília', () => {
  assert.ok(c.lerCupom('NATAL10', new Date('2027-01-17T23:59:59-03:00')));
  assert.equal(c.lerCupom('NATAL10', new Date('2027-01-18T00:00:00-03:00')), null);
});

test('quem não digitou nada não quer cupom', () => {
  for (const vazio of [undefined, null, '', '   ']) assert.equal(c.semCupom(vazio), true);
  for (const algo of ['NATAL10', 'xis', 0, {}]) assert.equal(c.semCupom(algo), false);
});

test('conta do desconto: centavo mais perto, meio centavo sobe, sempre inteiro', () => {
  const casos = [
    [2000, 200], [3200, 320], [5200, 520], [3333, 333], [3335, 334], [3334, 333],
    [5, 1], [4, 0], [0, 0], [10, 1], [99999, 10000],
  ];
  for (const [subtotal, esperado] of casos) {
    const desconto = descontoEmCentavos(subtotal, 10);
    assert.equal(desconto, esperado, `10% de ${subtotal}`);
    assert.ok(Number.isInteger(desconto));
  }
  assert.equal(descontoEmCentavos(1234, 100), 1234);
  assert.equal(descontoEmCentavos(1234, 0), 0);
  // O desconto nunca passa do subtotal, então o total nunca fica negativo.
  for (let subtotal = 1; subtotal <= 500; subtotal++) assert.ok(descontoEmCentavos(subtotal, 10) <= subtotal);
});

test('conferir o cupom na tela: confere e freia quem tenta adivinhar', () => {
  assert.deepEqual(c.conferirCupom('1.1.1.1', 'natal10'), { ok: true, codigo: 'NATAL10', percentual: 10 });
  assert.deepEqual(c.conferirCupom('1.1.1.1', 'NATAL11'), { ok: false, mensagem: c.CUPOM_INVALIDO });
  for (let i = 0; i < 25; i++) c.conferirCupom('2.2.2.2', `PALPITE${i}`);
  const barrado = c.conferirCupom('2.2.2.2', 'NATAL10');
  assert.equal(barrado.ok, false, 'depois de muitas tentativas, nem o cupom certo passa');
  assert.match(barrado.mensagem, /Muitas tentativas/);
  assert.equal(c.conferirCupom('3.3.3.3', 'NATAL10').ok, true, 'outro aparelho não é afetado');
});

const dados = {
  nome: 'Maria Souza', email: 'm@x.com', celular: '(24) 99999-8888', cpf: '529.982.247-25', cep: '25804-010',
  rua: 'R', numero: '1', complemento: '', bairro: 'B', cidade: 'C', uf: 'RJ',
};
const itens = [{ slug: 'laranja', pesoG: 150, quantidade: 2 }];

test('pedido com cupom inválido não segue em silêncio', async () => {
  const resposta = await r.conferirPedido('4.4.4.4', dados, itens, 'qualquer', true, 'DESCONTO50');
  assert.equal(resposta.ok, false);
  assert.equal(resposta.cupomInvalido, true);
  assert.equal(resposta.mensagem, c.CUPOM_INVALIDO);
});

test('pedido pelo WhatsApp (sem banco) leva o cupom e o desconto', async () => {
  const com = await r.conferirPedido('5.5.5.5', dados, itens, 'qualquer', true, 'natal10');
  assert.equal(com.ok, true);
  assert.equal(com.subtotalCentavos, 4000);
  assert.deepEqual(com.cupom, { codigo: 'NATAL10', descontoCentavos: 400 });
  const sem = await r.conferirPedido('6.6.6.6', dados, itens, 'qualquer', true);
  assert.equal(sem.ok, true);
  assert.equal(sem.cupom, undefined);
  const vazio = await r.conferirPedido('7.7.7.7', dados, itens, 'qualquer', true, '  ');
  assert.equal(vazio.ok, true, 'campo vazio não é cupom inválido');
  assert.equal(vazio.cupom, undefined);
});

test('mensagem do WhatsApp mostra o cupom só quando há', () => {
  const linhas = [{ nome: 'Laranja', pesoG: 150, quantidade: 2, precoCentavos: 2000 }];
  assert.doesNotMatch(w.mensagemDaSacola(linhas), /Cupom/);
  const texto = w.mensagemDaSacola(linhas, false, { codigo: 'NATAL10', descontoCentavos: 400 });
  assert.match(texto, /Subtotal: R\$\s?40,00\nCupom NATAL10: -R\$\s?4,00/);
});

const soma = (corpo) => corpo.items.reduce((s, i) => s + Math.round(Number(i.unit_price) * 100) * i.quantity, 0);

test('Mercado Pago: com cupom, os itens fecham com o total (potes com desconto mais frete)', () => {
  const base = {
    codigo: 'ABCD2345', cliente_nome: 'Maria da Silva', cliente_email: 'm@example.com', cliente_cpf: '52998224725',
    endereco: { cep: '25804-010', rua: 'R', numero: '1', bairro: 'B', cidade: 'C', uf: 'RJ' },
    itens_pedido: [
      { slug: 'laranja', peso_g: 150, nome_produto: 'Laranja', preco_unitario_centavos: 2000, quantidade: 1 },
      { slug: 'laranja', peso_g: 250, nome_produto: 'Laranja', preco_unitario_centavos: 3200, quantidade: 1 },
    ],
  };
  // Subtotal 5200, desconto 520, frete 1820: total 6500.
  const com = p.corpoDaOrdem({ ...base, total_centavos: 6500, cupom: 'NATAL10', desconto_centavos: 520 }, { tipo: 'pix' });
  assert.equal(com.total_amount, '65.00');
  assert.equal(soma(com), 6500);
  assert.deepEqual(com.items.map((i) => [i.external_code, i.unit_price]), [['pedido-com-cupom', '46.80'], ['frete', '18.20']]);
  assert.match(com.items[0].title, /NATAL10/);
  assert.ok(com.items.every((i) => Number(i.unit_price) > 0), 'nenhum item de valor zero ou negativo');
  // Retirada com cupom: sem frete, uma linha só.
  const retirada = p.corpoDaOrdem({ ...base, total_centavos: 4680, cupom: 'NATAL10', desconto_centavos: 520 }, { tipo: 'pix' });
  assert.equal(soma(retirada), 4680);
  assert.equal(retirada.items.length, 1);
  // Sem cupom, nada muda: um item por pote e o frete.
  const sem = p.corpoDaOrdem({ ...base, total_centavos: 7020, cupom: null, desconto_centavos: 0 }, { tipo: 'pix' });
  assert.equal(sem.items.length, 3);
  assert.equal(soma(sem), 7020);
  // Total que não fecha com o desconto: a lista não vai, em vez de o Mercado Pago recusar o pedido.
  assert.equal(p.corpoDaOrdem({ ...base, total_centavos: 4000, cupom: 'NATAL10', desconto_centavos: 520 }, { tipo: 'pix' }).items, undefined);
});

test('checkout do Mercado Pago: itens com cupom fecham com o valor descontado', () => {
  const gravado = {
    codigo: 'ABCD2345', subtotal_centavos: 4000, frete_centavos: 0, desconto_centavos: 400, cupom: 'NATAL10', total_centavos: 3600,
    itens: [{ slug: 'laranja', peso_g: 150, nome: 'Laranja', preco_centavos: 2000, quantidade: 2 }],
  };
  const com = r.itensDoCheckout(gravado);
  assert.equal(com.length, 1);
  assert.equal(com[0].precoCentavos * com[0].quantidade, 3600);
  const sem = r.itensDoCheckout({ ...gravado, cupom: null, desconto_centavos: 0 });
  assert.equal(sem[0].precoCentavos * sem[0].quantidade, 4000);
  // Banco sem a migração 010: nada de cupom no retorno, e o checkout segue como antes.
  const antigo = { ...gravado };
  delete antigo.cupom;
  delete antigo.desconto_centavos;
  assert.equal(r.itensDoCheckout(antigo)[0].precoCentavos, 2000);
});

test('e-mails e página do pedido mostram o desconto', () => {
  const pedido = {
    codigo: 'ABCD2345', cliente_nome: 'Maria da Silva', cliente_email: 'm@example.com', cliente_celular: '24999999999',
    cliente_cpf: '52998224725', endereco: { cep: '25804010', rua: 'R', numero: '1', bairro: 'B', cidade: 'C', uf: 'RJ' },
    entrega_tipo: 'envio', entrega_servico: 'PAC', entrega_prazo_dias: 7, subtotal_centavos: 4000, frete_centavos: 1820,
    total_centavos: 5420, cupom: 'NATAL10', desconto_centavos: 400, rastreio: null,
    itens_pedido: [{ nome_produto: 'Laranja', peso_g: 150, quantidade: 2, preco_unitario_centavos: 2000 }],
  };
  const cliente = e.emailDeConfirmacao(pedido, 'https://daquelepe.com');
  assert.match(cliente.texto, /Cupom NATAL10: -R\$\s?4,00/);
  assert.match(cliente.html, /Cupom NATAL10: -R\$\s?4,00/);
  const vendedora = e.emailDePedidoNovo(pedido, 'rosangela@example.com', 'PAC');
  assert.match(vendedora.texto, /Cupom NATAL10: -R\$\s?4,00/);
  const sem = e.emailDeConfirmacao({ ...pedido, cupom: null, desconto_centavos: 0, total_centavos: 5820 }, 'https://daquelepe.com');
  assert.doesNotMatch(sem.texto, /Cupom/);
  // Pedido antigo, sem as colunas novas.
  const antigo = { ...pedido, total_centavos: 5820 };
  delete antigo.cupom;
  delete antigo.desconto_centavos;
  assert.doesNotMatch(e.emailDeConfirmacao(antigo, 'https://daquelepe.com').texto, /Cupom/);
});
