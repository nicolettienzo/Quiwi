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
  { id: "sobre", rotulo: "Sobre" },
  { id: "processo", rotulo: "Como criamos" },
  { id: "lojas", rotulo: "Lojas" },
  { id: "depoimentos", rotulo: "Clientes" },
  { id: "duvidas", rotulo: "Dúvidas" },
];

export const DUVIDAS = [
  {
    p: "Posso comprar direto pelo site?",
    r: "Por enquanto, as vendas acontecem na TikTok Shop e na Shopee. Assim você paga com segurança e acompanha a entrega pela própria plataforma.",
  },
  {
    p: "Vocês enviam para todo o Brasil?",
    r: "Sim. As entregas são feitas pela TikTok Shop e pela Shopee, e você acompanha o rastreio pelo próprio aplicativo.",
  },
  {
    p: "Como faço para trocar ou devolver uma peça?",
    r: "Pela plataforma onde você comprou, seguindo as regras de troca e devolução dela. Se precisar de ajuda, chame a gente no WhatsApp.",
  },
  {
    p: "As peças têm garantia?",
    r: "Sim. Todas têm a garantia legal de 90 dias contra defeitos de fabricação. Se algo chegar com problema, fale com a gente que resolvemos.",
  },
  {
    p: "Vocês fazem peças sob encomenda?",
    r: "No momento, trabalhamos apenas com as peças das nossas lojas. Fique de olho nos lançamentos: sempre tem novidade chegando.",
  },
  {
    p: "Como falo com a Quiwi?",
    r: "Pelo botão do WhatsApp no canto da tela, ou pelo e-mail que está no rodapé. Respondemos o mais rápido possível.",
  },
];
