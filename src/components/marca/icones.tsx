import type { ReactNode, SVGProps } from 'react';

// Ícones de linha da marca (marca/elementos/icones/), em grade de 24 px.

type Props = SVGProps<SVGSVGElement>;

function Icone({ children, ...props }: Props & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconeFruta = (props: Props) => (
  <Icone {...props}>
    <path d="M12 7.5C10.2 6.4 8 6.3 6.3 7.4 4.2 8.8 3.6 11.6 4.3 14.3c.9 3.5 3.4 6.2 5.6 6.2.8 0 1.4-.3 2.1-.6.7.3 1.3.6 2.1.6 2.2 0 4.7-2.7 5.6-6.2.7-2.7.1-5.5-2-6.9C16 6.3 13.8 6.4 12 7.5Z" />
    <path d="M12 7.5C12 5.8 12.4 4.3 13.4 3" />
    <path d="M13 4.8C14.5 2.9 17 2.3 18.5 2.6 17.6 4.2 15.2 5.4 13 4.8Z" />
  </Icone>
);

export const IconePanela = (props: Props) => (
  <Icone {...props}>
    <path d="M4.5 11h15v6a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-6Z" />
    <path d="M3 11h18M4.5 13.5H2.5M19.5 13.5h2" />
    <path d="M8.5 8c-.7-.7-.7-1.6 0-2.3s.7-1.6 0-2.3M12 8c-.7-.7-.7-1.6 0-2.3s.7-1.6 0-2.3M15.5 8c-.7-.7-.7-1.6 0-2.3s.7-1.6 0-2.3" />
  </Icone>
);

export const IconePontoBrix = (props: Props) => (
  <Icone {...props}>
    <path d="M12 3c-2.8 3.8-6 7.4-6 11a6 6 0 0 0 12 0c0-3.6-3.2-7.2-6-11Z" />
    <path d="M9.5 12.5h3M9.5 15.5h5M9.5 18.5h3" />
  </Icone>
);

export const IconePote = (props: Props) => (
  <Icone {...props}>
    <path d="M7.5 3h9a1 1 0 0 1 1 1v2.5h-11V4a1 1 0 0 1 1-1Z" />
    <path d="M6.5 6.5h11l1 2V18a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V8.5l1-2Z" />
    <path d="M5.5 11.5h13v5h-13" />
  </Icone>
);

export const IconeWhatsApp = (props: Props) => (
  <Icone {...props}>
    <path d="M3.5 20.5l1.54-4.12A8.5 8.5 0 1 1 8.41 19.2L3.5 20.5Z" />
    <path d="M9.3 8.1c.3-.3.8-.3 1 .1l.9 1.6c.2.3.1.7-.2 1l-.6.5c.6 1.2 1.5 2.1 2.7 2.7l.5-.6c.3-.3.7-.4 1-.2l1.6.9c.4.2.4.7.1 1-.6.6-1.5.9-2.3.7-2.4-.6-4.3-2.5-4.9-4.9-.2-.8.1-1.7.7-2.3Z" />
  </Icone>
);

export const IconeInstagram = (props: Props) => (
  <Icone {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17.2 6.8h.01" />
  </Icone>
);

export const IconeSacola = (props: Props) => (
  <Icone {...props}>
    <path d="M5 8h14l-1 12.5H6L5 8Z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </Icone>
);

export const IconeFechar = (props: Props) => (
  <Icone {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icone>
);

export const IconeMenu = (props: Props) => (
  <Icone {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icone>
);
