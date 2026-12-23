import Image from 'next/image';

// Proporção do logo original: 408 x 360 (marca/logo/).
const PROPORCAO = 408 / 360;

type Props = {
  altura?: number;
  className?: string;
  /** No cabeçalho o logo aparece logo de cara, então não espera a rolagem. */
  imediato?: boolean;
};

export function Logo({ altura = 76, className, imediato = false }: Props) {
  return (
    <Image
      src="/img/marca/logo.webp"
      alt="Cozinha D'aquele pé"
      width={Math.round(altura * PROPORCAO)}
      height={altura}
      className={className}
      loading={imediato ? 'eager' : 'lazy'}
    />
  );
}
