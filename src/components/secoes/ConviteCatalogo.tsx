import Image from 'next/image';
import { Botao } from '@/components/ui/Botao';
import { Mancha } from '@/components/ui/Mancha';
import { antepastos, listarProdutos } from '@/lib/catalogo';
import s from './ConviteCatalogo.module.css';

/** O fim do percurso: a geleia vira uma poça, com o convite para o catálogo. */
export async function ConviteCatalogo() {
  const [produtos, doGrupoAntepastos] = await Promise.all([listarProdutos(), antepastos()]);
  const totalAntepastos = doGrupoAntepastos.length;
  const totalGeleias = produtos.length - totalAntepastos;
  // Uma amostra variada, só de quem tem foto. Pula o produto em destaque, que acabou de aparecer.
  const amostra = produtos
    .slice(1)
    .flatMap((produto) => (produto.foto ? [produto.foto] : []))
    .filter((_, i) => i % 2 === 0)
    .slice(0, 4);
  const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

  return (
    <section className={s.secao} data-progresso="entrada" aria-labelledby="titulo-convite">
      <Mancha forma="respingo" className={s.mancha} />
      <div className={s.poca}>
        <span className={s.geleia} aria-hidden="true">
          <span className={s.corpo} />
          <span className={s.lobulo} />
          <span className={s.lobulo} />
          <span className={s.pingo} />
          <span className={s.pingo} />
          <span className={s.pingo} />
          <span className={s.pingo} />
          <span className={s.gota} />
          <span className={s.gota} />
          <span className={s.gota} />
        </span>
        <ul className={s.amostra} aria-hidden="true">
          {amostra.map((foto) => (
            <li key={foto.arquivo}>
              <Image src={foto.arquivo} alt="" width={72} height={72} sizes="72px" />
            </li>
          ))}
        </ul>
        <h2 id="titulo-convite" className={s.titulo}>
          Todos os sabores, num lugar só
        </h2>
        <p className={s.texto}>
          {contar(totalGeleias, 'geleia', 'geleias')} e {contar(totalAntepastos, 'antepasto', 'antepastos')} para
          escolher.
        </p>
        <Botao variante="claro" href="/catalogo">
          Ver todos os sabores
        </Botao>
      </div>
    </section>
  );
}
