import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import { Logo } from "../brand/Logo";
import { NAVEGACAO, CONFIG } from "../config";
import { BotaoMagnetico } from "./ui/BotaoMagnetico";
import { EASE } from "./ui/Revelar";
import { travarRolagem } from "../lib/rolagem";
import { IconeTikTok, IconeShopee, IconeInstagram } from "./ui/Icones";

/* ------------------------------------------------------------
   Mapa de deslocamento do vidro líquido (refração nas bordas)
   R = deslocamento em X, G = deslocamento em Y (128 = neutro)
   ------------------------------------------------------------ */
function gerarMapa(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const r = h / 2;
  const borda = Math.min(h * 0.45, 28);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x, r), w - r);
      const dx = x - cx;
      const dy = y - r;
      const dist = Math.hypot(dx, dy);
      const dentro = r - dist;
      let R = 128;
      let G = 128;
      if (dentro > 0 && dentro < borda && dist > 0) {
        const k = Math.pow(1 - dentro / borda, 2.2);
        R = 128 + (dx / dist) * k * 127;
        G = 128 + (dy / dist) * k * 127;
      }
      const i = (y * w + x) * 4;
      img.data[i] = R;
      img.data[i + 1] = G;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function useVidroLiquido(ref) {
  // A refração real só funciona em navegadores Chromium com mouse (desktop)
  const suporta = useMemo(
    () =>
      typeof navigator !== "undefined" &&
      !!navigator.userAgentData?.brands?.some((b) => /Chromium|Chrome|Edge/.test(b.brand)) &&
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-transparency: reduce)").matches,
    []
  );
  const [mapa, setMapa] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!suporta || !el) return;
    let t;
    const gerar = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w && h) setMapa({ url: gerarMapa(w, h), w, h });
    };
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(gerar, 140);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [suporta, ref]);
  return mapa;
}

/* ------------------------------------------------------------
   Menu do celular — folha de vidro que se abre em círculo
   ------------------------------------------------------------ */
