// Regras do formulário de finalizar compra. O mesmo código roda no navegador
// (para avisar na hora) e no servidor (que é quem decide).
// As mensagens estão em specs/conteudo.md, seção 12.

export type DadosDoPedido = {
  nome: string;
  email: string;
  celular: string;
  cpf: string;
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
};

export type Erros = Partial<Record<keyof DadosDoPedido, string>>;

export const dadosVazios: DadosDoPedido = {
  nome: '',
  email: '',
  celular: '',
  cpf: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
};

export const soDigitos = (valor: string) => valor.replace(/\D/g, '');

export function cpfValido(valor: string): boolean {
  const d = soDigitos(valor);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  // Cada dígito verificador é calculado sobre os anteriores.
  const verificador = (quantos: number) => {
    let soma = 0;
    for (let i = 0; i < quantos; i++) soma += Number(d[i]) * (quantos + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return verificador(9) === Number(d[9]) && verificador(10) === Number(d[10]);
}

export const emailValido = (valor: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());

/** DDD mais número: 10 dígitos (fixo) ou 11 (celular). */
export const celularValido = (valor: string) => {
  const d = soDigitos(valor);
  return d.length === 10 || d.length === 11;
};

export const cepValido = (valor: string) => soDigitos(valor).length === 8;

const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

/** Na retirada com a Rosangela, o endereço não é pedido. */
export function validarPedido(dados: DadosDoPedido, retirada = false): Erros {
  const erros: Erros = {};
  if (dados.nome.trim().split(/\s+/).length < 2) erros.nome = 'Preencha o nome completo.';
  if (!emailValido(dados.email))
    erros.email = 'Confira o e-mail. Ele precisa ter @ e um domínio, como nome@email.com.';
  if (!celularValido(dados.celular)) erros.celular = 'Confira o celular. Ele precisa ter o DDD e o número.';
  if (!cpfValido(dados.cpf))
    erros.cpf =
      soDigitos(dados.cpf).length === 11
        ? 'Esse CPF não existe. Confira se algum número foi digitado errado.'
        : 'Confira o CPF. Ele tem 11 números.';
  if (retirada) return erros;
  if (!cepValido(dados.cep)) erros.cep = 'Confira o CEP. Ele tem 8 números.';
  if (!dados.rua.trim()) erros.rua = 'Preencha a rua.';
  if (!dados.numero.trim()) erros.numero = 'Preencha o número. Se não tiver, escreva "s/n".';
  if (!dados.bairro.trim()) erros.bairro = 'Preencha o bairro.';
  if (!dados.cidade.trim()) erros.cidade = 'Preencha a cidade.';
  if (!UFS.includes(dados.uf.trim().toUpperCase())) erros.uf = 'Preencha o estado com a sigla, como RJ.';
  return erros;
}

// Máscaras: só organizam o que a pessoa digita.

export function formatarCpf(valor: string): string {
  const d = soDigitos(valor).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

export function formatarCep(valor: string): string {
  const d = soDigitos(valor).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function formatarCelular(valor: string): string {
  let todos = soDigitos(valor);
  // Número colado ou preenchido pelo celular com o código do Brasil (+55).
  if (todos.length > 11 && todos.startsWith('55')) todos = todos.slice(2);
  const d = todos.slice(0, 11);
  if (d.length <= 2) return d;
  const ddd = `(${d.slice(0, 2)}) `;
  const resto = d.slice(2);
  if (resto.length <= 4) return ddd + resto;
  const corte = resto.length === 9 ? 5 : 4;
  return `${ddd}${resto.slice(0, corte)}-${resto.slice(corte)}`;
}
