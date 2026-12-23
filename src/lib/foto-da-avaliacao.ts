// Foto do produto na avaliação: limites e conferências, iguais no navegador e no
// servidor. O navegador reduz a foto antes de enviar (reduzir-foto.ts).

export const BALDE_DAS_FOTOS = 'avaliacoes';

/** Cabe com folga no limite de 1 MB de uma ação do servidor. Igual ao do 009_fotos_avaliacoes.sql. */
export const TAMANHO_MAXIMO_DA_FOTO = 700 * 1024;

const NOME_DE_FOTO = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.jpg$/;

export const nomeDeFotoValido = (nome: string) => NOME_DE_FOTO.test(nome);

export const enderecoDaFoto = (nome: string) => `/avaliacoes/foto/${nome}`;

/** O conteúdo precisa ser mesmo um JPEG: o tipo que o navegador informa não basta. */
export const pareceJpeg = (bytes: Uint8Array) =>
  bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

/**
 * O JPEG sem os dados escondidos (lugar, data e aparelho da foto). O navegador
 * já os apaga ao reduzir a foto, mas um envio direto ao servidor não passa por
 * lá. Mantém só o que desenha a imagem, e descarta o que vier depois do fim.
 * `null`: o arquivo não é um JPEG completo.
 */
export function semDadosEscondidos(bytes: Uint8Array): Uint8Array<ArrayBuffer> | null {
  if (!pareceJpeg(bytes)) return null;
  const partes: Uint8Array[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 1 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marca = bytes[i + 1];
    // Um 0xFF repetido é só enchimento.
    if (marca === 0xff) {
      i += 1;
      continue;
    }
    if (marca === 0xd9) {
      partes.push(bytes.subarray(i, i + 2));
      return juntar(partes);
    }
    if (i + 3 >= bytes.length) return null;
    const tamanho = (bytes[i + 2] << 8) | bytes[i + 3];
    let fim = i + 2 + tamanho;
    if (tamanho < 2 || fim > bytes.length) return null;
    // Depois do começo de uma varredura vêm os pontos da imagem, até a próxima marca.
    if (marca === 0xda) {
      while (fim + 1 < bytes.length && !(bytes[fim] === 0xff && !ehDaImagem(bytes[fim + 1]))) fim += 1;
    }
    // 0xE1 a 0xEF são dados de aplicativos, e 0xFE é comentário. Só o 0xEE (cores da Adobe) muda o desenho.
    const escondido = (marca >= 0xe1 && marca <= 0xef && marca !== 0xee) || marca === 0xfe;
    if (!escondido) partes.push(bytes.subarray(i, fim));
    i = fim;
  }
  return null;
}

/** Dentro da varredura, 0xFF seguido de 0x00 ou de um reinício (0xD0 a 0xD7) faz parte da imagem. */
const ehDaImagem = (marca: number) => marca === 0x00 || (marca >= 0xd0 && marca <= 0xd7);

function juntar(partes: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const tudo = new Uint8Array(partes.reduce((soma, p) => soma + p.length, 0));
  let posicao = 0;
  for (const parte of partes) {
    tudo.set(parte, posicao);
    posicao += parte.length;
  }
  return tudo;
}
