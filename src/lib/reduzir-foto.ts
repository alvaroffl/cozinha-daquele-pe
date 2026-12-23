// Roda no navegador: reduz a foto antes do envio. Redesenhar a imagem também
// apaga os dados escondidos do arquivo, como o lugar onde a foto foi tirada.

import { TAMANHO_MAXIMO_DA_FOTO } from './foto-da-avaliacao';

// Do melhor para o menor: para no primeiro que couber no limite.
const TENTATIVAS = [
  { lado: 1280, qualidade: 0.82 },
  { lado: 1280, qualidade: 0.68 },
  { lado: 1000, qualidade: 0.68 },
  { lado: 800, qualidade: 0.6 },
];

export async function reduzirFoto(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  try {
    const tela = document.createElement('canvas');
    for (const { lado, qualidade } of TENTATIVAS) {
      const escala = Math.min(1, lado / Math.max(imagem.width, imagem.height));
      tela.width = Math.max(1, Math.round(imagem.width * escala));
      tela.height = Math.max(1, Math.round(imagem.height * escala));
      const pincel = tela.getContext('2d');
      if (!pincel) break;
      // JPEG não tem transparência: o fundo vira branco, e não preto.
      pincel.fillStyle = 'white';
      pincel.fillRect(0, 0, tela.width, tela.height);
      pincel.drawImage(imagem, 0, 0, tela.width, tela.height);
      const reduzida = await new Promise<Blob | null>((ok) => tela.toBlob(ok, 'image/jpeg', qualidade));
      if (reduzida && reduzida.size <= TAMANHO_MAXIMO_DA_FOTO) return reduzida;
    }
    throw new Error('Não deu para reduzir a foto.');
  } finally {
    imagem.close();
  }
}
