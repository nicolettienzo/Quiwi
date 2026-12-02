import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useTransform, animate } from "motion/react";
import { MARCA } from "../brand/marca";
import { ouvirCarregamento } from "../lib/carregamento";
import { EASE, EASE_SUAVE } from "./ui/Revelar";

const MENSAGENS = [
  "Inicializando viewport",
  "Carregando vértices",
  "Calculando normais",
  "Suavizando arestas",
  "Aplicando textura de kiwi",
  "Polindo os detalhes",
];

// Distância para centralizar só o símbolo antes de o nome aparecer
const DESLOCAMENTO = (MARCA.logo.w - MARCA.simbolo.w) / 2;
// Ponta da "cauda" do Q (onde acontece o clique)
const PONTA = { x: 73.5, y: 67.5 };

const centroX = (d) => {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  return (Math.min(...xs) + Math.max(...xs)) / 2;
};
const CENTRO_STUDIO = (centroX(MARCA.studio[0]) + centroX(MARCA.studio.at(-1))) / 2;

/** Semente: surge com mola e depois "gira" como um indicador de carregamento */
function Semente({ d, i, girando, rapido }) {
  return (
    <motion.path
      d={d}
      className="carregador__semente"
      style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
      initial={{ scale: 0, opacity: 1 }}
      animate={girando ? { scale: 1, opacity: [1, 1, 0.18, 1] } : { scale: 1, opacity: 1 }}
      transition={
        girando
          ? {
              scale: { type: "spring", stiffness: 420, damping: 15, delay: (rapido ? 0.25 : 0.85) + i * 0.09 },
              opacity: { duration: 1, times: [0, 0.12, 0.55, 1], repeat: Infinity, ease: "easeInOut", delay: (rapido ? 0.5 : 1.35) + i * 0.25 },
            }
          : { duration: 0.25 }
      }
    />
  );
}

