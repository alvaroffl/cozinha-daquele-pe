// Desenha o rótulo do pote num <canvas>, que vira a textura do papel. É o
// rótulo real da geleia de laranja, redesenhado em traço, com as mesmas peças
// nos mesmos lugares: faixa de laranjas, folhas e flores no alto; o selo com
// topo em arco, a árvore e o nome da marca e "Produtos artesanais"; "Geleia de" e
// "Laranja"; a folhinha; as laranjas embaixo; o peso; o selo "Frutas
// selecionadas" e o painel escuro da lateral. A árvore e o nome da marca são
// recortados do próprio logo (public/img/marca/arvore-daquele-pe.webp e
// nome-daquele-pe.webp).
// O meio da imagem fica na frente do pote. A largura dá a volta inteira:
// 2080 px = 360°, então 100 px ≈ 17°.

export const LARGURA_DO_ROTULO = 2080;
export const ALTURA_DO_ROTULO = 400;

const L = LARGURA_DO_ROTULO;
const A = ALTURA_DO_ROTULO;
const MEIO = L / 2;
const FAIXA = A * 0.42;

const PAPEL = '#fbf8f2';
const FAIXA_COR = '#e9913a';
const LARANJA = '#f08a1c';
const LARANJA_CLARA = '#f9b54e';
const LARANJA_FUNDA = '#c8621a';
const NOME = '#d4532a';
const TRACO = '#3f1d0b';
const FOLHA = '#2f5a2c';
const FOLHA_CLARA = '#4c7a3e';

// Sorteio com semente, para as fibras do papel saírem sempre iguais.
function sorteio(semente: number) {
  let estado = semente;
  return () => {
    estado = (estado * 1664525 + 1013904223) % 4294967296;
    return estado / 4294967296;
  };
}

function carregarUmaVez(caminho: string): Promise<HTMLImageElement | null> {
  return new Promise((resolver) => {
    const imagem = new Image();
    imagem.onload = () => resolver(imagem);
    imagem.onerror = () => resolver(null);
    imagem.src = caminho;
  });
}

/** Uma falha de rede passageira não deixa o selo da marca vazio: tenta de novo. */
async function carregar(caminho: string): Promise<HTMLImageElement | null> {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const imagem = await carregarUmaVez(caminho);
    if (imagem) return imagem;
    await new Promise((esperar) => setTimeout(esperar, 800 * (tentativa + 1)));
  }
  return null;
}

function contornar(ctx: CanvasRenderingContext2D, espessura = 3) {
  ctx.lineWidth = espessura;
  ctx.strokeStyle = TRACO;
  ctx.stroke();
}

function papel(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = PAPEL;
  ctx.fillRect(0, 0, L, A);
  const sortear = sorteio(7);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = sortear() > 0.5 ? 'rgba(74, 52, 38, 0.04)' : 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(sortear() * L, sortear() * A, 1 + sortear() * 5, 1);
  }
}

function folha(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, giro: number, cor = FOLHA) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(t * 0.45, -t * 0.34, t, 0);
  ctx.quadraticCurveTo(t * 0.45, t * 0.34, 0, 0);
  ctx.fillStyle = cor;
  ctx.fill();
  contornar(ctx, 2);
  // Nervura do meio.
  ctx.beginPath();
  ctx.moveTo(t * 0.08, 0);
  ctx.lineTo(t * 0.85, 0);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();
  ctx.restore();
}

/** Flor de laranjeira: cinco pétalas brancas e o miolo amarelo. */
function flor(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * t * 0.45, y + Math.sin(a) * t * 0.45, t * 0.42, t * 0.2, a, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    contornar(ctx, 1.5);
  }
  ctx.beginPath();
  ctx.arc(x, y, t * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#e9c34a';
  ctx.fill();
}

/** Laranja inteira, com brilho, poros da casca e o cabinho. */
function laranja(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = LARANJA;
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y + r * 0.2, r * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(200, 98, 26, 0.25)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.42, r * 0.3, r * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fill();
  ctx.fillStyle = LARANJA_FUNDA;
  for (const [px, py] of [[0.3, -0.1], [0.1, 0.35], [-0.3, 0.25], [0.45, 0.3], [-0.05, 0.05], [0.2, 0.6]]) {
    ctx.fillRect(x + px * r - 1.5, y + py * r - 1.5, 3, 3);
  }
  ctx.beginPath();
  ctx.arc(x + r * 0.05, y - r * 0.92, r * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = FOLHA;
  ctx.fill();
}

/** Meia laranja vista de frente: casca, parte branca, polpa e gomos. */
function metade(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = LARANJA;
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
  ctx.fillStyle = '#fff1d6';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
  ctx.fillStyle = LARANJA_CLARA;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#fff1d6';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1);
    ctx.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#fff1d6';
  ctx.fill();
}

/** Casca em espiral, como a do enfeite de baixo do rótulo. */
function casca(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0.3, Math.PI * 1.7);
  ctx.lineWidth = r * 0.55;
  ctx.strokeStyle = LARANJA;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = TRACO;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.28, 0.3, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0.3, Math.PI * 1.7);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

/**
 * Faixa do alto, com a borda de baixo ondulada, como a da foto recortada do
 * rótulo real. Quatro repetições de 520 px fecham a volta: cada sabor desenha
 * as suas frutas em cada repetição.
 */
function faixa(ctx: CanvasRenderingContext2D, cor: string, frutas: (base: number, r: number) => void) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(L, 0);
  for (let x = L; x >= 0; x -= 8) {
    ctx.lineTo(x, FAIXA + Math.sin((x / L) * Math.PI * 24) * A * 0.025);
  }
  ctx.closePath();
  ctx.fillStyle = cor;
  ctx.fill();
  ctx.clip();
  const r = A * 0.15;
  for (let base = 0; base < L; base += 520) frutas(base, r);
  ctx.restore();
}

/** Laranjas grandes, meias laranjas, folhas e flores de laranjeira. */
function frutasDaLaranja(ctx: CanvasRenderingContext2D, base: number, r: number) {
  folha(ctx, base - 10, FAIXA * 0.25, r * 1.5, -0.5);
  laranja(ctx, base + 70, FAIXA * 0.62, r * 1.25);
  folha(ctx, base + 150, FAIXA * 0.18, r * 1.4, 0.35, FOLHA_CLARA);
  laranja(ctx, base + 205, FAIXA * 0.4, r * 1.1);
  flor(ctx, base + 262, FAIXA * 0.2, r * 0.55);
  flor(ctx, base + 290, FAIXA * 0.38, r * 0.45);
  folha(ctx, base + 300, FAIXA * 0.75, r * 1.3, 2.7);
  metade(ctx, base + 360, FAIXA * 0.42, r * 1.05);
  folha(ctx, base + 420, FAIXA * 0.12, r * 1.2, 0.9, FOLHA_CLARA);
  metade(ctx, base + 455, FAIXA * 0.78, r * 0.9);
  laranja(ctx, base + 500, FAIXA * 0.3, r * 1.0);
}

