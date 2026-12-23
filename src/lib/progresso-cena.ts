// Progresso da cena do pote (de 0 a 1), fora do React. O LeitorRolagem escreve
// aqui o mesmo número que põe na variável CSS --p, e o pote 3D lê daqui.

let valor = 0;
const ouvintes = new Set<() => void>();

export const progressoDaCena = {
  ler: () => valor,
  escrever(novo: number) {
    if (novo === valor) return;
    valor = novo;
    ouvintes.forEach((avisar) => avisar());
  },
  assinar(avisar: () => void) {
    ouvintes.add(avisar);
    return () => {
      ouvintes.delete(avisar);
    };
  },
};
