import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { Rotulo, Surgir, TextoRevelado, EASE } from "./ui/Revelar";
import { MARCA } from "../brand/marca";
import { rolarParaY } from "../lib/rolagem";
import { IconeCheck } from "./ui/Icones";

const ETAPAS = [
  { n: "01", titulo: "Ideia", modo: "Esboço", texto: "Tudo começa com observação: o que encanta, o que falta na sua estante e muito rabisco no caderno." },
  { n: "02", titulo: "Modelagem", modo: "Malha", texto: "A ideia vira geometria no computador, com medidas pensadas para durar e encaixar perfeitamente." },
  { n: "03", titulo: "Protótipo", modo: "Render", texto: "Testamos, ajustamos e refinamos cada curva até a peça ficar do jeito certo." },
  { n: "04", titulo: "Na sua casa", modo: "Final", texto: "Aprovada, a peça chega às nossas lojas e vai até você embalada com cuidado." },
];

// Posição do símbolo no palco (viewBox 400×400)
const ESC = 2.55;
const TX = 200 - (MARCA.simbolo.w * ESC) / 2;
const TY = 186 - (MARCA.simbolo.h * ESC) / 2;
const CX = TX + MARCA.centro.x * ESC;
const CY = TY + MARCA.centro.y * ESC;
const SIMBOLO_COMPLETO = `${MARCA.corpo} ${MARCA.sementes.join(" ")}`;

/** Pontos (vértices) ao longo do contorno, calculados a partir do próprio SVG */
function useVertices(refs, n) {
  const [pts, setPts] = useState([]);
  useEffect(() => {
    const out = [];
    refs.current.forEach((p, k) => {
      if (!p) return;
      const total = p.getTotalLength();
      const qtd = k === 0 ? n : Math.max(5, Math.round(n / 6));
      for (let i = 0; i < qtd; i++) {
        const pt = p.getPointAtLength((total * i) / qtd);
        out.push([pt.x, pt.y]);
      }
    });
    setPts(out);
  }, [refs, n]);
  return pts;
}

function Palco({ etapa, visivel }) {
  const contornos = useRef([]);
  const vertices = useVertices(contornos, 44);
  const camada = (k) => ({
    initial: { opacity: 0 },
    animate: { opacity: etapa === k ? 1 : 0, scale: etapa === k ? 1 : 0.965 },
    transition: { duration: 0.7, ease: EASE },
    style: { transformBox: "view-box", transformOrigin: "50% 48%" },
  });

  return (
    <svg className="palco__svg" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <pattern id="p-grade" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(188,226,159,.08)" strokeWidth="1" />
        </pattern>
        <pattern id="p-malha" width="6" height="5.2" patternUnits="userSpaceOnUse">
          <path d="M0 0H6M0 0L3 5.2M6 0L3 5.2M0 5.2H6" fill="none" stroke="#86C65C" strokeWidth="0.22" />
        </pattern>
        <radialGradient id="g-argila" cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#EEF0E4" />
          <stop offset=".55" stopColor="#B4BBA3" />
          <stop offset="1" stopColor="#6E785E" />
        </radialGradient>
        <radialGradient id="g-kiwi" cx="34%" cy="26%" r="85%">
          <stop offset="0" stopColor="#5CF03F" />
          <stop offset=".45" stopColor="#1BC404" />
          <stop offset="1" stopColor="#0B7A01" />
        </radialGradient>
        <radialGradient id="g-sombra">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id="c-simbolo">
          <path d={SIMBOLO_COMPLETO} clipRule="evenodd" />
          <path d={MARCA.cauda} />
        </clipPath>
      </defs>

      {/* Base: grade e eixos */}
      <rect width="400" height="400" fill="url(#p-grade)" />
      <line x1="0" y1={CY} x2="400" y2={CY} className="palco__eixo" />
      <line x1={CX} y1="0" x2={CX} y2="400" className="palco__eixo" />

      {/* 01 — Esboço */}
      <motion.g {...camada(0)}>
        <circle cx={CX} cy={CY} r={MARCA.simbolo.h * ESC * 0.52} className="palco__guia" />
        <g transform={`translate(${TX} ${TY}) scale(${ESC})`}>
          {[MARCA.corpo, ...MARCA.sementes, MARCA.cauda].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              className="palco__traco"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: visivel && etapa === 0 ? 1 : 0 }}
              transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.1 + i * 0.12 }}
            />
          ))}
        </g>
        <g className="palco__cota">
          <line x1={TX} y1="360" x2={TX + MARCA.simbolo.w * ESC} y2="360" />
          <line x1={TX} y1="352" x2={TX} y2="368" />
          <line x1={TX + MARCA.simbolo.w * ESC} y1="352" x2={TX + MARCA.simbolo.w * ESC} y2="368" />
          <text x={200} y="384" textAnchor="middle">113,5 × 98,1 un</text>
        </g>
      </motion.g>

      {/* 02 — Malha */}
      <motion.g {...camada(1)}>
        <g transform={`translate(${TX} ${TY}) scale(${ESC})`}>
          <path d={SIMBOLO_COMPLETO} fillRule="evenodd" fill="url(#p-malha)" className="palco__malha" />
          <path d={MARCA.cauda} fill="url(#p-malha)" className="palco__malha" />
          {[MARCA.corpo, ...MARCA.sementes, MARCA.cauda].map((d, i) => (
            <path
              key={i}
              d={d}
              ref={(el) => {
                contornos.current[i] = el;
              }}
              className="palco__aresta"
            />
          ))}
          {vertices.map(([x, y], i) => (
            <rect key={i} x={x - 0.75} y={y - 0.75} width="1.5" height="1.5" className="palco__vertice" />
          ))}
        </g>
      </motion.g>

      {/* 03 — Render em argila */}
      <motion.g {...camada(2)}>
        <ellipse cx={CX + 10} cy={TY + MARCA.simbolo.h * ESC + 16} rx="120" ry="14" fill="url(#g-sombra)" />
        <g transform={`translate(${TX} ${TY}) scale(${ESC})`}>
          <path d={SIMBOLO_COMPLETO} fillRule="evenodd" fill="url(#g-argila)" />
          <path d={MARCA.cauda} fill="url(#g-argila)" />
        </g>
      </motion.g>

      {/* 04 — Final */}
      <motion.g {...camada(3)}>
        <ellipse cx={CX + 10} cy={TY + MARCA.simbolo.h * ESC + 16} rx="125" ry="15" fill="url(#g-sombra)" />
        <g transform={`translate(${TX} ${TY}) scale(${ESC})`}>
          <path d={SIMBOLO_COMPLETO} fillRule="evenodd" fill="url(#g-kiwi)" />
          <path d={MARCA.cauda} fill="url(#g-kiwi)" />
          <g clipPath="url(#c-simbolo)">
            <ellipse cx="34" cy="18" rx="40" ry="16" fill="#fff" opacity=".22" transform="rotate(-24 34 18)" />
            <ellipse cx="92" cy="74" rx="22" ry="5" fill="#fff" opacity=".18" transform="rotate(44 92 74)" />
          </g>
        </g>
      </motion.g>
    </svg>
  );
}