/** Morango com sementes e coroa de folhas. */
function morango(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, giro: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, t);
  ctx.bezierCurveTo(-t * 0.95, t * 0.4, -t * 0.9, -t * 0.6, 0, -t * 0.5);
  ctx.bezierCurveTo(t * 0.9, -t * 0.6, t * 0.95, t * 0.4, 0, t);
  ctx.fillStyle = '#c8323f';
  ctx.fill();
  contornar(ctx);
  ctx.fillStyle = '#f3d27a';
  for (const [sx, sy] of [[-0.35, -0.15], [0, -0.2], [0.35, -0.15], [-0.25, 0.2], [0.25, 0.2], [0, 0.45], [-0.45, 0.1], [0.45, 0.1]]) {
    ctx.beginPath();
    ctx.ellipse(sx * t, sy * t, 1.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-t * 0.55, -t * 0.6);
  ctx.lineTo(-t * 0.15, -t * 0.42);
  ctx.lineTo(0, -t * 0.85);
  ctx.lineTo(t * 0.15, -t * 0.42);
  ctx.lineTo(t * 0.55, -t * 0.6);
  ctx.lineTo(0, -t * 0.35);
  ctx.closePath();
  ctx.fillStyle = FOLHA_CLARA;
  ctx.fill();
  contornar(ctx, 2);
  ctx.restore();
}

/** Framboesa: bolinhas agrupadas. */
function framboesa(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const r = t * 0.26;
  const gomos = [[-1, -1], [0, -1.1], [1, -1], [-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1.1], [1, 1], [0, 2]];
  for (const [cx, cy] of gomos) {
    ctx.beginPath();
    ctx.arc(x + cx * r * 0.95, y + cy * r * 0.9, r, 0, Math.PI * 2);
    ctx.fillStyle = '#d0485e';
    ctx.fill();
    contornar(ctx, 2);
  }
}

