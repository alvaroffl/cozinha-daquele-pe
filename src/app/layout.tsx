import type { Metadata } from 'next';
import { Nunito_Sans, Pinyon_Script } from 'next/font/google';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { FiltroGeleia } from '@/components/cena/FiltroGeleia';
import { ConferirSacola } from '@/components/loja/ConferirSacola';
import { ProvedorSacola } from '@/components/loja/ProvedorSacola';
import { Cabecalho } from '@/components/secoes/Cabecalho';
import { Rodape } from '@/components/secoes/Rodape';
import { CHAVE_DO_SABOR } from '@/lib/sabor-da-cena';
import { cssDosSabores, SABOR_INICIAL, SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import { listarProdutos } from '@/lib/catalogo';
import '@/styles/tokens.css';
import '@/styles/globais.css';

// A Fraunces já vem com SOFT 50 e WONK 0 fixos e só os pesos 500 a 600: tem
// metade do tamanho da do Google, com o mesmo desenho (scripts/fonte_fraunces.py).
const fraunces = localFont({
  src: './fontes/fraunces.woff2',
  weight: '500 600',
  variable: '--fonte-fraunces',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const nunito = Nunito_Sans({
  subsets: ['latin'],
  variable: '--fonte-nunito',
  display: 'swap',
});

const pinyon = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  variable: '--fonte-pinyon',
  display: 'swap',
  preload: false,
});

// Textos em specs/conteudo.md, seção 13.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: "Cozinha D'aquele pé · Geleias artesanais e antepastos",
    template: "%s · Cozinha D'aquele pé",
  },
  description:
    'Geleias artesanais e antepastos feitos em pequenos lotes pela Rosangela, com frutas escolhidas a dedo. Envio para todo o Brasil.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: "Cozinha D'aquele pé",
  },
};

// Liga a cena do pote antes de a página aparecer: põe a classe "movimento" no
// <html> assim que o JavaScript roda. A cena vale para todos, por decisão de
// Lisboa (specs/design.md, seção 13). Sem JavaScript, o CSS mostra o estado
// final, parado.
const ligarMovimento = "document.documentElement.classList.add('movimento')";

// Guarda se a última ação foi toque/clique ou teclado. Com toque ou clique, o
// contorno de foco não aparece (no celular ele ficava como um bloco em volta do
// pote e dos botões); pelo teclado, continua aparecendo.
const lembrarEntrada =
  "var h=document.documentElement;" +
  "addEventListener('pointerdown',function(){h.dataset.entrada='ponteiro'},true);" +
  "addEventListener('keydown',function(){h.dataset.entrada='teclado'},true)";

// Volta ao sabor que a pessoa escolheu no carrossel, antes de a página aparecer.
const voltarAoSabor = `try{var s=sessionStorage.getItem(${JSON.stringify(CHAVE_DO_SABOR)});if(${JSON.stringify(
  SABORES_DA_CENA.map((sabor) => sabor.slug),
)}.indexOf(s)>-1)document.documentElement.dataset.sabor=s}catch(e){}`;

export default async function Layout({ children }: { children: ReactNode }) {
  const potes = (await listarProdutos()).flatMap((produto) =>
    produto.tamanhos.map((tamanho) => ({
      slug: produto.slug,
      pesoG: tamanho.pesoG,
      nome: produto.nome,
      precoCentavos: tamanho.precoCentavos,
      foto: produto.foto?.arquivo ?? null,
    })),
  );
  return (
    <html
      lang="pt-BR"
      className={`${fraunces.variable} ${nunito.variable} ${pinyon.variable}`}
      data-sabor={SABOR_INICIAL.slug}
      suppressHydrationWarning
    >
      <head>
        {/*
         * Em linha, para rodar antes de a página aparecer. Com next/script ele só
         * rodava depois do JavaScript do site, e a abertura inteira pulava de
         * lugar segundos depois (medido em 2026-12-01).
         */}
        <script id="ligar-cena" dangerouslySetInnerHTML={{ __html: `${ligarMovimento};${lembrarEntrada};${voltarAoSabor}` }} />
      </head>
      <body>
        <style dangerouslySetInnerHTML={{ __html: cssDosSabores() }} />
        <a className="pular" href="#conteudo">
          Pular para o conteúdo
        </a>
        <ProvedorSacola>
          <ConferirSacola potes={potes} />
          <Cabecalho />
          <main id="conteudo">{children}</main>
          <Rodape />
        </ProvedorSacola>
        <FiltroGeleia />
      </body>
    </html>
  );
}
