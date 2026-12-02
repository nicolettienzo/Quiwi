/* ============================================================
   Quiwi Studio — Gerenciador de consentimento (LGPD)
   - Aviso de cookies com "Aceitar" e "Recusar" em igual destaque
   - Preferências por categoria, revogáveis a qualquer momento
   - Registro local do consentimento (data, versão, escolhas)
   - Bloqueia scripts opcionais até haver permissão:
       <script type="text/plain" data-consentimento="analise" data-src="https://..."></script>
   API: window.QuiwiConsentimento.abrir() | .obter() | .permitido("analise") | .aoMudar(fn)
   ============================================================ */
(function () {
  "use strict";

  var CHAVE = "quiwi-consentimento";
  var VERSAO = 1;
  var VALIDADE_DIAS = 365;

  var CATEGORIAS = [
    {
      id: "necessarios",
      nome: "Essenciais",
      fixo: true,
      texto:
        "Necessários para o site funcionar: guardam suas escolhas de privacidade e encurtam a animação de abertura durante a visita. Não identificam você.",
    },
    {
      id: "analise",
      nome: "Análise e desempenho",
      texto:
        "Ajudariam a entender, de forma agregada, como o site é usado. Hoje não usamos nenhuma ferramenta desse tipo; se passarmos a usar, ela só funcionará com a sua permissão.",
    },
    {
      id: "marketing",
      nome: "Marketing",
      texto:
        "Permitiriam medir campanhas e anúncios. Hoje não usamos nenhuma ferramenta desse tipo; se passarmos a usar, ela só funcionará com a sua permissão.",
    },
  ];

  // Ícone de cookie (com mordida) desenhado em SVG
  var COOKIE =
    '<svg class="qc-cookie" viewBox="0 0 48 48" aria-hidden="true">' +
    '<path class="qc-cookie__massa" d="M24 4a20 20 0 1 0 20 20 6 6 0 0 1-6.5-5.5A6 6 0 0 1 31 12a6 6 0 0 1-5.6-7.9A20 20 0 0 0 24 4z"/>' +
    '<path class="qc-cookie__borda" d="M24 7a17 17 0 1 0 17 17"/>' +
    '<circle class="qc-cookie__gota" cx="16" cy="17" r="2.6"/><circle class="qc-cookie__gota" cx="27" cy="22" r="2.2"/>' +
    '<circle class="qc-cookie__gota" cx="15" cy="29" r="2.3"/><circle class="qc-cookie__gota" cx="25" cy="34" r="2.6"/>' +
    '<circle class="qc-cookie__gota" cx="34" cy="31" r="1.9"/><circle class="qc-cookie__farelo" cx="38" cy="8" r="1.4"/>' +
    '<circle class="qc-cookie__farelo" cx="43" cy="13" r="1"/></svg>';

  var ouvintes = [];
  var elBanner = null;
  var elModal = null;
  var focoAnterior = null;

  /* ---------- Armazenamento ---------- */
  function ler() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (!bruto) return null;
      var c = JSON.parse(bruto);
      if (c.versao !== VERSAO) return null;
      var idade = (Date.now() - new Date(c.data).getTime()) / 864e5;
      if (!(idade < VALIDADE_DIAS)) return null;
      return c;
    } catch (e) {
      return null;
    }
  }

  function gravar(escolhas) {
    var c = {
      versao: VERSAO,
      data: new Date().toISOString(),
      necessarios: true,
      analise: !!escolhas.analise,
      marketing: !!escolhas.marketing,
    };
    try {
      localStorage.setItem(CHAVE, JSON.stringify(c));
    } catch (e) {
      /* navegador sem armazenamento: vale só para esta visita */
    }
    atual = c;
    ativarScripts();
    ouvintes.forEach(function (f) {
      try { f(c); } catch (e) {}
    });
    window.dispatchEvent(new CustomEvent("quiwi:consentimento", { detail: c }));
    return c;
  }

  var atual = ler();

  /* ---------- Scripts opcionais bloqueados até o consentimento ---------- */
  function ativarScripts() {
    if (!atual) return;
    var pendentes = document.querySelectorAll('script[type="text/plain"][data-consentimento]');
    Array.prototype.forEach.call(pendentes, function (s) {
      if (!atual[s.getAttribute("data-consentimento")]) return;
      var novo = document.createElement("script");
      if (s.getAttribute("data-src")) novo.src = s.getAttribute("data-src");
      else novo.textContent = s.textContent;
      novo.async = true;
      s.parentNode.replaceChild(novo, s);
    });
  }

  /* ---------- Interface ---------- */
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  function fecharBanner() {
    if (!elBanner) return;
    var b = elBanner;
    elBanner = null;
    b.classList.remove("qc-visivel");
    setTimeout(function () { b.remove(); }, 450);
  }

  function mostrarBanner() {
    if (elBanner || ler()) return;
    elBanner = el("section", {
      class: "qc-banner",
      role: "dialog",
      "aria-live": "polite",
      "aria-labelledby": "qc-titulo",
      "aria-describedby": "qc-texto",
    });
    elBanner.innerHTML =
      '<div class="qc-topo">' + COOKIE + '<h2 id="qc-titulo">Cookies e privacidade</h2></div>' +
      '<p id="qc-texto">Usamos apenas o essencial para o site funcionar. Recursos opcionais, como análise de uso, só são ativados com a sua permissão. ' +
      'Saiba mais na <a href="/cookies.html">Política de cookies</a> e na <a href="/privacidade.html">Política de privacidade</a>.</p>' +
      '<div class="qc-acoes">' +
      '<button type="button" class="qc-botao qc-botao--forte" data-acao="aceitar">Aceitar todos</button>' +
      '<button type="button" class="qc-botao qc-botao--forte" data-acao="recusar">Somente essenciais</button>' +
      '<button type="button" class="qc-botao qc-botao--texto" data-acao="personalizar">Personalizar</button>' +
      "</div>";
    elBanner.addEventListener("click", function (ev) {
      var acao = ev.target.getAttribute && ev.target.getAttribute("data-acao");
      if (acao === "aceitar") { gravar({ analise: true, marketing: true }); fecharBanner(); }
      if (acao === "recusar") { gravar({ analise: false, marketing: false }); fecharBanner(); }
      if (acao === "personalizar") abrir();
    });
    document.body.appendChild(elBanner);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { elBanner && elBanner.classList.add("qc-visivel"); });
    });
  }

  function fecharModal() {
    if (!elModal) return;
    var m = elModal;
    elModal = null;
    m.classList.remove("qc-visivel");
    document.removeEventListener("keydown", teclas);
    setTimeout(function () { m.remove(); }, 400);
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
  }

  function teclas(ev) {
    if (!elModal) return;
    if (ev.key === "Escape") { fecharModal(); if (!ler()) mostrarBanner(); return; }
    if (ev.key !== "Tab") return;
    var foc = elModal.querySelectorAll("button, a[href], input");
    var primeiro = foc[0], ultimo = foc[foc.length - 1];
    if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
    else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
  }

  function abrir() {
    if (elModal) return;
    focoAnterior = document.activeElement;
    var c = ler() || { analise: false, marketing: false };
    elModal = el("div", { class: "qc-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "qc-modal-titulo" });
    var linhas = CATEGORIAS.map(function (cat) {
      var ligado = cat.fixo || c[cat.id];
      return (
        '<div class="qc-cat">' +
        '<div class="qc-cat-cab"><h3 id="qc-cat-' + cat.id + '">' + cat.nome + "</h3>" +
        (cat.fixo
          ? '<span class="qc-sempre">Sempre ativo</span>'
          : '<button type="button" class="qc-chave" role="switch" aria-checked="' + (ligado ? "true" : "false") +
            '" aria-labelledby="qc-cat-' + cat.id + '" data-cat="' + cat.id + '"><span></span></button>') +
        "</div><p>" + cat.texto + "</p></div>"
      );
    }).join("");
    elModal.innerHTML =
      '<div class="qc-fundo" data-acao="fechar"></div>' +
      '<div class="qc-painel">' +
      '<div class="qc-painel-cab"><div class="qc-topo qc-topo--painel">' + COOKIE + '<h2 id="qc-modal-titulo">Preferências de privacidade</h2></div>' +
      '<button type="button" class="qc-fechar" data-acao="fechar" aria-label="Fechar">×</button></div>' +
      '<p class="qc-intro">Escolha o que pode ser usado neste navegador. Você pode mudar de ideia quando quiser pelo link “Preferências de cookies” no rodapé.</p>' +
      linhas +
      (c.data ? '<p class="qc-registro">Última escolha registrada em ' + new Date(c.data).toLocaleString("pt-BR") + ".</p>" : "") +
      '<div class="qc-acoes">' +
      '<button type="button" class="qc-botao qc-botao--forte" data-acao="salvar">Salvar preferências</button>' +
      '<button type="button" class="qc-botao qc-botao--forte" data-acao="aceitar">Aceitar todos</button>' +
      '<button type="button" class="qc-botao qc-botao--texto" data-acao="recusar">Recusar opcionais</button>' +
      "</div></div>";

    elModal.addEventListener("click", function (ev) {
      var alvo = ev.target.closest ? ev.target.closest("[data-acao], [data-cat]") : null;
      if (!alvo) return;
      if (alvo.hasAttribute("data-cat")) {
        alvo.setAttribute("aria-checked", alvo.getAttribute("aria-checked") === "true" ? "false" : "true");
        return;
      }
      var acao = alvo.getAttribute("data-acao");
      if (acao === "fechar") { fecharModal(); if (!ler()) mostrarBanner(); return; }
      var escolhas = { analise: false, marketing: false };
      if (acao === "aceitar") escolhas = { analise: true, marketing: true };
      if (acao === "salvar") {
        Array.prototype.forEach.call(elModal.querySelectorAll("[data-cat]"), function (b) {
          escolhas[b.getAttribute("data-cat")] = b.getAttribute("aria-checked") === "true";
        });
      }
      gravar(escolhas);
      fecharModal();
      fecharBanner();
    });

    document.body.appendChild(elModal);
    document.addEventListener("keydown", teclas);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!elModal) return;
        elModal.classList.add("qc-visivel");
        var primeiro = elModal.querySelector(".qc-fechar");
        primeiro && primeiro.focus();
      });
    });
  }

  /* ---------- API pública ---------- */
  window.QuiwiConsentimento = {
    abrir: abrir,
    obter: function () { return ler(); },
    permitido: function (cat) { var c = ler(); return cat === "necessarios" || !!(c && c[cat]); },
    aoMudar: function (f) { ouvintes.push(f); },
  };

  /* ---------- Início ---------- */
  // qualquer elemento com data-abrir-cookies abre as preferências (sem JS embutido, compatível com CSP)
  document.addEventListener("click", function (ev) {
    var alvo = ev.target.closest ? ev.target.closest("[data-abrir-cookies]") : null;
    if (alvo) { ev.preventDefault(); abrir(); }
  });

  function iniciar() {
    ativarScripts();
    if (ler()) return;
    var noSite = !!document.getElementById("root");
    if (!noSite) return setTimeout(mostrarBanner, 500);
    // no site principal, espera a abertura animada terminar
    var feito = false;
    var mostrar = function () {
      if (feito) return;
      feito = true;
      setTimeout(mostrarBanner, 1400);
    };
    if (window.__quiwiPronto) mostrar();
    else window.addEventListener("quiwi:pronto", mostrar, { once: true });
    setTimeout(mostrar, 8000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
