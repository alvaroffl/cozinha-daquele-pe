import Link from 'next/link';
import type { ReactNode } from 'react';
import s from './Botao.module.css';

type Props = {
  href: string;
  variante?: 'primario' | 'destaque' | 'secundario' | 'claro';
  /** Link para fora do site (WhatsApp, Instagram): abre em nova aba e avisa o leitor de tela. */
  externo?: boolean;
  larguraTotal?: boolean;
  /** Carrega a página por inteiro (o finalizar compra tem regras de segurança próprias). */
  inteira?: boolean;
  children: ReactNode;
};

export function Botao({ href, variante = 'primario', externo = false, larguraTotal = false, inteira = false, children }: Props) {
  const classe = [s.botao, s[variante], larguraTotal ? s.total : ''].filter(Boolean).join(' ');

  if (externo) {
    return (
      <a className={classe} href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="somente-leitor"> (abre em nova aba)</span>
      </a>
    );
  }

  if (inteira) {
    return (
      <a className={classe} href={href}>
        {children}
      </a>
    );
  }

  return (
    <Link className={classe} href={href}>
      {children}
    </Link>
  );
}
