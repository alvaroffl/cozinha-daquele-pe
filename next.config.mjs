// Em JavaScript, para o Next não precisar do compilador SWC só para ler a configuração.

const producao = process.env.NODE_ENV === 'production';

/*
 * Política de conteúdo: o navegador só carrega o que vem do próprio site, mais
 * a busca de CEP (ViaCEP). Scripts e estilos em linha são do próprio Next.js e
 * do tema dos sabores. Nenhum site de fora pode abrir este dentro de um quadro.
 * Em desenvolvimento o Next precisa de 'unsafe-eval' e do WebSocket de recarga.
 */
const politica = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${producao ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self' https://viacep.com.br${producao ? '' : ' ws: wss:'}`,
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(producao ? ['upgrade-insecure-requests'] : []),
].join('; ');

/*
 * Só no finalizar compra: o formulário de pagamento do Mercado Pago carrega o
 * código, os campos seguros e as imagens dele.
 */
const MERCADO_PAGO = [
  'https://*.mercadopago.com',
  'https://*.mercadopago.com.br',
  'https://*.mercadolibre.com',
  'https://*.mercadolivre.com', // imagens da proteção contra fraude
  'https://*.mlstatic.com',
].join(' ');
const politicaDoPagamento = politica
  .replace("script-src 'self'", `script-src 'self' ${MERCADO_PAGO}`)
  .replace("style-src 'self'", `style-src 'self' ${MERCADO_PAGO}`)
  .replace("img-src 'self'", `img-src 'self' ${MERCADO_PAGO}`)
  .replace("font-src 'self'", `font-src 'self' ${MERCADO_PAGO}`)
  .replace("connect-src 'self'", `connect-src 'self' ${MERCADO_PAGO}`)
  .replace("frame-src 'none'", `frame-src ${MERCADO_PAGO}`);

const cabecalhos = [
  { key: 'Content-Security-Policy', value: politica },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(producao ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
];

/** @type {import('next').NextConfig} */
const config = {
  // As fotos já chegam otimizadas por scripts/tratar_fotos.py.
  images: { unoptimized: true },
  // Não conta para quem visita qual tecnologia roda o site.
  poweredByHeader: false,
  experimental: {
    // O CSS vai dentro da página: no celular, o texto aparece sem esperar mais
    // quatro idas ao servidor. São uns 15 KB comprimidos.
    inlineCss: true,
  },
  async headers() {
    return [
      { source: '/:caminho*', headers: cabecalhos },
      // Vem depois, para valer sobre a política geral nesta página.
      { source: '/finalizar', headers: [{ key: 'Content-Security-Policy', value: politicaDoPagamento }] },
      /*
       * A imagem da prévia do link sai sempre em JPEG. Sem o no-transform, a
       * rede da Hostinger a convertia em WebP no mesmo endereço, e o WhatsApp
       * não mostrava a imagem.
       */
      { source: '/opengraph-image.jpg', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, no-transform' }] },
    ];
  },
  async redirects() {
    // Um endereço só: www.daquelepe.com leva para daquelepe.com (o Google não vê o site em dobro).
    return [
      {
        source: '/:caminho*',
        has: [{ type: 'host', value: 'www.daquelepe.com' }],
        destination: 'https://daquelepe.com/:caminho*',
        permanent: true,
      },
    ];
  },
};

export default config;
