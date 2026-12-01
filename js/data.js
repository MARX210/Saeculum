// DADOS DA LOJA: edite aqui
export const STORE = {
  name: "Saeculum Supply",
  whatsapp: "5546988060653",
  instagram: "https://instagram.com/brand.saeculum",
  endereco: "Rua Ponta Grossa, 2233, Edifício Pompeia, Francisco Beltrão - PR"
};

// Estampas da coleção (back = foto das costas)
export const PRODUCTS = [
  { id: "encontro", n: "01", name: "O Encontro", theme: "Conexão, dualidade e humanidade.", back: "assets/camisas2/back_encontro.webp" },
  { id: "portal", n: "02", name: "O Portal", theme: "Passagem, transformação e renascimento.", back: "assets/camisas2/back_portal.webp" },
  { id: "palavra", n: "03", name: "A Palavra", theme: "Identidade, ideia e permanência.", back: "assets/camisas2/back_palavra.webp" },
  { id: "saeculum", n: "04", name: "Saeculum", theme: "A estátua. Nova estampa da coleção.", back: "assets/camisas2/back_saeculum.webp" }
];

// Modelagens
export const FITS = [
  { id: "regular", name: "Regular", desc: "Caimento clássico, rente ao corpo." },
  { id: "boxy", name: "Boxy", desc: "Mais larga e mais curta, corte quadrado." },
  { id: "oversized", name: "Oversized", desc: "Ampla, ombro caído e comprimento longo." }
];

export const SIZES = ["P", "M", "G", "GG", "XG"];


// Fotos do lookbook (assets/lookbook/0.webp a 8.webp)
export const LOOKS = [0, 3, 4, 8, 6, 7, 5, 2, 1].map(i => `assets/lookbook/${i}.webp`);
