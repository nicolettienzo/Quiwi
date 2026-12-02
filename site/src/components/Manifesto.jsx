import { useMemo, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Rotulo } from "./ui/Revelar";
import { Semente, Simbolo } from "../brand/Logo";

// Texto do manifesto. {chip} insere um ícone que "brota" quando a palavra acende.
const TEXTO = [
  "Toda peça Quiwi nasce de uma",
  { p: "ideia", chip: "semente" },
  "pequena. A gente transforma em",
  { p: "geometria,", chip: "cubo" },
  "lapida cada detalhe e entrega um objeto feito para caber na sua",
  { p: "mão.", chip: "toque" },
];

function montar() {
  const out = [];
  TEXTO.forEach((t) => {
    if (typeof t === "string") t.split(" ").forEach((p) => out.push({ p }));
    else out.push({ p: t.p, destaque: true, chip: t.chip });
  });
  return out;
}

const Cubo = () => (
  <svg viewBox="0 0 40 40" className="chip__cubo" aria-hidden="true">
    <path d="M20 5 33 12.5v15L20 35 7 27.5v-15z M7 12.5 20 20 33 12.5 M20 20v15" />
    <path d="M13.5 8.75 26.5 16.25 M26.5 8.75 13.5 16.25 M20 20 7 27.5 M20 20l13 7.5" className="chip__cubo-tri" />
  </svg>
);

function Chip({ tipo, progresso, limiar }) {
  const s = useTransform(progresso, [limiar - 0.015, limiar + 0.04], [0, 1]);
  const r = useTransform(progresso, [limiar - 0.015, limiar + 0.04], [-40, 0]);
  return (
    <motion.span className={`chip chip--${tipo}`} style={{ scale: s, rotate: r }} aria-hidden="true">
      {tipo === "semente" && <Semente />}
      {tipo === "cubo" && <Cubo />}
      {tipo === "toque" && <Simbolo />}
    </motion.span>
  );
}

function Palavra({ w, i, n, progresso }) {
  const ini = 0.06 + (i / n) * 0.74;
  const fim = ini + (0.74 / n) * 2.2;
  const op = useTransform(progresso, [ini, fim], [0.13, 1]);
  const y = useTransform(progresso, [ini, fim], [6, 0]);
  return (
    <>
      <motion.span className={`manifesto__palavra${w.destaque ? " manifesto__destaque" : ""}`} style={{ opacity: op, y }}>
        {w.p}
      </motion.span>
      {w.chip && (
        <>
          {" "}
          <Chip tipo={w.chip} progresso={progresso} limiar={fim} />
        </>
      )}{" "}
    </>
  );
}

export default function Manifesto() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const palavras = useMemo(montar, []);
  const textoPlano = palavras.map((w) => w.p).join(" ");
  const barra = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);

  return (
    <section id="manifesto" ref={ref} className="manifesto" data-tema="claro">
      <div className="manifesto__fixo">
        <div className="wrap manifesto__in">
          <Rotulo num="01">Manifesto</Rotulo>
          <p className="manifesto__texto">
            <span className="sr">{textoPlano}</span>
            <span aria-hidden="true">
              {palavras.map((w, i) => (
                <Palavra key={i} w={w} i={i} n={palavras.length} progresso={scrollYProgress} />
              ))}
            </span>
          </p>
          <div className="manifesto__rodape">
            <span>Quiwi Studio</span>
            <span className="manifesto__trilho">
              <motion.span style={{ scaleX: barra }} />
            </span>
            <span>Feito no Brasil</span>
          </div>
        </div>
      </div>
    </section>
  );
}
