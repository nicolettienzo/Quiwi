// ============================================================
// CONFIGURAÇÃO DA QUIWI — edite aqui links, contatos e conteúdos
// ============================================================

export const CONFIG = {
  // WhatsApp com DDI + DDD, só números
  whatsapp: "5519998817310",
  whatsappExibicao: "(19) 99881-7310",
  // e-mail montado em partes (dificulta a coleta automática por robôs de spam)
  email: ["studioquiwi", "gmail.com"].join("@"),

  links: {
    tiktok: "https://www.tiktok.com/",      // ← link da loja na TikTok Shop
    shopee: "https://shopee.com.br/",       // ← link da loja na Shopee
    instagram: "https://www.instagram.com/", // ← perfil do Instagram
  },

  // Depoimentos reais de clientes. Enquanto a lista estiver vazia,
  // o site mostra um convite para os primeiros clientes.
  // Formato:
  // { nome: "Ana Souza", origem: "Comprou na Shopee", texto: "Peça linda...", nota: 5 },
  depoimentos: [],
};

export const linkWhatsApp = (texto = "Olá, Quiwi! Vim pelo site.") =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

export const NAVEGACAO = [
  { id: "lojas", rotulo: "Lojas" },
  { id: "processo", rotulo: "Processo" },
  { id: "pedido", rotulo: "Personalizado" },
  { id: "depoimentos", rotulo: "Clientes" },
  { id: "duvidas", rotulo: "Dúvidas" },
];

export const DUVIDAS = [
  {
    p: "Posso comprar direto pelo site?",
    r: "Por enquanto, as vendas acontecem na TikTok Shop e na Shopee. Assim você paga com segurança e acompanha a entrega pela própria plataforma.",
  },
  {
    p: "Quanto custa um projeto personalizado?",
    r: "Depende do tamanho, dos detalhes e da quantidade de peças. Conte sua ideia pelo formulário e enviamos um orçamento sem compromisso.",
  },
  {
    p: "Quanto tempo leva para ficar pronto?",
    r: "O prazo é combinado no orçamento, de acordo com a complexidade da peça. Se tiver uma data especial, avise já no primeiro contato.",
  },
  {
    p: "Posso ver o modelo antes da produção?",
    r: "Sim. Nos projetos personalizados, enviamos prévias do modelo 3D para você aprovar antes de produzir.",
  },
  {
    p: "Vocês enviam para todo o Brasil?",
    r: "Sim. Nas lojas, o envio segue as regras de cada plataforma. Nos personalizados, combinamos com você a melhor forma de entrega.",
  },
];