function ItemIndice({ e, i, progresso, ativo, onIr }) {
  const escala = useTransform(progresso, [i / 4, (i + 1) / 4], [0, 1]);
  return (
    <button className={`processo__indice-item${ativo ? " ativo" : ""}`} onClick={() => onIr(i)} aria-current={ativo ? "step" : undefined}>
      <span className="processo__indice-num">{e.n}</span>
      <span className="processo__indice-nome">{e.titulo}</span>
      <span className="processo__indice-barra">
        <motion.span style={{ scaleX: escala }} />
      </span>
    </button>
  );
}

export default function Processo() {
  const trilho = useRef(null);
  const palcoRef = useRef(null);
  const visivel = useInView(palcoRef, { amount: 0.3 });
  const { scrollYProgress } = useScroll({ target: trilho, offset: ["start start", "end end"] });
  const [etapa, setEtapa] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setEtapa(Math.min(3, Math.max(0, Math.floor(v * 4 - 0.0001)))));
  const render = useTransform(scrollYProgress, (v) => `${Math.round(Math.min(1, (v * 4) % 1 || (v >= 1 ? 1 : 0)) * 100)}%`);

  const irPara = (i) => {
    const el = trilho.current;
    const topo = el.getBoundingClientRect().top + window.scrollY;
    const alcance = el.offsetHeight - window.innerHeight;
    rolarParaY(topo + alcance * ((i + 0.5) / 4));
  };

  const e = ETAPAS[etapa];
  return (
    <section id="processo" className="processo" data-tema="escuro">
      <div className="wrap processo__cab">
        <div>
          <Rotulo num="03">Como criamos</Rotulo>
          <TextoRevelado texto={"Do rabisco à\nsua *estante.*"} className="titulo-secao" />
        </div>
        <Surgir como="p" className="secao-cab__texto" atraso={0.15}>
          Cada peça Quiwi passa por um processo cuidadoso antes de chegar às lojas. Role para ver uma peça ganhar forma.
        </Surgir>
      </div>

      <div className="processo__trilho" ref={trilho}>
        <div className="processo__fixo">
          <div className="wrap processo__grade">
            <div className="palco" ref={palcoRef}>
              <div className="palco__ui">
                <span>
                  Etapa {e.n} / 04
                </span>
                <span className="palco__modo">
                  <i /> {e.modo}
                </span>
              </div>
              <Palco etapa={etapa} visivel={visivel} />
              <div className="palco__ui palco__ui--base">
                <span>Quiwi · Viewport 02</span>
                <span>
                  Render <motion.span>{render}</motion.span>
                </span>
              </div>
              <AnimatePresence>
                {etapa === 3 && (
                  <motion.span
                    className="palco__selo"
                    initial={{ opacity: 0, y: 14, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
                  >
                    <IconeCheck /> Disponível nas lojas
                  </motion.span>
                )}
              </AnimatePresence>
              <AnimatePresence>
                <motion.span
                  key={etapa}
                  className="palco__varredura"
                  initial={{ top: "0%", opacity: 1 }}
                  animate={{ top: "100%", opacity: 0 }}
                  transition={{ duration: 1, ease: EASE }}
                />
              </AnimatePresence>
            </div>

            <div className="processo__lado">
              <div className="processo__indice">
                {ETAPAS.map((x, i) => (
                  <ItemIndice key={x.n} e={x} i={i} progresso={scrollYProgress} ativo={i === etapa} onIr={irPara} />
                ))}
              </div>
              <div className="processo__texto-caixa">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={etapa}
                    className="processo__texto"
                    initial={{ opacity: 0, y: 36, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -28, filter: "blur(6px)" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <span className="processo__num">{e.n}</span>
                    <h3>{e.titulo}</h3>
                    <p>{e.texto}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
