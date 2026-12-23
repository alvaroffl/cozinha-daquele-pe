// A avaliação entra fora do site, a Rosangela recebe o link para publicar e a
// foto perde os dados escondidos. Banco e e-mail são falsos.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

Object.assign(process.env, {
  SUPABASE_URL: 'http://banco.teste', SUPABASE_SECRET_KEY: 'chave-de-teste', NEXT_PUBLIC_SITE_URL: 'https://daquelepe.com',
});
delete process.env.SMTP_USER;

const f = await import('@/lib/foto-da-avaliacao');
const l = await import('@/lib/link-da-avaliacao');
const e = await import('@/lib/emails-do-pedido');
const { receberAvaliacao } = await import('@/lib/receber-avaliacao');

const limpa = new Uint8Array(readFileSync(new URL('../src/app/opengraph-image.jpg', import.meta.url)));
const segmento = (marca, texto) => {
  const corpo = Buffer.from(texto);
  return Buffer.concat([Buffer.from([0xff, marca, (corpo.length + 2) >> 8, (corpo.length + 2) & 255]), corpo]);
};
const comSegredo = new Uint8Array(
  Buffer.concat([
    limpa.subarray(0, 2), segmento(0xe1, 'Exif\0\0GPS-SECRETO'), segmento(0xfe, 'COMENTARIO-SECRETO'), limpa.subarray(2),
    Buffer.from('SOBRA-SECRETA'),
  ]),
);

test('a foto perde os dados escondidos e continua a mesma imagem', () => {
  const resultado = f.semDadosEscondidos(comSegredo);
  assert.doesNotMatch(Buffer.from(resultado).toString('latin1'), /SECRET/);
  assert.deepEqual(resultado, f.semDadosEscondidos(limpa));
  assert.deepEqual([...resultado.subarray(-2)], [0xff, 0xd9]);
  assert.ok(resultado.length > limpa.length * 0.9, 'os pontos da imagem ficam');
});

test('arquivo quebrado ou que só finge ser JPEG é recusado', () => {
  for (const ruim of [limpa.subarray(0, 5000), new Uint8Array([0xff, 0xd8, 0xff]), new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff, 0]), new Uint8Array(20)]) {
    assert.equal(f.semDadosEscondidos(ruim), null);
  }
});

test('a avaliação é gravada fora do site, com a foto limpa, mesmo sem e-mail', async () => {
  const chamadas = [];
  globalThis.fetch = async (url, opcoes) => {
    chamadas.push({ url: String(url), ...opcoes });
    return new Response(null, { status: 201 });
  };
  const resposta = await receberAvaliacao(
    { nome: 'Ana  Lima', telefone: '(24) 99999-8888', estrelas: 5, frases: [], comentario: 'Ótima', tempoMs: 5000, visivel: true },
    new File([comSegredo], 'foto.jpg'), '10.9.0.1',
  );
  assert.deepEqual(resposta, { ok: true });
  const [foto, linha] = chamadas;
  assert.doesNotMatch(Buffer.from(foto.body).toString('latin1'), /SECRET/);
  const gravada = JSON.parse(linha.body);
  assert.equal(gravada.visivel, false, 'quem envia não escolhe publicar');
  assert.equal(gravada.nome, 'Ana Lima');
  assert.ok(foto.url.endsWith(gravada.foto));
});

test('só o link assinado daquela avaliação vale', () => {
  const id = '3f2b8c1e-1111-4222-8333-abcdefabcdef';
  const chave = new URL(l.linkDaAvaliacao(id, 'https://daquelepe.com')).searchParams.get('chave');
  assert.equal(l.chaveDaAvaliacaoValida(id, chave), true);
  assert.equal(l.chaveDaAvaliacaoValida(id.replace('3f', '4f'), chave), false);
  assert.equal(l.chaveDaAvaliacaoValida(`${id}&visivel=is.true`, chave), false);
  assert.equal(l.chaveDaAvaliacaoValida(id, ''), false);
});

test('o e-mail leva a avaliação e o link, sem deixar passar HTML', () => {
  const m = e.emailDeAvaliacaoNova(
    { nome: '<b>Ana</b>', telefone: '24999998888', estrelas: 4, frases: ['Adorei!'], comentario: '<img src=x>', temFoto: true },
    'rosangela@example.com', 'https://daquelepe.com/avaliacao/x?chave=y',
  );
  assert.doesNotMatch(m.html, /<img|<b>/);
  assert.match(m.texto, /avaliacao\/x\?chave=y/);
  assert.match(m.texto, /Tem uma foto/);
});
