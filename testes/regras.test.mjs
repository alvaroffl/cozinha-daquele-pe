// Regras que protegem a loja: dados do pedido, itens, avaliações, assinatura
// do aviso de pagamento e limite de tentativas.

import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';

const v = await import('@/lib/validacao');
const { lerItens } = await import('@/lib/itens-do-pedido');
const a = await import('@/lib/avaliacoes');
const f = await import('@/lib/foto-da-avaliacao');
const { assinaturaValida } = await import('@/lib/assinatura-mercado-pago');
const l = await import('@/lib/limite-de-tentativas');
const { formatarReais } = await import('@/lib/dinheiro');

const bom = {
  nome: 'Maria Souza',
  email: 'm@x.com',
  celular: '(24) 99999-8888',
  cpf: '529.982.247-25',
  cep: '25804-010',
  rua: 'R',
  numero: '1',
  complemento: '',
  bairro: 'B',
  cidade: 'C',
  uf: 'rj',
};

test('dados do pedido', () => {
  assert.deepEqual(v.validarPedido(bom), {});
  for (const cpf of ['111.111.111-11', '529.982.247-24', '123', '']) assert.equal(v.cpfValido(cpf), false, cpf);
  assert.ok(v.validarPedido({ ...bom, nome: 'Maria' }).nome);
  assert.ok(v.validarPedido({ ...bom, nome: '   Maria   ' }).nome);
  for (const email of ['a@b', 'a b@c.com', '@c.com', 'a@@c.com']) assert.equal(v.emailValido(email), false, email);
  assert.ok(v.validarPedido({ ...bom, uf: 'XX' }).uf);
  assert.match(v.validarPedido({ ...bom, cpf: '111.111.111-11' }).cpf, /não existe/);
  assert.match(v.validarPedido({ ...bom, cpf: '123' }).cpf, /11 números/);
  assert.equal(v.formatarCelular('+55 24 99999-8888'), '(24) 99999-8888');
  assert.equal(v.formatarCelular('55999998888'), '(55) 99999-8888');
  assert.equal(v.formatarCep('25804010123'), '25804-010');
  assert.equal(v.formatarCpf('52998224725999'), '529.982.247-25');
});

test('na retirada, o endereço não é pedido', () => {
  const semEndereco = { ...bom, cep: '', rua: '', numero: '', bairro: '', cidade: '', uf: '' };
  assert.deepEqual(v.validarPedido(semEndereco, true), {});
  assert.ok(v.validarPedido(semEndereco).cep, 'na entrega, o endereço continua obrigatório');
  assert.ok(v.validarPedido({ ...semEndereco, cpf: '123' }, true).cpf, 'o CPF continua obrigatório');
});

test('itens do pedido: o preço nunca vem do navegador', () => {
  for (const ruim of [[], 'x', [null], [{ slug: 'a', pesoG: 150, quantidade: 0 }], [{ slug: 'a', pesoG: 150, quantidade: -3 }],
    [{ slug: 'a', pesoG: 150, quantidade: 1.5 }], [{ slug: 'a', pesoG: 150, quantidade: 21 }]]) {
    assert.equal(lerItens(ruim), null, JSON.stringify(ruim));
  }
  // Linhas repetidas somam e o limite vale para o total.
  assert.equal(lerItens([{ slug: 'a', pesoG: 150, quantidade: 15 }, { slug: 'a', pesoG: 150, quantidade: 15 }]), null);
  assert.deepEqual(lerItens([{ slug: 'a', pesoG: 150, quantidade: 2 }, { slug: 'a', pesoG: 150, quantidade: 3 }]), [
    { slug: 'a', pesoG: 150, quantidade: 5 },
  ]);
  assert.equal(lerItens(Array.from({ length: 51 }, () => ({ slug: 'a', pesoG: 150, quantidade: 1 }))), null);
  assert.deepEqual(lerItens([{ slug: 'a', pesoG: 150, quantidade: 2, precoCentavos: 1 }]), [{ slug: 'a', pesoG: 150, quantidade: 2 }]);
});

