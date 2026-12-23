import type { Metadata } from 'next';
import { Botao } from '@/components/ui/Botao';
import s from './aviso.module.css';

export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false },
};

/** Endereço que não existe, inclusive um pedido que o site não conhece. */
export default function NaoEncontrada() {
  return (
    <div className={`conteudo ${s.aviso}`}>
      <p className="rotulo">Página não encontrada</p>
      <h1 className={s.titulo}>Esse pote não está na prateleira</h1>
      <p className={s.texto}>O endereço pode estar com alguma letra trocada, ou a página mudou de lugar.</p>
      <div className={s.acoes}>
        <Botao href="/catalogo">Ver as geleias</Botao>
        <Botao variante="secundario" href="/">
          Voltar ao início
        </Botao>
      </div>
    </div>
  );
}
