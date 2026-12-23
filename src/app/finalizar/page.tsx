import type { Metadata } from 'next';
import { FormularioFinalizar } from '@/components/loja/FormularioFinalizar';
import s from './finalizar.module.css';

export const metadata: Metadata = {
  title: 'Finalizar compra',
  robots: { index: false },
};

export default function Finalizar() {
  return (
    <div className={`conteudo ${s.pagina}`}>
      <div className={s.topo}>
        <p className="rotulo">Finalizar compra</p>
        <h1 className={s.titulo}>Falta pouco para o seu pote</h1>
      </div>
      <FormularioFinalizar />
    </div>
  );
}
