'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { IconeMenu } from '@/components/marca/icones';

/**
 * O menu do celular, sobre <details> (abre sem JavaScript). Com JavaScript,
 * fecha ao escolher um link, ao tocar fora e com a tecla Esc: a navegação do
 * site não recarrega a página, então ele ficaria aberto por cima do conteúdo.
 */
export function MenuCelular({ className, children }: { className: string; children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const fechar = () => {
      if (menu.current) menu.current.open = false;
    };
    const fora = (evento: PointerEvent) => {
      if (!menu.current?.contains(evento.target as Node)) fechar();
    };
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape' || !menu.current?.open) return;
      fechar();
      menu.current.querySelector('summary')?.focus();
    };
    addEventListener('pointerdown', fora);
    addEventListener('keydown', tecla);
    return () => {
      removeEventListener('pointerdown', fora);
      removeEventListener('keydown', tecla);
    };
  }, []);

  return (
    <details
      ref={menu}
      className={className}
      onClick={(evento) => {
        if ((evento.target as HTMLElement).closest('a') && menu.current) menu.current.open = false;
      }}
    >
      <summary aria-label="Menu">
        <IconeMenu />
      </summary>
      {children}
    </details>
  );
}
