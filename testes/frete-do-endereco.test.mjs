// O frete é cotado pelo CEP: o endereço precisa ser da mesma cidade. Banco,
// ViaCEP e Frenet são falsos: nada sai deste computador.

import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

Object.assign(process.env, {
  SUPABASE_URL: 'http://banco.teste',
  SUPABASE_SECRET_KEY: 'chave-de-teste',
  MP_ACCESS_TOKEN: 'token-de-teste',
  NEXT_PUBLIC_MP_PUBLIC_KEY: 'chave-publica-de-teste',
  FRENET_TOKEN: 'token-de-teste',
  CEP_ORIGEM: '25800000',
});

let viaCep;
let gravados;
const json = (corpo) => new Response(JSON.stringify(corpo), { status: 200 });

globalThis.fetch = async (endereco, opcoes = {}) => {
  const url = String(endereco);
  if (url.includes('viacep.com.br')) return viaCep();
  if (url.includes('api.frenet.com.br')) {
    return json({
      ShippingSevicesArray: [{ ServiceCode: 'PAC', Carrier: 'Correios', ServiceDescription: 'PAC', ShippingPrice: '15.00' }],
    });
  }
  if (url.includes('/entregas_locais')) return json([{ cidade: 'Areal', uf: 'RJ', taxa_centavos: 500 }]);
  if (url.includes('/potes')) return json([{ slug: 'laranja', peso_g: 150, preco_centavos: 2000, disponivel: true, estoque: null }]);
  if (url.includes('/rpc/criar_pedido')) {
    const corpo = JSON.parse(opcoes.body);
    gravados.push(corpo);
    const frete = corpo.p_entrega.frete_centavos;
    return json({
      codigo: corpo.p_codigo, subtotal_centavos: 2000, frete_centavos: frete, desconto_centavos: 0, cupom: null,
      total_centavos: 2000 + frete, itens: [],
    });
  }
  return new Response(null, { status: 204 });
};

const { conferirPedido } = await import('@/lib/receber-pedido');

const dados = {
  nome: 'Maria Souza', email: 'm@example.com', celular: '(24) 99999-8888', cpf: '529.982.247-25', cep: '25845-000',
  rua: 'Rua A', numero: '1', complemento: '', bairro: 'Centro', cidade: 'Areal', uf: 'RJ',
};
const itens = [{ slug: 'laranja', pesoG: 150, quantidade: 1 }];
let vez = 0;
const pedir = (mudancas, entrega = 'envio:PAC') =>
  conferirPedido(`10.0.0.${++vez}`, { ...dados, ...mudancas }, itens, entrega, true);

beforeEach(() => {
  gravados = [];
  viaCep = () => json({ localidade: 'Areal', uf: 'RJ' });
});

test('CEP de uma cidade com endereço em outra é recusado, por transportadora e na entrega própria', async () => {
  for (const entrega of ['envio:PAC', 'local']) {
    const resposta = await pedir({ cidade: 'Manaus', uf: 'AM' }, entrega);
    assert.equal(resposta.ok, false, entrega);
    assert.match(resposta.erros.cidade, /Areal, RJ/);
  }
  assert.equal((await pedir({ uf: 'SP' })).ok, false, 'mesma cidade em outro estado');
  assert.equal(gravados.length, 0, 'nada é gravado');
});

test('endereço da cidade do CEP segue para o pagamento com o frete certo', async () => {
  const resposta = await pedir({});
  assert.equal(resposta.ok, true);
  assert.equal(resposta.pagamento.totalCentavos, 3500);
  assert.equal((await pedir({}, 'local')).pagamento.totalCentavos, 2500);
});

test('acento, maiúscula, hífen e apóstrofo não atrapalham', async () => {
  for (const [doCep, digitada] of [['Três Rios', ' TRES RIOS '], ['Mogi Mirim', 'mogi-mirim'], ["Pingo-d'Água", 'Pingo d’agua']]) {
    viaCep = () => json({ localidade: doCep, uf: 'RJ' });
    assert.equal((await pedir({ cidade: digitada, uf: 'rj' })).ok, true, digitada);
  }
});

test('CEP que o ViaCEP não conhece segue pelo WhatsApp, sem cobrar', async () => {
  viaCep = () => json({ erro: 'true' });
  const resposta = await pedir({ cidade: 'Manaus', uf: 'AM' });
  assert.equal(resposta.ok, true);
  assert.equal(resposta.pagamento, 'indisponivel');
  assert.equal(gravados.length, 0);
});

test('ViaCEP fora do ar não para as vendas', async () => {
  for (const falha of [() => new Response(null, { status: 503 }), () => Promise.reject(new Error('sem rede'))]) {
    viaCep = falha;
    assert.equal((await pedir({})).pagamento.totalCentavos, 3500);
  }
});

test('retirada não confere CEP', async () => {
  viaCep = () => assert.fail('não devia consultar o CEP');
  assert.equal((await pedir({ cep: '', cidade: '', uf: '' }, 'retirada')).pagamento.totalCentavos, 2000);
});