function MenuMovel({ onFechar, ativo }) {
  const origem = typeof window !== "undefined" ? `${window.innerWidth - 46}px 42px` : "90% 40px";
  return (
    <motion.div
      className="menu-movel"
      id="menu-movel"
      initial={{ clipPath: `circle(0% at ${origem})` }}
      animate={{ clipPath: `circle(150% at ${origem})` }}
      exit={{ clipPath: `circle(0% at ${origem})` }}
      transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
    >
      <nav aria-label="Menu" className="menu-movel__nav">
        <ul>
          {NAVEGACAO.map((l, i) => (
            <li key={l.id} className="mascara">
              <motion.a
                href={`#${l.id}`}
                onClick={onFechar}
                className={ativo === l.id ? "ativo" : ""}
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                exit={{ y: "110%" }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.06 }}
              >
                <span className="menu-movel__num">0{i + 1}</span>
                {l.rotulo}
              </motion.a>
            </li>
          ))}
        </ul>
      </nav>
      <motion.div
        className="menu-movel__base"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <BotaoMagnetico href="#pedido" onClick={onFechar}>
          Pedir projeto
        </BotaoMagnetico>
        <div className="menu-movel__redes">
          <a href={CONFIG.links.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok Shop"><IconeTikTok /></a>
          <a href={CONFIG.links.shopee} target="_blank" rel="noopener noreferrer" aria-label="Shopee"><IconeShopee /></a>
          <a href={CONFIG.links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><IconeInstagram /></a>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   Cabeçalho
   ------------------------------------------------------------ */
export default function Header({ pronto }) {
  const vidroRef = useRef(null);
  const barraRef = useRef(null);
  const mapa = useVidroLiquido(vidroRef);
  const { scrollY, scrollYProgress } = useScroll();
  const [tema, setTema] = useState("escuro");
  const [compacto, setCompacto] = useState(false);
  const [ativo, setAtivo] = useState(null);
  const [hover, setHover] = useState(null);
  const [menu, setMenu] = useState(false);

  const detectar = useCallback(() => {
    const linha = 38;
    let t = "escuro";
    document.querySelectorAll("main [data-tema], footer[data-tema]").forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= linha && r.bottom > linha) t = s.dataset.tema;
    });
    setTema(t === "escuro" ? "escuro" : "claro");

    const meio = window.innerHeight * 0.4;
    let a = null;
    NAVEGACAO.forEach((l) => {
      const el = document.getElementById(l.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top <= meio && r.bottom > meio) a = l.id;
    });
    setAtivo(a);
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    setCompacto(y > 60);
    detectar();
  });
  useEffect(() => {
    if (pronto) detectar();
  }, [pronto, detectar]);

  useEffect(() => {
    if (!pronto) return;
    travarRolagem(menu);
    const esc = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu, pronto]);

  // Reflexo de luz que acompanha o cursor
  const moverLuz = (e) => {
    const r = barraRef.current.getBoundingClientRect();
    barraRef.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    barraRef.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const marcado = hover ?? ativo;

  return (
    <>
      <header className="cab" data-tema-cab={menu ? "escuro" : tema} data-compacto={compacto || undefined}>
        {mapa && (
          <svg className="cab__filtro" aria-hidden="true" width="0" height="0">
            <filter
              id="vidro-liquido"
              x="0"
              y="0"
              width={mapa.w}
              height={mapa.h}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feImage href={mapa.url} x="0" y="0" width={mapa.w} height={mapa.h} preserveAspectRatio="none" result="mapa" />
              <feDisplacementMap in="SourceGraphic" in2="mapa" scale="38" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
        )}

        <nav className="cab__barra" ref={barraRef} onPointerMove={moverLuz} aria-label="Principal">
          <motion.div
            ref={vidroRef}
            className={`cab__vidro${mapa ? " cab__vidro--refrata" : ""}`}
            initial={{ opacity: 0, scaleX: 0.9 }}
            animate={pronto ? { opacity: 1, scaleX: 1 } : {}}
            transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
          >
            <span className="cab__reflexo" />
          </motion.div>

          <a href="#topo" className="cab__marca" aria-label="Quiwi Studio — voltar ao início">
            {pronto ? (
              <motion.div layoutId="logo-quiwi" className="cab__logo" transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}>
                <Logo progresso={scrollYProgress} titulo="Quiwi Studio" />
              </motion.div>
            ) : (
              <div className="cab__logo" />
            )}
          </a>

          <motion.ul
            className="cab__links"
            onMouseLeave={() => setHover(null)}
            initial="oculto"
            animate={pronto ? "visivel" : "oculto"}
            variants={{ visivel: { transition: { staggerChildren: 0.06, delayChildren: 0.75 } } }}
          >
            {NAVEGACAO.map((l) => (
              <motion.li
                key={l.id}
                variants={{ oculto: { opacity: 0, y: -10 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}
              >
                <a
                  href={`#${l.id}`}
                  className={`cab__link${ativo === l.id ? " cab__link--ativo" : ""}`}
                  aria-current={ativo === l.id ? "location" : undefined}
                  onMouseEnter={() => setHover(l.id)}
                  onFocus={() => setHover(l.id)}
                  onBlur={() => setHover(null)}
                >
                  {marcado === l.id && (
                    <motion.span layoutId="cab-gota" className="cab__gota" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <span className="cab__link-txt">{l.rotulo}</span>
                </a>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            className="cab__acoes"
            initial={{ opacity: 0, x: 12 }}
            animate={pronto ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: 0.95 }}
          >
            <BotaoMagnetico href="#pedido" className="cab__cta" forca={0.18}>
              Pedir projeto
            </BotaoMagnetico>
            <button
              className="cab__menu-btn"
              aria-expanded={menu}
              aria-controls="menu-movel"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenu((m) => !m)}
            >
              <span />
              <span />
            </button>
          </motion.div>
        </nav>
      </header>

      <AnimatePresence>{menu && <MenuMovel onFechar={() => setMenu(false)} ativo={ativo} />}</AnimatePresence>
    </>
  );
}