export default function Loader({ onFim }) {
  // Quem já visitou nesta sessão vê uma versão curta
  const rapido = useMemo(() => {
    try {
      return sessionStorage.getItem("quiwi-visitou") === "1";
    } catch {
      return false;
    }
  }, []);

  const [fase, setFase] = useState("carregando"); // carregando → clique → marca
  const [pct, setPct] = useState(0);
  const [msg, setMsg] = useState(0);
  const progresso = useMotionValue(0);
  useMotionValueEvent(progresso, "change", (v) => setPct(Math.round(v)));
  const escalaBarra = useTransform(progresso, [0, 100], [0, 1]);
  const brilho = useTransform(progresso, [0, 100], [0.2, 0.75]);

  // Progresso: tempo mínimo + espera real (fontes e cena 3D)
  useEffect(() => {
    let pronto = false;
    let minimo = false;
    let fim = false;
    const ctrls = [];
    const tentar = () => {
      if (!pronto || !minimo || fim) return;
      fim = true;
      ctrls.forEach((c) => c.stop());
      ctrls.push(
        animate(progresso, 100, {
          duration: rapido ? 0.25 : 0.5,
          ease: EASE_SUAVE,
          onComplete: () => setFase("clique"),
        })
      );
    };
    ctrls.push(
      animate(progresso, 88, {
        duration: rapido ? 0.45 : 1.55,
        ease: [0.33, 1, 0.68, 1],
        onComplete: () => {
          minimo = true;
          if (!pronto) ctrls.push(animate(progresso, 97, { duration: 5, ease: "linear" }));
          tentar();
        },
      })
    );
    const parar = ouvirCarregamento((e) => {
      if (e.fontes && e.cena) {
        pronto = true;
        tentar();
      }
    });
    const limite = setTimeout(() => {
      pronto = true;
      tentar();
    }, 5000);
    return () => {
      ctrls.forEach((c) => c.stop());
      parar();
      clearTimeout(limite);
    };
  }, [progresso, rapido]);

  // Mensagens de "log" de renderização
  useEffect(() => {
    if (fase !== "carregando") return;
    const t = setInterval(() => setMsg((m) => (m + 1) % MENSAGENS.length), rapido ? 160 : 360);
    return () => clearInterval(t);
  }, [fase, rapido]);

  // Sequência final: clique → nome → abre o site
  useEffect(() => {
    if (fase === "clique") {
      const t = setTimeout(() => setFase("marca"), rapido ? 260 : 620);
      return () => clearTimeout(t);
    }
    if (fase === "marca") {
      try {
        sessionStorage.setItem("quiwi-visitou", "1");
      } catch {
        /* sem armazenamento: tudo bem */
      }
      const t = setTimeout(onFim, rapido ? 750 : 1300);
      return () => clearTimeout(t);
    }
  }, [fase, rapido, onFim]);

  const girando = fase === "carregando";
  const marca = fase === "marca";

  return (
    <motion.div
      className="carregador"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div className="carregador__brilho" style={{ opacity: brilho }} />
      <div className="carregador__chao" />

      <motion.div
        className="carregador__ui"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, y: -60 }}
        transition={{ duration: 0.6 }}
      >
        <div className="carregador__topo">
          <span>Quiwi Studio</span>
          <span>Modelagem 3D — Brasil</span>
        </div>
        <div className="carregador__base">
          <p className="carregador__log">
            <span className="carregador__prompt">›</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={girando ? msg : "ok"}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                {girando ? `${MENSAGENS[msg]}…` : "Pronto. Bem-vindo à Quiwi."}
              </motion.span>
            </AnimatePresence>
            <span className="carregador__cursor" />
          </p>
          <p className="carregador__pct" aria-hidden="true">
            {String(pct).padStart(3, "0")}
            <small>%</small>
          </p>
        </div>
      </motion.div>

      <div className="carregador__palco">
        <motion.div layoutId="logo-quiwi" className="carregador__logo" transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}>
          <svg viewBox={`0 0 ${MARCA.logo.w} ${MARCA.logo.h}`} role="img" aria-label="Quiwi Studio">
            <defs>
              <clipPath id="clip-letras">
                <rect x="118" y="-4" width="240" height="92.6" />
              </clipPath>
            </defs>

            {/* Símbolo: começa centralizado e desliza para a esquerda quando o nome entra */}
            <motion.g initial={{ x: DESLOCAMENTO }} animate={{ x: marca ? 0 : DESLOCAMENTO }} transition={{ duration: 1.05, ease: EASE }}>
              <motion.g
                style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
                animate={fase === "clique" ? { scale: [1, 0.95, 1.01, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
              >
                <motion.path
                  d={MARCA.corpo}
                  className="carregador__corpo"
                  initial={{ pathLength: 0, fillOpacity: 0, strokeOpacity: 1 }}
                  animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0 }}
                  transition={{
                    pathLength: { duration: rapido ? 0.5 : 1.05, ease: EASE_SUAVE, delay: 0.1 },
                    fillOpacity: { duration: 0.55, delay: rapido ? 0.35 : 0.85 },
                    strokeOpacity: { duration: 0.4, delay: rapido ? 0.5 : 1.1 },
                  }}
                />
                {MARCA.sementes.map((d, i) => (
                  <Semente key={i} d={d} i={i} girando={girando} rapido={rapido} />
                ))}
              </motion.g>

              {/* A cauda do Q entra como um cursor e "clica" */}
              <motion.path
                d={MARCA.cauda}
                className="carregador__cauda"
                initial={{ x: 24, y: 24, opacity: 0 }}
                animate={girando ? { x: 24, y: 24, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 280, damping: 18, opacity: { duration: 0.15 } }}
              />
              {!girando && (
                <motion.circle
                  cx={PONTA.x}
                  cy={PONTA.y}
                  fill="none"
                  className="carregador__onda"
                  initial={{ r: 4, opacity: 0.9, strokeWidth: 1.6 }}
                  animate={{ r: 58, opacity: 0, strokeWidth: 0.2 }}
                  transition={{ duration: 1, delay: 0.2, ease: EASE }}
                />
              )}
            </motion.g>

            {/* quiwi — letras sobem de dentro de uma máscara */}
            <g clipPath="url(#clip-letras)">
              {MARCA.letras.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  fillRule="evenodd"
                  className="carregador__letra"
                  initial={{ y: 96 }}
                  animate={{ y: marca ? 0 : 96 }}
                  transition={{ duration: 1, ease: EASE, delay: 0.14 + i * 0.055 }}
                />
              ))}
            </g>

            {/* STUDIO — letras se espalham a partir do centro */}
            {MARCA.studio.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fillRule="evenodd"
                className="carregador__letra"
                initial={{ opacity: 0, x: (CENTRO_STUDIO - centroX(d)) * 0.6 }}
                animate={marca ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
              />
            ))}
          </svg>
        </motion.div>
      </div>

      <motion.div className="carregador__barra" style={{ scaleX: escalaBarra }} />
      <p className="sr" role="status">
        Carregando Quiwi Studio
      </p>
    </motion.div>
  );
}
