import { LeitorRolagem } from '@/components/cena/LeitorRolagem';
import { DialogoProduto } from '@/components/loja/DialogoProduto';
import { Abertura } from '@/components/secoes/Abertura';
import { ChamadaFinal } from '@/components/secoes/ChamadaFinal';
import { ComoFazemos } from '@/components/secoes/ComoFazemos';
import { ComoPedir } from '@/components/secoes/ComoPedir';
import { ConviteCatalogo } from '@/components/secoes/ConviteCatalogo';
import { NossaHistoria } from '@/components/secoes/NossaHistoria';
import { PrimeiraGeleia } from '@/components/secoes/PrimeiraGeleia';
import { SABORES_DA_CENA } from '@/dados/sabores-da-cena';
import { listarProdutos } from '@/lib/catalogo';

// A ordem das seções está em specs/site.md, seção 6.
export default async function PaginaInicial() {
  const produtos = await listarProdutos();
  return (
    <>
      <LeitorRolagem />
      <Abertura />
      <NossaHistoria />
      <PrimeiraGeleia />
      <ComoFazemos />
      <ConviteCatalogo />
      <ComoPedir />
      <ChamadaFinal />
      <DialogoProduto produtos={produtos.filter((p) => SABORES_DA_CENA.some((s) => s.slug === p.slug))} />
    </>
  );
}
