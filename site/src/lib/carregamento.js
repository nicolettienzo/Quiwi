// Pequeno "placar" do que já carregou (fontes e cena 3D).
// A tela de carregamento espera tudo ficar pronto antes de abrir o site.
const estado = { fontes: false, cena: false };
const ouvintes = new Set();

export function marcarPronto(chave) {
  if (estado[chave]) return;
  estado[chave] = true;
  ouvintes.forEach((f) => f({ ...estado }));
}

export function ouvirCarregamento(f) {
  ouvintes.add(f);
  f({ ...estado });
  return () => ouvintes.delete(f);
}
