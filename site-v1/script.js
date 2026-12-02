/* ==========================================================
   CONFIGURAÇÃO — troque aqui os links reais da Quiwi
   ========================================================== */
const QUIWI = {
  // Número com DDI + DDD, só dígitos. Ex.: "5511999998888"
  whatsapp: "55XXXXXXXXXXX",
  tiktok: "https://www.tiktok.com/",      // link da loja na TikTok Shop
  shopee: "https://shopee.com.br/",       // link da loja na Shopee
  instagram: "https://www.instagram.com/" // perfil do Instagram
};

/* Aplica os links em todos os elementos com data-link */
const zapBase = () => `https://wa.me/${QUIWI.whatsapp}`;
document.querySelectorAll("[data-link]").forEach((el) => {
  const chave = el.dataset.link;
  el.href = chave === "whatsapp"
    ? `${zapBase()}?text=${encodeURIComponent("Olá, Quiwi! Vim pelo site.")}`
    : QUIWI[chave];
});

/* Ano automático no rodapé */
document.getElementById("ano").textContent = new Date().getFullYear();

/* Topo muda ao rolar */
const topo = document.getElementById("topo");
const aoRolar = () => topo.classList.toggle("rolou", window.scrollY > 40);
aoRolar();
window.addEventListener("scroll", aoRolar, { passive: true });

/* Menu no celular */
const menuBtn = document.getElementById("menu-btn");
const menu = document.getElementById("menu");
const fecharMenu = () => {
  menu.classList.remove("aberto");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Abrir menu");
};
menuBtn.addEventListener("click", () => {
  const abrir = !menu.classList.contains("aberto");
  menu.classList.toggle("aberto", abrir);
  menuBtn.setAttribute("aria-expanded", String(abrir));
  menuBtn.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  if (abrir) topo.classList.add("rolou"); else aoRolar();
});
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });

/* Formulário → WhatsApp */
const form = document.getElementById("form-pedido");
const erro = document.getElementById("form-erro");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = form.nome.value.trim();
  const ideia = form.ideia.value.trim();
  form.nome.setAttribute("aria-invalid", String(!nome));
  form.ideia.setAttribute("aria-invalid", String(!ideia));
  if (!nome || !ideia) {
    erro.hidden = false;
    (nome ? form.ideia : form.nome).focus();
    return;
  }
  erro.hidden = true;
  const msg =
    `Olá, Quiwi! Quero um projeto personalizado.\n\n` +
    `*Nome:* ${nome}\n` +
    `*Tipo:* ${form.tipo.value}\n` +
    `*Prazo:* ${form.prazo.value}\n` +
    `*Ideia:* ${ideia}`;
  window.open(`${zapBase()}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

/* Animação de entrada das seções */
const alvos = document.querySelectorAll(".secao__cab, .loja, .passos li, .depo, .faq details, .form");
if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((itens) => {
    itens.forEach((it) => {
      if (it.isIntersecting) { it.target.classList.add("visivel"); obs.unobserve(it.target); }
    });
  }, { threshold: 0.12 });
  alvos.forEach((el) => { el.classList.add("revela"); obs.observe(el); });
}
