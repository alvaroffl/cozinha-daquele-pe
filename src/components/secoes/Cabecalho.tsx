import Link from 'next/link';
import { BotaoSacola } from '@/components/loja/BotaoSacola';
import { IconeWhatsApp } from '@/components/marca/icones';
import { Logo } from '@/components/marca/Logo';
import { MenuCelular } from '@/components/secoes/MenuCelular';
import { linkWhatsApp, mensagemGenerica } from '@/lib/whatsapp';
import s from './Cabecalho.module.css';

const links = [
  { href: '/catalogo', texto: 'Catálogo' },
  { href: '/#historia', texto: 'Nossa história' },
  { href: '/#como-fazemos', texto: 'Como fazemos' },
  { href: '/#como-pedir', texto: 'Como pedir' },
];

function Links() {
  return (
    <ul className={s.links}>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href}>{link.texto}</Link>
        </li>
      ))}
    </ul>
  );
}

export function Cabecalho() {
  return (
    <header className={s.cabecalho}>
      <div className={`conteudo ${s.barra}`}>
        <Link className={s.logo} href="/" aria-label="Cozinha D'aquele pé, página inicial">
          <Logo altura={72} imediato />
        </Link>

        <nav className={s.menuDesktop} aria-label="Principal">
          <Links />
        </nav>

        <a
          className={s.whatsapp}
          href={linkWhatsApp(mensagemGenerica)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar no WhatsApp (abre em nova aba)"
        >
          <IconeWhatsApp />
        </a>

        <BotaoSacola />

        <MenuCelular className={s.menuCelular}>
          <nav aria-label="Principal">
            <Links />
          </nav>
        </MenuCelular>
      </div>
    </header>
  );
}