test('avaliações', () => {
  const aval = { nome: 'Ana', telefone: '24999998888', estrelas: 5, frases: [], comentario: '' };
  assert.deepEqual(a.validarAvaliacao(aval), {});
  for (const n of [0, 6, 2.5, NaN]) assert.ok(a.validarAvaliacao({ ...aval, estrelas: n }).estrelas, String(n));
  for (const c of ['veja www.golpe.com', 'http://x.y', 'acesse golpe.com.br', 'golpe.net']) {
    assert.ok(a.validarAvaliacao({ ...aval, comentario: c }).comentario, `link deveria ser bloqueado: ${c}`);
  }
  for (const c of ['Muito bom.Com certeza volto', 'Adorei.com certeza vou comprar de novo', 'Ótima geleia. Recomendo!', 'Nota 10,0.', 'R$32.00 bem pagos']) {
    assert.equal(a.validarAvaliacao({ ...aval, comentario: c }).comentario, undefined, `texto normal recusado: ${c}`);
  }
  assert.ok(a.validarAvaliacao({ ...aval, nome: 'www.golpe.com' }).nome);
  assert.equal(a.nomeParaExibir('  maria  da silva '), 'maria S.');
  assert.equal(a.nomeParaExibir('João'), 'João');
  assert.deepEqual(a.frasesValidas(['Adorei!', 'Adorei!', '<script>', 3]), ['Adorei!']);
  assert.deepEqual(a.resumir([]), { media: 0, total: 0, lista: [] });
  const [publica] = a.resumir([{ id: '1', nome: 'A B', telefone: '1', estrelas: 4, frases: null, comentario: null, criada_em: 'x' }]).lista;
  assert.equal('telefone' in publica, false, 'o telefone nunca vai para o site');
  assert.equal(publica.foto, null);
});

test('foto da avaliação', () => {
  assert.ok(f.pareceJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])));
  assert.equal(f.pareceJpeg(new TextEncoder().encode('<svg onload=alert(1)>')), false);
  assert.ok(f.nomeDeFotoValido('123e4567-e89b-12d3-a456-426614174000.jpg'));
  for (const n of ['../segredo.jpg', 'a.jpg', '123e4567-e89b-12d3-a456-426614174000.png', 'x&visivel=is.false']) {
    assert.equal(f.nomeDeFotoValido(n), false, n);
  }
});

test('assinatura do aviso do Mercado Pago', () => {
  const assinar = (id, rid, ts, segredo) =>
    `ts=${ts},v1=${createHmac('sha256', segredo).update(`id:${id};request-id:${rid};ts:${ts};`).digest('hex')}`;
  assert.equal(assinaturaValida(assinar('123', 'r', '1', 's'), 'r', '123', 's'), true);
  assert.equal(assinaturaValida(assinar('123', 'r', '1', 'x'), 'r', '123', 's'), false);
  assert.equal(assinaturaValida(assinar('123', 'r', '1', 's'), 'r', '124', 's'), false);
  // Pedidos do Mercado Pago (ORD...): vale o id em minúsculas ou como veio.
  const ordem = 'ORDTST01M8RW9EQG9BQ1F72M946SJF2H';
  assert.equal(assinaturaValida(assinar(ordem.toLowerCase(), 'r', '1', 's'), 'r', ordem, 's'), true);
  assert.equal(assinaturaValida(assinar(ordem, 'r', '1', 's'), 'r', ordem, 's'), true);
  for (const ruim of [null, '', 'ts=1', 'v1=abc', 'ts=1,v1=zz', 'lixo']) assert.equal(assinaturaValida(ruim, 'r', '123', 's'), false);
});

test('limite de tentativas e IP de verdade', () => {
  const vezes = Array.from({ length: 5 }, () => l.dentroDoLimite('teste:1.1.1.1', 3, 10_000));
  assert.deepEqual(vezes, [true, true, true, false, false]);
  const ip = (h) => l.ipDosCabecalhos(new Headers(h));
  assert.equal(ip({ 'x-forwarded-for': '9.9.9.9, 200.1.1.1' }), '200.1.1.1', 'o começo do x-forwarded-for é forjável');
  assert.equal(ip({ 'x-forwarded-for': '9.9.9.9', 'x-real-ip': '200.2.2.2' }), '200.2.2.2');
  assert.equal(ip({ 'x-real-ip': '2001:db8:1:2:aaaa:bbbb:cccc:1' }), '2001:db8:1:2');
  assert.equal(ip({ 'x-real-ip': '2001:db8:1:2::9' }), '2001:db8:1:2');
  assert.equal(ip({ 'x-real-ip': '2001:db8::1' }), '2001:db8:0:0');
  assert.equal(ip({ 'x-real-ip': '::ffff:200.3.3.3' }), '::ffff:200.3.3.3');
  assert.equal(ip({}), 'desconhecido');
});

test('dinheiro', () => {
  assert.equal(formatarReais(123456).replace(/ /g, ' '), 'R$ 1.234,56');
});
