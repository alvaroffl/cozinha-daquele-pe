import type { Metadata } from 'next';
import { LeitorRolagem } from '@/components/cena/LeitorRolagem';
import { ChamadaFinal } from '@/components/secoes/ChamadaFinal';
import { CarrosselDoGrupo, type ProdutoDoCarrossel } from '@/components/loja/CarrosselDoGrupo';
import { DialogoProduto } from '@/components/loja/DialogoProduto';
import { aparenciaDoPote } from '@/dados/potes-3d';
import { Mancha } from '@/components/ui/Mancha';
import { antepastos, geleiasDoGrupo, listarProdutos, type Produto } from '@/lib/catalogo';
import s from './catalogo.module.css';

export const metadata: Metadata = {
  title: 'Catálogo',
  description: 'Todas as geleias artesanais e os antepastos da Cozinha D’aquele pé.',
};

/** Os dados que o carrossel precisa de cada produto, com a aparência do pote 3D. */
function paraOCarrossel(produtos: Produto[]): ProdutoDoCarrossel[] {
  return produtos.map((p) => ({
    slug: p.slug,
    nome: p.nome,
    sabor: p.sabor,
    corSabor: p.corSabor,
    sazonal: p.sazonal,
    descricaoCurta: p.descricaoCurta,
    tamanhos: p.tamanhos,
    foto: p.foto
      ? { arquivo: p.foto.arquivo, largura: p.foto.largura, altura: p.foto.altura, miniatura: p.foto.miniatura }
      : null,
    aparencia: aparenciaDoPote(p.slug, p.nome),
  }));
}

function Vitrine({ produtos, grupo }: { produtos: Produto[]; grupo: string }) {
  return <CarrosselDoGrupo produtos={paraOCarrossel(produtos)} grupo={grupo} />;
}

// Textos em specs/conteudo.md, seções 4 e 5.
export default async function Catalogo() {
  const [classicas, surpreender, comXilitol, doGrupoAntepastos, todos] = await Promise.all([
    geleiasDoGrupo('classicas'),
    geleiasDoGrupo('surpreender'),
    geleiasDoGrupo('xilitol'),
    antepastos(),
    listarProdutos(),
  ]);
  return (
    <>
      <LeitorRolagem />

      <section className={s.topo} data-progresso="entrada">
        <Mancha forma="escorrida" className={s.mancha} />
        <div className={`conteudo ${s.introducao}`}>
          <p className="rotulo">Catálogo</p>
          <h1 className={s.titulo}>Nossas geleias</h1>
          <p className="lead">
            A Rosangela escolhe cada fruta e cada especiaria, uma por uma. Algumas vêm das plantações da
            família, outras de pequenos produtores da região. Tudo vai para a panela em lotes pequenos.
          </p>
        </div>
      </section>

      <section className={s.grupo} aria-labelledby="titulo-classicas">
        <div className="conteudo">
          <div className={s.cabecaDoGrupo}>
            <h2 id="titulo-classicas">Clássicas da casa</h2>
            <p>As doces de todo dia, para o café da manhã, a torrada e o presente.</p>
          </div>
          <Vitrine produtos={classicas} grupo="Clássicas da casa" />
        </div>
      </section>

      <section className={s.grupo} data-progresso="entrada" aria-labelledby="titulo-surpreender">
        <Mancha forma="respingo" className={s.manchaSurpreender} />
        <div className="conteudo">
          <div className={s.cabecaDoGrupo}>
            <h2 id="titulo-surpreender">Para surpreender</h2>
            <p>Com pimenta, gengibre ou vinho. Para a tábua de queijos, as carnes e o churrasco.</p>
          </div>
          <Vitrine produtos={surpreender} grupo="Para surpreender" />
        </div>
      </section>

      {/* Só aparece quando o preço das versões com xilitol estiver confirmado. */}
      {comXilitol.length > 0 ? (
        <section className={s.grupo} aria-labelledby="titulo-xilitol">
          <div className="conteudo">
            <div className={s.cabecaDoGrupo}>
              <h2 id="titulo-xilitol">Com xilitol</h2>
              <p>Duas receitas da casa, adoçadas com xilitol no lugar do açúcar.</p>
            </div>
            <Vitrine produtos={comXilitol} grupo="Com xilitol" />
          </div>
        </section>
      ) : null}

      <section className={`${s.grupo} ${s.antepastos}`} data-progresso="entrada" aria-labelledby="titulo-antepastos">
        <Mancha forma="canto" className={s.manchaAntepastos} />
        <div className="conteudo">
          <div className={s.cabecaDoGrupo}>
            <h2 id="titulo-antepastos">Antepastos</h2>
            <p>
              A Rosangela é inquieta, nas palavras dela. Não se contentou só com as geleias e foi aprender
              outras produções. Dessa busca veio a caponata de berinjela.
            </p>
          </div>
          <Vitrine produtos={doGrupoAntepastos} grupo="Antepastos" />
        </div>
      </section>

      <ChamadaFinal />
      <DialogoProduto produtos={todos} />
    </>
  );
}
