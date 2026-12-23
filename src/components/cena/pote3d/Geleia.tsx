import { useContext } from 'react';
import { CorDaGeleia } from './aparencia';
import { perfilDaGeleia } from './formas';
import { Tinta } from './tracado';

/**
 * A geleia, em tinta chapada, na cor do sabor do pote (CorDaGeleia). A
 * versão "viva" é a que fica exposta (a que sobe pela boca e a que escorre).
 * Dentro do vidro, ela é um tom mais funda.
 */
export function MaterialDaGeleia({ viva = false }: { viva?: boolean }) {
  const cores = useContext(CorDaGeleia);
  return <Tinta cor={viva ? cores.pote : cores.poteDentro} />;
}

/** O volume de geleia que enche o vidro por dentro. */
export function Geleia({ leve }: { leve: boolean }) {
  return (
    <mesh>
      <latheGeometry args={[perfilDaGeleia, leve ? 48 : 72]} />
      <MaterialDaGeleia />
    </mesh>
  );
}