/** Mirtilo (blueberry), com a coroinha em cima. */
function mirtilo(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.beginPath();
  ctx.arc(x, y, t * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#4b3a6a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y - t * 0.12, t * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#2c2240';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - t * 0.15, y - t * 0.2, t * 0.12, t * 0.07, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fill();
}

/** Par de cerejas no cabinho. */
function cereja(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = TRACO;
  ctx.beginPath();
  ctx.moveTo(x - t * 0.35, y + t * 0.2);
  ctx.quadraticCurveTo(x - t * 0.1, y - t * 0.5, x + t * 0.1, y - t * 0.75);
  ctx.moveTo(x + t * 0.35, y + t * 0.25);
  ctx.quadraticCurveTo(x + t * 0.25, y - t * 0.4, x + t * 0.1, y - t * 0.75);
  ctx.stroke();
  for (const [cx, cy] of [[-0.35, 0.35], [0.35, 0.4]]) {
    ctx.beginPath();
    ctx.arc(x + cx * t, y + cy * t, t * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#a3192c';
    ctx.fill();
    contornar(ctx);
    ctx.beginPath();
    ctx.ellipse(x + cx * t - t * 0.1, y + cy * t - t * 0.1, t * 0.08, t * 0.05, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fill();
  }
  folha(ctx, x + t * 0.1, y - t * 0.75, t * 0.7, -0.4, FOLHA_CLARA);
}

/** Morangos, framboesas, mirtilos, cerejas e folhas. */
function frutasVermelhas(ctx: CanvasRenderingContext2D, base: number, r: number) {
  folha(ctx, base - 10, FAIXA * 0.25, r * 1.5, -0.5);
  morango(ctx, base + 70, FAIXA * 0.55, r * 1.3, -0.25);
  framboesa(ctx, base + 170, FAIXA * 0.38, r * 1.0);
  folha(ctx, base + 205, FAIXA * 0.72, r * 1.3, 2.6, FOLHA_CLARA);
  mirtilo(ctx, base + 250, FAIXA * 0.6, r * 1.1);
  mirtilo(ctx, base + 290, FAIXA * 0.32, r * 0.9);
  cereja(ctx, base + 360, FAIXA * 0.45, r * 1.1);
  morango(ctx, base + 450, FAIXA * 0.5, r * 1.15, 0.3);
  folha(ctx, base + 480, FAIXA * 0.12, r * 1.1, 0.9, FOLHA_CLARA);
}

/**
 * Contorno do selo da marca, como no rótulo real: topo em arco, laterais retas
 * e base reta com os cantos arredondados.
 */
function formaDoSelo(ctx: CanvasRenderingContext2D, cx: number, topo: number, base: number, meia: number) {
  const arco = (base - topo) * 0.42;
  const canto = 14;
  ctx.beginPath();
  ctx.moveTo(cx - meia, base - canto);
  ctx.lineTo(cx - meia, topo + arco);
  ctx.bezierCurveTo(cx - meia, topo + arco * 0.2, cx - meia * 0.55, topo, cx, topo);
  ctx.bezierCurveTo(cx + meia * 0.55, topo, cx + meia, topo + arco * 0.2, cx + meia, topo + arco);
  ctx.lineTo(cx + meia, base - canto);
  ctx.quadraticCurveTo(cx + meia, base, cx + meia - canto, base);
  ctx.lineTo(cx - meia + canto, base);
  ctx.quadraticCurveTo(cx - meia, base, cx - meia, base - canto);
  ctx.closePath();
}

/** Selo da marca: a árvore e o letreiro do logo, e "Produtos artesanais". */
function seloDaMarca(
  ctx: CanvasRenderingContext2D,
  arvore: HTMLImageElement | null,
  nome: HTMLImageElement | null,
  fonte: string,
) {
  const topo = A * 0.07;
  const base = A * 0.53;
  const meia = 150;

  formaDoSelo(ctx, MEIO, topo, base, meia);
  ctx.fillStyle = PAPEL;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = TRACO;
  ctx.stroke();

  if (arvore) {
    const altura = A * 0.215;
    const largura = (altura * arvore.naturalWidth) / arvore.naturalHeight;
    ctx.drawImage(arvore, MEIO - largura / 2, topo + A * 0.028, largura, altura);
  }

  if (nome) {
    const largura = 232;
    const altura = (largura * nome.naturalHeight) / nome.naturalWidth;
    ctx.drawImage(nome, MEIO - largura / 2, A * 0.315, largura, altura);
  }

  ctx.fillStyle = TRACO;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 12px ${fonte}`;
  const texto = 'PRODUTOS ARTESANAIS';
  const ty = base - A * 0.025;
  ctx.fillText(texto, MEIO, ty);
  const metade = ctx.measureText(texto).width / 2;
  ctx.fillRect(MEIO - metade - 22, ty - 5, 14, 1.5);
  ctx.fillRect(MEIO + metade + 8, ty - 5, 14, 1.5);
}

/** Folhinha laranja embaixo de "Laranja", entre dois filetes. */
function folhinha(ctx: CanvasRenderingContext2D, cor: string) {
  ctx.save();
  ctx.translate(MEIO + 6, A * 0.79);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(0, -7, 9, 0);
  ctx.quadraticCurveTo(0, 7, -8, 0);
  ctx.fillStyle = cor;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(63, 29, 11, 0.35)';
  ctx.fillRect(MEIO - 120, A * 0.79, 100, 1.2);
  ctx.fillRect(MEIO + 26, A * 0.79, 100, 1.2);
}

/** Laranja, meia laranja, casca, folhas e flor embaixo do nome, sobre um traço curvo. */
function enfeiteDaLaranja(ctx: CanvasRenderingContext2D) {
  const x = MEIO - 14;
  const y = A * 0.89;
  const r = A * 0.068;
  ctx.beginPath();
  ctx.moveTo(x - 115, y + r * 0.9);
  ctx.quadraticCurveTo(x, y + r * 1.7, x + 125, y + r * 0.6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.4)';
  ctx.stroke();
  folha(ctx, x - 40, y - r * 0.6, r * 2.4, 3.5);
  folha(ctx, x + 60, y - r * 0.9, r * 2.2, -0.4);
  folha(ctx, x + 66, y + r * 0.4, r * 1.8, 0.5);
  laranja(ctx, x - 22, y, r * 1.15);
  metade(ctx, x + 32, y + r * 0.25, r * 1.1);
  casca(ctx, x - 6, y + r * 0.95, r * 0.42);
  flor(ctx, x - 62, y + r * 0.6, r * 0.7);
}

/** Morango, framboesa, mirtilos e folhas embaixo do nome, sobre um traço curvo. */
function enfeiteVermelho(ctx: CanvasRenderingContext2D) {
  const x = MEIO - 10;
  const y = A * 0.89;
  const r = A * 0.068;
  ctx.beginPath();
  ctx.moveTo(x - 115, y + r * 0.9);
  ctx.quadraticCurveTo(x, y + r * 1.7, x + 125, y + r * 0.6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.4)';
  ctx.stroke();
  folha(ctx, x - 40, y - r * 0.6, r * 2.4, 3.5);
  folha(ctx, x + 60, y - r * 0.9, r * 2.2, -0.4);
  morango(ctx, x - 22, y + r * 0.1, r * 1.3, -0.2);
  framboesa(ctx, x + 26, y, r * 1.1);
  mirtilo(ctx, x + 62, y + r * 0.5, r * 1.1);
  mirtilo(ctx, x - 62, y + r * 0.6, r * 0.9);
}

/** Selo redondo "Frutas selecionadas", à direita do nome, com uma rodela no meio. */
function seloFrutas(ctx: CanvasRenderingContext2D, fonte: string, miolo: (x: number, y: number) => void) {
  const x = MEIO + 270;
  const y = A * 0.61;
  const r = 40;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = PAPEL;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = TRACO;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 5, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.stroke();
  miolo(x, y);
  // Texto em volta, em arco: "FRUTAS" em cima e "SELECIONADAS" embaixo.
  ctx.fillStyle = TRACO;
  ctx.font = `800 8px ${fonte}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const arco = (texto: string, centro: number, sentido: 1 | -1) => {
    const passo = 0.19;
    const inicio = centro - (sentido * (texto.length - 1) * passo) / 2;
    [...texto].forEach((letra, i) => {
      const a = inicio + sentido * i * passo;
      ctx.save();
      ctx.translate(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14));
      ctx.rotate(a + (sentido === 1 ? Math.PI / 2 : -Math.PI / 2));
      ctx.fillText(letra, 0, 0);
      ctx.restore();
    });
  };
  arco('FRUTAS', -Math.PI / 2, 1);
  arco('SELECIONADAS', Math.PI / 2, -1);
}

/** Painel escuro da lateral direita, com as letras miúdas só sugeridas. */
function painel(ctx: CanvasRenderingContext2D) {
  const x = MEIO + 300;
  const y = A * 0.2;
  ctx.fillStyle = '#2b2220';
  ctx.beginPath();
  ctx.roundRect(x, y, 96, A * 0.3, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(251, 246, 236, 0.75)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 12, y + 18 + i * 18, 40 + ((i * 13) % 26), 4);
}

/** Peso, embaixo, à direita. */
function peso(ctx: CanvasRenderingContext2D, fonte: string) {
  ctx.fillStyle = TRACO;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 40px ${fonte}`;
  ctx.fillText('250g', MEIO + 262, A * 0.87);
}

/** Tabela nutricional, só desenhada, atrás. */
function tabela(ctx: CanvasRenderingContext2D, fonte: string) {
  const x = MEIO + 470;
  const y = A * 0.1;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, 120, A * 0.8);
  ctx.lineWidth = 2;
  ctx.strokeStyle = TRACO;
  ctx.strokeRect(x, y, 120, A * 0.8);
  ctx.fillStyle = TRACO;
  ctx.textAlign = 'left';
  ctx.font = `800 12px ${fonte}`;
  ctx.fillText('INFORMAÇÃO', x + 8, y + 20);
  ctx.fillText('NUTRICIONAL', x + 8, y + 34);
  for (let i = 0; i < 11; i++) {
    const linha = y + 50 + i * 24;
    ctx.fillRect(x + 8, linha, 104, 1.5);
    ctx.fillRect(x + 8, linha + 8, 40 + ((i * 37) % 50), 5);
  }
}

/** Limão-siciliano inteiro: oval, com as duas pontinhas e poros na casca. */
function limao(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-r * 1.25, 0);
  ctx.bezierCurveTo(-r * 1.1, -r * 0.95, r * 1.1, -r * 0.95, r * 1.25, 0);
  ctx.bezierCurveTo(r * 1.1, r * 0.95, -r * 1.1, r * 0.95, -r * 1.25, 0);
  ctx.fillStyle = '#f4d23c';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.38, r * 0.35, r * 0.14, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fill();
  ctx.fillStyle = '#d6aa1c';
  for (const [px, py] of [[0.3, 0.1], [-0.1, 0.3], [0.6, -0.2], [-0.5, 0.15], [0.1, -0.1]]) {
    ctx.fillRect(px * r - 1.5, py * r - 1.5, 3, 3);
  }
  ctx.restore();
}

/** Rodela de limão-siciliano: casca amarela, parte branca e gomos claros. */
function rodelaDeLimao(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f4d23c';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.86, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbe6';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = '#f8e27a';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#fffbe6';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1);
    ctx.lineTo(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76);
    ctx.stroke();
  }
}

/** Pimenta dedo-de-moça, comprida e curvada, com o cabinho verde. */
function pimenta(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, giro: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-t * 0.9, -t * 0.12);
  ctx.quadraticCurveTo(0, -t * 0.32, t * 0.95, t * 0.18);
  ctx.quadraticCurveTo(t * 0.1, t * 0.2, -t * 0.9, t * 0.14);
  ctx.closePath();
  ctx.fillStyle = '#c62a22';
  ctx.fill();
  contornar(ctx, 2.5);
  ctx.beginPath();
  ctx.ellipse(-t * 0.95, 0, t * 0.12, t * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = FOLHA_CLARA;
  ctx.fill();
  contornar(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(-t * 0.5, -t * 0.12);
  ctx.quadraticCurveTo(0, -t * 0.22, t * 0.5, -t * 0.02);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.stroke();
  ctx.restore();
}

/** Raminho de tomilho: um talo fino com folhinhas miúdas. */
function tomilho(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, giro: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(t, 0);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#4a5b2e';
  ctx.stroke();
  ctx.fillStyle = FOLHA_CLARA;
  for (let i = 1; i <= 6; i++) {
    const px = (i / 7) * t;
    for (const lado of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(px, lado * t * 0.06, t * 0.05, t * 0.03, lado * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Limões, rodelas, pimentas dedo-de-moça, tomilho e folhas. */
function frutasDoLimao(ctx: CanvasRenderingContext2D, base: number, r: number) {
  folha(ctx, base - 10, FAIXA * 0.25, r * 1.5, -0.5);
  limao(ctx, base + 75, FAIXA * 0.58, r * 1.0, -0.2);
  tomilho(ctx, base + 140, FAIXA * 0.2, r * 1.6, 0.3);
  rodelaDeLimao(ctx, base + 215, FAIXA * 0.48, r * 1.0);
  pimenta(ctx, base + 300, FAIXA * 0.3, r * 1.1, 0.4);
  folha(ctx, base + 300, FAIXA * 0.78, r * 1.2, 2.7, FOLHA_CLARA);
  limao(ctx, base + 390, FAIXA * 0.55, r * 0.95, 0.25);
  rodelaDeLimao(ctx, base + 470, FAIXA * 0.36, r * 0.85);
  pimenta(ctx, base + 470, FAIXA * 0.85, r * 0.9, -0.3);
}

/** Limão, rodela, pimenta e tomilho embaixo do nome, sobre um traço curvo. */
function enfeiteDoLimao(ctx: CanvasRenderingContext2D) {
  const x = MEIO - 10;
  const y = A * 0.9;
  const r = A * 0.068;
  ctx.beginPath();
  ctx.moveTo(x - 115, y + r * 0.9);
  ctx.quadraticCurveTo(x, y + r * 1.7, x + 125, y + r * 0.6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.4)';
  ctx.stroke();
  tomilho(ctx, x - 95, y + r * 0.3, r * 2.2, -0.2);
  folha(ctx, x + 58, y - r * 0.9, r * 2.0, -0.4);
  limao(ctx, x - 24, y, r * 1.0, -0.15);
  rodelaDeLimao(ctx, x + 30, y + r * 0.2, r * 1.05);
  pimenta(ctx, x + 70, y + r * 0.6, r * 1.3, -0.25);
}

/* ---------- Frutas e legumes dos outros sabores ---------- */

/** Peça desenhada: posição, tamanho e giro. As listas de cada rótulo usam esta forma. */
type Peca = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number) => void;

const pecaFolha: Peca = (ctx, x, y, r, giro) => folha(ctx, x, y, r * 1.4, giro);
const pecaFolhaClara: Peca = (ctx, x, y, r, giro) => folha(ctx, x, y, r * 1.3, giro, FOLHA_CLARA);
const pecaLaranja: Peca = (ctx, x, y, r) => laranja(ctx, x, y, r);
const pecaMetade: Peca = (ctx, x, y, r) => metade(ctx, x, y, r);
const pecaFlor: Peca = (ctx, x, y, r) => flor(ctx, x, y, r * 0.5);
const pecaPimenta: Peca = (ctx, x, y, r, giro) => pimenta(ctx, x, y, r * 1.1, giro);

/** Mexerica: mais achatada e mais funda que a laranja, com folhinha. */
const mexerica: Peca = (ctx, x, y, r, giro) => {
  folha(ctx, x + r * 0.1, y - r * 0.7, r * 0.9, -0.6 + giro);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.05, r * 0.85, giro, 0, Math.PI * 2);
  ctx.fillStyle = '#ec7d1c';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.3, r * 0.3, r * 0.14, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fill();
};

/** Gomo de mexerica, em meia-lua. */
const gomo: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(0, -r * 1.1, r, 0);
  ctx.quadraticCurveTo(0, -r * 0.35, -r, 0);
  ctx.fillStyle = '#f7a84a';
  ctx.fill();
  contornar(ctx, 2);
  ctx.restore();
};

/** Tira de casca de laranja, ondulada. */
const tiraDeCasca: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.bezierCurveTo(-r * 0.4, -r * 0.5, r * 0.3, r * 0.5, r, -r * 0.1);
  ctx.lineWidth = r * 0.32;
  ctx.lineCap = 'round';
  ctx.strokeStyle = TRACO;
  ctx.stroke();
  ctx.lineWidth = r * 0.22;
  ctx.strokeStyle = '#f08a1c';
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
};

/** Maracujá cortado ao meio: casca amarela, polpa com sementes. */
const maracuja: Peca = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c23a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = '#f7e6a8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = '#e9a92a';
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, 2.5, 3.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** Manga inteira: oval inclinada, amarela com bochecha avermelhada. */
const manga: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 1.1, -r * 0.9, r * 1.0, r * 0.9, 0, r);
  ctx.bezierCurveTo(-r * 0.9, r * 0.9, -r * 0.8, -r * 0.6, 0, -r);
  ctx.fillStyle = '#f3b43a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(r * 0.35, -r * 0.2, r * 0.35, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(214, 74, 40, 0.45)';
  ctx.fill();
  ctx.restore();
  folha(ctx, x, y - r * 0.95, r * 0.9, -0.9 + giro);
};

/** Cubos de manga, em grade. */
const cubosDeManga: Peca = (ctx, x, y, r) => {
  ctx.fillStyle = '#f6b23e';
  for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
    ctx.beginPath();
    ctx.roundRect(x + dx * r - r * 0.4, y + dy * r - r * 0.4, r * 0.8, r * 0.8, 4);
    ctx.fill();
    contornar(ctx, 2);
  }
};

/** Bagas de cardamomo: vagens verdes pequenas. */
const cardamomo: Peca = (ctx, x, y, r, giro) => {
  for (const [dx, dy, g] of [[0, 0, 0.4], [r * 0.6, r * 0.3, -0.5], [-r * 0.5, r * 0.4, 1.1]]) {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(giro + g);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8fa65a';
    ctx.fill();
    contornar(ctx, 2);
    ctx.restore();
  }
};

/** Abacaxi inteiro: corpo com losangos e coroa de folhas. */
const abacaxi: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.fillStyle = FOLHA_CLARA;
  for (const [dx, g, h] of [[-0.25, -0.5, 1.0], [0, 0, 1.2], [0.25, 0.5, 1.0]]) {
    ctx.save();
    ctx.translate(dx * r, -r * 0.8);
    ctx.rotate(g);
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, 0);
    ctx.lineTo(0, -r * h);
    ctx.lineTo(r * 0.12, 0);
    ctx.closePath();
    ctx.fill();
    contornar(ctx, 2);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, r * 0.1, r * 0.7, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e9b23a';
  ctx.fill();
  contornar(ctx);
  ctx.save();
  ctx.clip();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#a8701a';
  for (let k = -3; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(-r, k * r * 0.35 - r);
    ctx.lineTo(r, k * r * 0.35 + r * 0.6);
    ctx.moveTo(r, k * r * 0.35 - r);
    ctx.lineTo(-r, k * r * 0.35 + r * 0.6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
};

/** Fatia de abacaxi em triângulo, com a casca. */
const fatiaDeAbacaxi: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.6);
  ctx.lineTo(r, r * 0.6);
  ctx.lineTo(0, -r * 0.8);
  ctx.closePath();
  ctx.fillStyle = '#f7da6a';
  ctx.fill();
  contornar(ctx);
  ctx.fillStyle = '#b07a1f';
  ctx.fillRect(-r, r * 0.42, r * 2, r * 0.18);
  ctx.restore();
};

/** Pera inteira, verde-amarelada, com cabinho. */
const pera: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.45, -r, r * 0.35, -r * 0.2, r * 0.75, r * 0.35);
  ctx.bezierCurveTo(r * 0.95, r * 1.0, -r * 0.95, r * 1.0, -r * 0.75, r * 0.35);
  ctx.bezierCurveTo(-r * 0.35, -r * 0.2, -r * 0.45, -r, 0, -r);
  ctx.fillStyle = '#c9c24a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, r * 0.3, r * 0.18, r * 0.3, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.1, -r * 1.3, r * 0.3, -r * 1.4);
  ctx.lineWidth = 3;
  ctx.strokeStyle = TRACO;
  ctx.stroke();
  ctx.restore();
};

/** Taça de vinho tinto. */
const taca: Peca = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.moveTo(x - r * 0.6, y - r);
  ctx.quadraticCurveTo(x - r * 0.6, y + r * 0.1, x, y + r * 0.15);
  ctx.quadraticCurveTo(x + r * 0.6, y + r * 0.1, x + r * 0.6, y - r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fill();
  contornar(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(x - r * 0.55, y - r * 0.45);
  ctx.quadraticCurveTo(x - r * 0.55, y + r * 0.08, x, y + r * 0.1);
  ctx.quadraticCurveTo(x + r * 0.55, y + r * 0.08, x + r * 0.55, y - r * 0.45);
  ctx.closePath();
  ctx.fillStyle = '#7a1c2e';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = TRACO;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.15);
  ctx.lineTo(x, y + r * 0.9);
  ctx.moveTo(x - r * 0.4, y + r * 0.9);
  ctx.lineTo(x + r * 0.4, y + r * 0.9);
  ctx.stroke();
};

/** Berinjela roxa, com o cálice verde. */
const berinjela: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, -r * 0.2);
  ctx.bezierCurveTo(-r * 0.2, -r * 0.6, r * 1.3, -r * 0.4, r * 1.2, r * 0.2);
  ctx.bezierCurveTo(r * 1.1, r * 0.8, -r * 0.2, r * 0.5, -r * 0.6, -r * 0.2);
  ctx.fillStyle = '#4b2a5c';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(-r * 0.6, -r * 0.2, r * 0.25, r * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = FOLHA_CLARA;
  ctx.fill();
  contornar(ctx, 2);
  ctx.beginPath();
  ctx.ellipse(r * 0.3, -r * 0.15, r * 0.35, r * 0.08, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fill();
  ctx.restore();
};

/** Pimentão em gomos, vermelho ou amarelo. */
function pimentao(cor: string): Peca {
  return (ctx, x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.8, y - r * 0.4);
    ctx.bezierCurveTo(x - r * 0.9, y + r * 0.6, x - r * 0.3, y + r * 0.9, x, y + r * 0.7);
    ctx.bezierCurveTo(x + r * 0.3, y + r * 0.9, x + r * 0.9, y + r * 0.6, x + r * 0.8, y - r * 0.4);
    ctx.quadraticCurveTo(x, y - r * 0.8, x - r * 0.8, y - r * 0.4);
    ctx.fillStyle = cor;
    ctx.fill();
    contornar(ctx);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.6);
    ctx.lineTo(x + r * 0.1, y - r * 1.0);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3f6a3a';
    ctx.stroke();
  };
}

/** Azeitona verde. */
const azeitona: Peca = (ctx, x, y, r, giro) => {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.55, r * 0.4, giro, 0, Math.PI * 2);
  ctx.fillStyle = '#7d8a3a';
  ctx.fill();
  contornar(ctx, 2);
};

/** Damasco inteiro: redondo, laranja-dourado, com o vinco e a bochecha corada. */
const damasco: Peca = (ctx, x, y, r, giro) => {
  folha(ctx, x + r * 0.2, y - r * 0.85, r * 0.9, -0.7 + giro);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f2a03a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(x + r * 0.35, y - r * 0.1, r * 0.45, r * 0.55, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(214, 90, 40, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.1, y - r * 0.95);
  ctx.quadraticCurveTo(x - r * 0.45, y, x - r * 0.1, y + r * 0.95);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.45)';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.45, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fill();
};

/** Metade de damasco, com o caroço marrom. */
const metadeDeDamasco: Peca = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ef9a32';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.84, 0, Math.PI * 2);
  ctx.fillStyle = '#f9c066';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.36, r * 0.46, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#7a4a24';
  ctx.fill();
  contornar(ctx, 2);
};

/** Amora: cacho de bolinhas roxo-escuras, com brilho e o cabinho de folhas. */
const amora: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  const b = r * 0.28;
  const gomos = [[-1, -1.6], [0, -1.7], [1, -1.6], [-1.5, -0.6], [-0.5, -0.6], [0.5, -0.6], [1.5, -0.6], [-1, 0.4], [0, 0.4], [1, 0.4], [-0.5, 1.3], [0.5, 1.3], [0, 2.1]];
  for (const [cx, cy] of gomos) {
    ctx.beginPath();
    ctx.arc(cx * b * 0.95, cy * b * 0.9, b, 0, Math.PI * 2);
    ctx.fillStyle = '#3a1f3e';
    ctx.fill();
    contornar(ctx, 1.6);
    ctx.beginPath();
    ctx.arc(cx * b * 0.95 - b * 0.3, cy * b * 0.9 - b * 0.3, b * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fill();
  }
  for (const g of [-0.9, 0, 0.9]) {
    ctx.save();
    ctx.translate(0, -r * 0.75);
    ctx.rotate(g - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.12, r * 0.42, 0);
    ctx.quadraticCurveTo(r * 0.2, r * 0.12, 0, 0);
    ctx.fillStyle = FOLHA_CLARA;
    ctx.fill();
    contornar(ctx, 1.5);
    ctx.restore();
  }
  ctx.restore();
};

/** Goiaba inteira: verde-amarelada, oval, com a coroinha. */
const goiaba: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.85, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b8c25a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(r * 0.25, r * 0.15, r * 0.4, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(226, 120, 110, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.2, r * 0.1, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.95, r * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#6a5a2a';
  ctx.fill();
  ctx.restore();
};

/** Goiaba cortada ao meio: casca verde, polpa rosa e sementinhas. */
const metadeDeGoiaba: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.85, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b8c25a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.72, r * 0.87, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f08a8c';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.4, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e46a72';
  ctx.fill();
  ctx.fillStyle = '#f7e2c0';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.36, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

/** Pêssego inteiro: dourado com bochecha vermelha, vinco e folha. */
const pessego: Peca = (ctx, x, y, r, giro) => {
  folha(ctx, x + r * 0.15, y - r * 0.9, r * 1.0, -0.6 + giro);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f3a650';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.ellipse(x + r * 0.3, y - r * 0.05, r * 0.55, r * 0.7, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(206, 60, 50, 0.45)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.05, y - r * 0.95);
  ctx.quadraticCurveTo(x - r * 0.5, y, x - r * 0.05, y + r * 0.95);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.45)';
  ctx.stroke();
};

/** Pêssego cortado ao meio, com o caroço rugoso. */
const metadeDePessego: Peca = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#e8854a';
  ctx.fill();
  contornar(ctx);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c26a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.34, r * 0.46, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#9a5a34';
  ctx.fill();
  contornar(ctx, 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.6)';
  for (const dy of [-0.2, 0, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.18, y + dy * r);
    ctx.lineTo(x + r * 0.18, y + dy * r + r * 0.05);
    ctx.stroke();
  }
};

/** Raminho de hortelã: folhas ovais serrilhadas, verde-vivo, com nervura. */
const hortela: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.lineTo(0, -r * 0.6);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#3f6a3a';
  ctx.stroke();
  for (const [dy, lado, t] of [[-0.7, 0, 0.55], [-0.2, -1, 0.5], [-0.2, 1, 0.5], [0.35, -1, 0.45], [0.35, 1, 0.45]]) {
    ctx.save();
    ctx.translate(0, dy * r);
    ctx.rotate(lado * 1.0);
    ctx.beginPath();
    const c = r * t;
    ctx.moveTo(0, 0);
    // Borda serrilhada: pequenos dentes dos dois lados da folha.
    for (let k = 1; k <= 6; k++) ctx.lineTo((k % 2 ? 0.42 : 0.34) * c * Math.sin((k / 6) * Math.PI), -(k / 6) * c * 1.6);
    for (let k = 6; k >= 0; k--) ctx.lineTo(-(k % 2 ? 0.42 : 0.34) * c * Math.sin((k / 6) * Math.PI), -(k / 6) * c * 1.6);
    ctx.closePath();
    ctx.fillStyle = '#4f9a48';
    ctx.fill();
    contornar(ctx, 1.6);
    ctx.beginPath();
    ctx.moveTo(0, -c * 0.15);
    ctx.lineTo(0, -c * 1.4);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
};

/** Raiz de gengibre: bege, com nós arredondados e uma ponta cortada. */
const gengibre: Peca = (ctx, x, y, r, giro) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  const nos: [number, number, number, number][] = [
    [-0.55, 0.05, 0.42, 0.3],
    [0, 0, 0.5, 0.32],
    [0.5, 0.1, 0.38, 0.27],
    [0.15, -0.38, 0.22, 0.3],
    [-0.3, -0.32, 0.2, 0.26],
  ];
  for (const [cx, cy, rx, ry] of nos) {
    ctx.beginPath();
    ctx.ellipse(cx * r, cy * r, rx * r, ry * r, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d9b77a';
    ctx.fill();
    contornar(ctx, 2);
  }
  ctx.beginPath();
  ctx.ellipse(0.85 * r, 0.1 * r, 0.12 * r, 0.2 * r, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f3e2a6';
  ctx.fill();
  contornar(ctx, 1.5);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.45)';
  for (const cx of [-0.4, 0.1, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(cx * r, -0.18 * r);
    ctx.lineTo(cx * r + 0.05 * r, 0.18 * r);
    ctx.stroke();
  }
  ctx.restore();
};

/** Pimenta vermelha redonda, para a geleia de pimenta agridoce. */
const pimentaVermelha: Peca = (ctx, x, y, r, giro) => pimenta(ctx, x, y, r * 1.2, giro);

/** Desenha uma lista de peças: [peça, deslocamento x, altura (fração), escala, giro]. */
type Item = [Peca, number, number, number, number];
const naFaixa = (itens: Item[]) => (ctx: CanvasRenderingContext2D, base: number, r: number) => {
  for (const [peca, dx, fy, escala, giro] of itens) peca(ctx, base + dx, FAIXA * fy, r * escala, giro);
};

/** Enfeite embaixo do nome, com o mesmo traço curvo dos outros rótulos. */
const embaixo = (itens: Item[]) => (ctx: CanvasRenderingContext2D) => {
  const x = MEIO - 10;
  const y = A * 0.9;
  const r = A * 0.068;
  ctx.beginPath();
  ctx.moveTo(x - 115, y + r * 0.9);
  ctx.quadraticCurveTo(x, y + r * 1.7, x + 125, y + r * 0.6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(63, 29, 11, 0.4)';
  ctx.stroke();
  for (const [peca, dx, dy, escala, giro] of itens) peca(ctx, x + dx, y + dy * r, r * escala, giro);
};

export type TipoDeRotulo =
  | 'laranja'
  | 'frutas-vermelhas'
  | 'limao-siciliano'
  | 'frutas-amarelas'
  | 'mexirica'
  | 'laranja-baia'
  | 'abacaxi'
  | 'pimenta-agridoce'
  | 'damasco-laranja'
  | 'amora'
  | 'goiaba'
  | 'pessego'
  | 'abacaxi-pimenta'
  | 'abacaxi-hortela'
  | 'laranja-gengibre'
  | 'manga-cardamomo'
  | 'peras-ao-vinho'
  | 'caponata'
  | 'cinza';

/** O que muda de um rótulo para o outro. O resto do modelo é o mesmo. */
const ROTULOS: Record<
  TipoDeRotulo,
  {
    faixa: string;
    frutas: (ctx: CanvasRenderingContext2D, base: number, r: number) => void;
    nome: string;
    /** Primeira linha, acima do nome. Padrão: "GELEIA DE". */
    prefixo?: string;
    /** Linha pequena embaixo do nome, no lugar da folhinha (ex.: "com casquinhas"). */
    subtitulo?: string;
    corDoNome: string;
    tamanhoDoNome: number;
    enfeite: (ctx: CanvasRenderingContext2D) => void;
    miolo: (ctx: CanvasRenderingContext2D, x: number, y: number) => void;
  }
> = {
  laranja: {
    faixa: FAIXA_COR,
    frutas: frutasDaLaranja,
    nome: 'LARANJA',
    corDoNome: NOME,
    tamanhoDoNome: 50,
    enfeite: enfeiteDaLaranja,
    miolo: (ctx, x, y) => metade(ctx, x, y, 11),
  },
  'frutas-vermelhas': {
    faixa: '#b8404f',
    frutas: frutasVermelhas,
    nome: 'FRUTAS VERMELHAS',
    corDoNome: '#8e2d3a',
    tamanhoDoNome: 33,
    enfeite: enfeiteVermelho,
    miolo: (ctx, x, y) => morango(ctx, x, y + 2, 13, 0),
  },
  'limao-siciliano': {
    faixa: '#f1c641',
    frutas: frutasDoLimao,
    nome: 'LIMÃO SICILIANO',
    corDoNome: '#8a6a08',
    tamanhoDoNome: 36,
    enfeite: enfeiteDoLimao,
    miolo: (ctx, x, y) => rodelaDeLimao(ctx, x, y, 11),
  },
  'frutas-amarelas': {
    faixa: '#f2c447',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [maracuja, 75, 0.55, 1.1, 0],
      [manga, 190, 0.45, 1.0, 0.4],
      [pecaFolhaClara, 260, 0.8, 1.0, 2.7],
      [maracuja, 320, 0.35, 0.9, 0],
      [cubosDeManga, 410, 0.6, 0.9, 0],
      [manga, 480, 0.3, 0.8, -0.3],
    ]),
    nome: 'FRUTAS AMARELAS',
    corDoNome: '#a86a0c',
    tamanhoDoNome: 34,
    enfeite: embaixo([
      [pecaFolha, -60, -0.4, 1.4, 3.5],
      [maracuja, -22, 0, 1.1, 0],
      [manga, 32, 0.1, 1.0, 0.5],
      [pecaFolha, 70, -0.6, 1.2, -0.4],
    ]),
    miolo: (ctx, x, y) => maracuja(ctx, x, y, 11, 0),
  },
  mexirica: {
    faixa: '#f2a24a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [mexerica, 75, 0.58, 1.15, 0],
      [gomo, 160, 0.35, 0.9, 0.3],
      [pecaFlor, 215, 0.2, 1.0, 0],
      [mexerica, 280, 0.45, 1.0, 0.2],
      [pecaFolhaClara, 350, 0.8, 1.0, 2.7],
      [gomo, 400, 0.65, 0.8, -0.4],
      [mexerica, 470, 0.32, 0.9, -0.1],
    ]),
    nome: 'MEXIRICA',
    corDoNome: '#c25a12',
    tamanhoDoNome: 48,
    enfeite: embaixo([
      [pecaFolha, -60, -0.4, 1.4, 3.5],
      [mexerica, -20, 0, 1.0, 0],
      [gomo, 30, 0.3, 0.9, 0.2],
      [gomo, 62, 0.4, 0.8, -0.3],
      [pecaFolha, 70, -0.7, 1.2, -0.4],
    ]),
    miolo: (ctx, x, y) => gomo(ctx, x, y + 4, 11, 0),
  },
  'laranja-baia': {
    faixa: '#e98d3a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pecaLaranja, 75, 0.6, 1.2, 0],
      [tiraDeCasca, 170, 0.3, 1.0, 0.4],
      [pecaMetade, 240, 0.5, 1.0, 0],
      [tiraDeCasca, 320, 0.75, 0.9, -0.3],
      [pecaLaranja, 390, 0.38, 1.05, 0],
      [tiraDeCasca, 470, 0.6, 0.9, 0.6],
    ]),
    nome: 'LARANJA BAÍA',
    subtitulo: 'com casquinhas',
    corDoNome: NOME,
    tamanhoDoNome: 42,
    enfeite: embaixo([
      [tiraDeCasca, -70, 0.2, 1.1, 0.3],
      [pecaLaranja, -22, 0, 1.15, 0],
      [pecaMetade, 32, 0.25, 1.1, 0],
      [tiraDeCasca, 78, 0.5, 1.0, -0.4],
    ]),
    miolo: (ctx, x, y) => tiraDeCasca(ctx, x, y, 10, 0.3),
  },
  abacaxi: {
    faixa: '#f0c84e',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [abacaxi, 80, 0.62, 1.0, 0],
      [fatiaDeAbacaxi, 180, 0.45, 0.9, 0.2],
      [pecaFolhaClara, 245, 0.8, 1.0, 2.7],
      [fatiaDeAbacaxi, 300, 0.35, 0.85, -0.3],
      [abacaxi, 400, 0.55, 0.9, 0.1],
      [fatiaDeAbacaxi, 480, 0.6, 0.8, 0.4],
    ]),
    nome: 'ABACAXI',
    corDoNome: '#a5700c',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [abacaxi, -22, 0.2, 0.85, 0],
      [fatiaDeAbacaxi, 30, 0.2, 0.9, 0],
      [fatiaDeAbacaxi, 70, 0.4, 0.75, 0.3],
    ]),
    miolo: (ctx, x, y) => fatiaDeAbacaxi(ctx, x, y, 11, 0),
  },
  'damasco-laranja': {
    faixa: '#f0ae5a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [damasco, 75, 0.55, 1.1, 0],
      [metadeDeDamasco, 170, 0.45, 1.0, 0],
      [pecaFolhaClara, 230, 0.82, 1.0, 2.7],
      [pecaLaranja, 290, 0.5, 1.1, 0],
      [pecaFlor, 345, 0.18, 1.0, 0],
      [pecaMetade, 395, 0.62, 1.0, 0],
      [damasco, 475, 0.35, 0.95, 0.3],
    ]),
    nome: 'DAMASCO',
    subtitulo: 'com laranja',
    corDoNome: '#a5520f',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [damasco, -24, 0, 1.05, 0],
      [metadeDeDamasco, 24, 0.15, 1.0, 0],
      [pecaMetade, 66, 0.35, 0.9, 0],
    ]),
    miolo: (ctx, x, y) => metadeDeDamasco(ctx, x, y, 11, 0),
  },
  amora: {
    faixa: '#6e3a5c',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [amora, 70, 0.55, 1.1, -0.2],
      [pecaFolhaClara, 140, 0.25, 1.1, 0.4],
      [amora, 200, 0.5, 1.0, 0.3],
      [amora, 290, 0.6, 1.1, 0],
      [pecaFolha, 350, 0.2, 1.1, 0.9],
      [amora, 400, 0.45, 0.95, -0.3],
      [amora, 480, 0.6, 1.0, 0.2],
    ]),
    nome: 'AMORA',
    corDoNome: '#4e1f3f',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [amora, -20, 0, 1.0, 0],
      [amora, 24, 0.2, 0.95, 0.3],
      [pecaFolha, 64, -0.6, 1.2, -0.4],
    ]),
    miolo: (ctx, x, y) => amora(ctx, x, y + 2, 12, 0),
  },
  goiaba: {
    faixa: '#e07a7c',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [goiaba, 75, 0.55, 1.05, -0.2],
      [metadeDeGoiaba, 170, 0.5, 1.0, 0.1],
      [pecaFolhaClara, 230, 0.2, 1.1, 0.4],
      [goiaba, 300, 0.6, 1.0, 0.3],
      [metadeDeGoiaba, 390, 0.42, 1.0, -0.2],
      [pecaFolha, 450, 0.8, 1.0, 2.7],
      [goiaba, 490, 0.35, 0.9, 0],
    ]),
    nome: 'GOIABA',
    corDoNome: '#a83c4a',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [goiaba, -22, 0, 1.0, -0.2],
      [metadeDeGoiaba, 26, 0.1, 1.0, 0.2],
      [pecaFolha, 66, -0.6, 1.2, -0.4],
    ]),
    miolo: (ctx, x, y) => metadeDeGoiaba(ctx, x, y, 12, 0),
  },
  pessego: {
    faixa: '#f0a86a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pessego, 75, 0.58, 1.1, 0],
      [metadeDePessego, 175, 0.45, 1.0, 0],
      [pecaFolhaClara, 235, 0.82, 1.0, 2.7],
      [pessego, 300, 0.5, 1.05, 0.2],
      [metadeDePessego, 395, 0.6, 0.95, 0],
      [pessego, 475, 0.35, 0.95, -0.2],
    ]),
    nome: 'PÊSSEGO',
    corDoNome: '#b4531e',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [pessego, -22, 0, 1.05, 0],
      [metadeDePessego, 28, 0.15, 1.0, 0],
      [pecaFolha, 68, -0.6, 1.2, -0.4],
    ]),
    miolo: (ctx, x, y) => metadeDePessego(ctx, x, y, 11, 0),
  },
  'abacaxi-pimenta': {
    faixa: '#f0c050',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [abacaxi, 80, 0.62, 1.0, 0],
      [pimentaVermelha, 170, 0.35, 0.9, 0.4],
      [fatiaDeAbacaxi, 240, 0.6, 0.9, 0.2],
      [pimentaVermelha, 320, 0.55, 0.9, -0.5],
      [abacaxi, 400, 0.55, 0.9, 0.1],
      [pimentaVermelha, 480, 0.3, 0.8, 0.8],
    ]),
    nome: 'ABACAXI',
    subtitulo: 'com pimenta',
    corDoNome: '#a5700c',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [fatiaDeAbacaxi, -26, 0.15, 0.9, 0],
      [pecaPimenta, 20, 0.2, 1.1, -0.3],
      [pecaPimenta, 62, 0.4, 1.0, 0.4],
    ]),
    miolo: (ctx, x, y) => pimenta(ctx, x, y, 12, -0.6),
  },
  'abacaxi-hortela': {
    faixa: '#e6c35a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [abacaxi, 80, 0.62, 1.0, 0],
      [hortela, 170, 0.5, 1.0, 0.3],
      [fatiaDeAbacaxi, 240, 0.6, 0.9, 0.2],
      [hortela, 320, 0.45, 1.0, -0.4],
      [abacaxi, 400, 0.55, 0.9, 0.1],
      [hortela, 480, 0.5, 0.9, 0.5],
    ]),
    nome: 'ABACAXI',
    subtitulo: 'com hortelã',
    corDoNome: '#a5700c',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [hortela, -66, 0, 1.0, -0.6],
      [fatiaDeAbacaxi, -20, 0.15, 0.9, 0],
      [abacaxi, 28, 0.2, 0.8, 0],
      [hortela, 70, 0, 1.0, 0.6],
    ]),
    miolo: (ctx, x, y) => hortela(ctx, x, y + 2, 12, 0),
  },
  'laranja-gengibre': {
    faixa: '#e99a45',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pecaLaranja, 75, 0.58, 1.15, 0],
      [gengibre, 175, 0.4, 1.0, 0.2],
      [pecaMetade, 255, 0.6, 1.0, 0],
      [pecaFlor, 300, 0.18, 1.0, 0],
      [gengibre, 360, 0.7, 0.9, -0.3],
      [pecaLaranja, 445, 0.38, 1.0, 0],
    ]),
    nome: 'LARANJA',
    subtitulo: 'com gengibre',
    corDoNome: NOME,
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -66, -0.4, 1.4, 3.5],
      [pecaLaranja, -26, 0, 1.05, 0],
      [gengibre, 30, 0.25, 0.95, 0.1],
      [pecaFolha, 72, -0.6, 1.1, -0.4],
    ]),
    miolo: (ctx, x, y) => gengibre(ctx, x, y, 10, 0),
  },
  'pimenta-agridoce': {
    faixa: '#d4543a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pimentaVermelha, 80, 0.5, 1.0, 0.3],
      [pimentaVermelha, 170, 0.3, 0.9, -0.4],
      [pecaFolhaClara, 230, 0.75, 1.0, 2.7],
      [pimentaVermelha, 300, 0.6, 1.0, 0.6],
      [pimentaVermelha, 390, 0.35, 0.9, -0.2],
      [pimentaVermelha, 470, 0.65, 0.8, 0.9],
    ]),
    nome: 'PIMENTA',
    subtitulo: 'agridoce',
    corDoNome: '#a52a1c',
    tamanhoDoNome: 48,
    enfeite: embaixo([
      [pecaFolha, -64, -0.4, 1.4, 3.5],
      [pecaPimenta, -18, 0, 1.2, -0.3],
      [pecaPimenta, 40, 0.3, 1.1, 0.4],
      [pecaFolha, 74, -0.6, 1.1, -0.4],
    ]),
    miolo: (ctx, x, y) => pimenta(ctx, x, y, 12, -0.6),
  },
  'manga-cardamomo': {
    faixa: '#f0aa3e',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [manga, 80, 0.55, 1.1, 0.4],
      [cardamomo, 170, 0.35, 0.9, 0],
      [cubosDeManga, 240, 0.6, 0.9, 0],
      [manga, 330, 0.4, 1.0, -0.3],
      [cardamomo, 410, 0.7, 0.9, 0.5],
      [pecaFolhaClara, 470, 0.25, 1.0, 0.9],
    ]),
    nome: 'MANGA',
    subtitulo: 'com cardamomo',
    corDoNome: '#b0620c',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -64, -0.4, 1.4, 3.5],
      [manga, -20, 0, 1.0, 0.4],
      [cardamomo, 34, 0.3, 0.9, 0],
      [cubosDeManga, 72, 0.3, 0.7, 0],
    ]),
    miolo: (ctx, x, y) => cardamomo(ctx, x - 3, y, 9, 0),
  },
  'peras-ao-vinho': {
    faixa: '#8e3a4c',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pera, 80, 0.6, 1.0, -0.2],
      [taca, 175, 0.5, 0.9, 0],
      [pecaFolhaClara, 235, 0.8, 1.0, 2.7],
      [pera, 300, 0.45, 0.9, 0.25],
      [pera, 400, 0.6, 1.0, -0.1],
      [taca, 480, 0.4, 0.8, 0],
    ]),
    nome: 'PERAS',
    subtitulo: 'ao vinho',
    corDoNome: '#6e1f33',
    tamanhoDoNome: 50,
    enfeite: embaixo([
      [pecaFolha, -64, -0.4, 1.4, 3.5],
      [pera, -20, 0, 1.0, -0.15],
      [taca, 34, 0, 1.0, 0],
      [pera, 74, 0.2, 0.8, 0.3],
    ]),
    miolo: (ctx, x, y) => pera(ctx, x, y + 2, 10, 0),
  },
  caponata: {
    faixa: '#6f8a4a',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [berinjela, 70, 0.5, 1.0, 0.2],
      [pimentao('#d23a2a'), 180, 0.4, 0.9, 0],
      [azeitona, 235, 0.75, 1.0, 0.3],
      [pimentao('#f1bf2c'), 300, 0.55, 0.9, 0],
      [berinjela, 380, 0.35, 0.9, -0.3],
      [azeitona, 470, 0.6, 1.0, -0.2],
    ]),
    nome: 'BERINJELA',
    prefixo: 'CAPONATA DE',
    corDoNome: '#4b2a5c',
    tamanhoDoNome: 44,
    enfeite: embaixo([
      [pecaFolha, -64, -0.4, 1.4, 3.5],
      [berinjela, -40, 0, 1.0, 0.1],
      [pimentao('#d23a2a'), 32, 0.1, 0.85, 0],
      [azeitona, 70, 0.6, 1.0, 0.2],
    ]),
    miolo: (ctx, x, y) => azeitona(ctx, x, y, 14, 0.3),
  },
  // Sabor ainda sem desenho próprio: pote em tons de cinza, com o nome escrito.
  cinza: {
    faixa: '#b8b6b2',
    frutas: naFaixa([
      [pecaFolha, -10, 0.25, 1.1, -0.5],
      [pecaFolhaClara, 200, 0.6, 1.0, 2.7],
      [pecaFolha, 380, 0.35, 1.1, 0.5],
    ]),
    nome: '',
    corDoNome: '#5d5a55',
    tamanhoDoNome: 40,
    enfeite: () => {},
    miolo: () => {},
  },
};

/**
 * Pinta o rótulo. O papel e a faixa saem na hora. O selo da marca, o nome do
 * sabor e os selos entram quando o letreiro e as fontes da página carregam.
 */
export async function desenharRotulo(
  tela: HTMLCanvasElement,
  aoMudar: () => void,
  tipo: TipoDeRotulo,
  nomeDoSabor?: string,
) {
  const estilo = ROTULOS[tipo];
  tela.width = L;
  tela.height = A;
  const ctx = tela.getContext('2d');
  if (!ctx) return;

  papel(ctx);
  faixa(ctx, estilo.faixa, (base, r) => estilo.frutas(ctx, base, r));
  aoMudar();

  const [arvore, nome] = await Promise.all([
    carregar('/img/marca/arvore-daquele-pe.webp'),
    carregar('/img/marca/nome-daquele-pe.webp'),
    document.fonts.ready,
  ]);
  const estilos = getComputedStyle(document.documentElement);
  const fraunces = `${estilos.getPropertyValue('--fonte-fraunces').trim() || 'Georgia'}, Georgia, serif`;
  const nunito = `${estilos.getPropertyValue('--fonte-nunito').trim() || 'Arial'}, Arial, sans-serif`;

  seloDaMarca(ctx, arvore, nome, fraunces);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = TRACO;
  ctx.font = `600 32px ${fraunces}`;
  ctx.fillText(estilo.prefixo ?? 'GELEIA DE', MEIO, A * 0.62);
  ctx.fillStyle = estilo.corDoNome;
  // O nome encolhe até caber na frente do pote.
  const nomeEscrito = (nomeDoSabor ?? estilo.nome).toUpperCase();
  let tamanho = estilo.tamanhoDoNome;
  ctx.font = `600 ${tamanho}px ${fraunces}`;
  while (tamanho > 22 && ctx.measureText(nomeEscrito).width > 420) {
    tamanho -= 2;
    ctx.font = `600 ${tamanho}px ${fraunces}`;
  }
  ctx.fillText(nomeEscrito, MEIO, A * 0.74);

  if (estilo.subtitulo) {
    ctx.font = `italic 500 22px ${fraunces}`;
    ctx.fillText(estilo.subtitulo, MEIO, A * 0.81);
  } else {
    folhinha(ctx, estilo.corDoNome);
  }
  estilo.enfeite(ctx);
  peso(ctx, fraunces);
  seloFrutas(ctx, nunito, (x, y) => estilo.miolo(ctx, x, y));
  painel(ctx);
  tabela(ctx, nunito);

  // Traço de desenho na borda de baixo do papel.
  ctx.fillStyle = TRACO;
  ctx.fillRect(0, A - 4, L, 4);
  aoMudar();
}
