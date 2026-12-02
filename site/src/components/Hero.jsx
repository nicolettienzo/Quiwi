import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView } from "motion/react";
import { BotaoMagnetico } from "./ui/BotaoMagnetico";
import { EASE } from "./ui/Revelar";
import { Simbolo } from "../brand/Logo";
import { marcarPronto } from "../lib/carregamento";

const HeroScene = lazy(() => import("./HeroScene"));

function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class LimiteErro extends Component {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  componentDidCatch() {
    marcarPronto("cena");
  }
  render() {
    return this.state.erro ? this.props.reserva : this.props.children;
  }
}

/** Título com a curva de Bézier desenhada sob "forma." */
function Titulo({ ativo }) {
  const linhas = [["Ideias", "que"], ["ganham", "forma."]];
  let n = 0;
  return (
    <h1 className="hero__titulo" aria-label="Ideias que ganham forma.">
      {linhas.map((l, li) => (
        <span className="hero__linha" key={li} aria-hidden="true">
          {l.map((p, pi) => {
            const i = n++;
            const ultimo = p === "forma.";
            const palavra = (
              <span className="mascara">
                <motion.span
                  className={`mascara__in${ultimo ? " destaque" : ""}`}
                  initial={{ y: "112%", rotate: 4 }}
                  animate={ativo ? { y: "0%", rotate: 0 } : {}}
                  transition={{ duration: 1.25, ease: EASE, delay: 0.5 + i * 0.075 }}
                >
                  {p}
                </motion.span>
              </span>
            );
            return (
              <span key={p}>
                {pi > 0 && " "}
                {ultimo ? (
                  <span className="hero__forma">
                    {palavra}
                    <Bezier ativo={ativo} />
                  </span>
                ) : (
                  palavra
                )}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/** Curva de Bézier com alças — linguagem de software 3D/vetorial */
function Bezier({ ativo }) {
  const a = ativo ? "visivel" : "oculto";
  const atraso = 1.25;
  return (
    <svg className="hero__bezier" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <motion.g
        initial="oculto"
        animate={a}
        variants={{ visivel: { transition: { delayChildren: atraso + 0.5, staggerChildren: 0.06 } } }}
      >
        {[
          [4, 20, 52, 30],
          [196, 14, 136, 0],
        ].map(([x1, y1, x2, y2], i) => (
          <motion.g key={i} variants={{ oculto: { opacity: 0 }, visivel: { opacity: 1 } }}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="hero__bezier-alca" />
            <circle cx={x2} cy={y2} r="2.6" className="hero__bezier-ponto" />
            <rect x={x1 - 3} y={y1 - 3} width="6" height="6" className="hero__bezier-ancora" />
          </motion.g>
        ))}
      </motion.g>
      <motion.path
        d="M4 20 C 52 30, 136 0, 196 14"
        className="hero__bezier-curva"
        initial={{ pathLength: 0 }}
        animate={ativo ? { pathLength: 1 } : {}}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: atraso }}
      />
    </svg>
  );
}

/** Interface de viewport 3D sobre a cena */
function Viewport({ ativo, triangulos, eixosRef }) {
  const fmt = triangulos ? triangulos.toLocaleString("pt-BR") : "—";
  const surgir = (d) => ({
    initial: { opacity: 0, y: 8 },
    animate: ativo ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.9, ease: EASE, delay: d },
  });
  return (
    <div className="viewport" aria-hidden="false">
      <div className="viewport__quadro">
        {["tl", "tr", "bl", "br"].map((c, i) => (
          <motion.span key={c} className={`viewport__canto viewport__canto--${c}`} {...surgir(1.1 + i * 0.05)} />
        ))}

        <motion.p className="viewport__rotulo viewport__rotulo--tl" {...surgir(1.3)}>
          <span className="viewport__vivo" /> Viewport · Perspectiva
        </motion.p>
        <motion.p className="viewport__rotulo viewport__rotulo--tr" {...surgir(1.38)}>
          quiwi_simbolo.stl
          <span>{fmt} triângulos</span>
        </motion.p>

        <motion.svg className="viewport__gizmo" viewBox="0 0 44 44" {...surgir(1.45)} aria-hidden="true">
          <circle cx="22" cy="22" r="20" className="viewport__gizmo-fundo" />
          {["x", "y", "z"].map((e, i) => (
            <g key={e} className={`viewport__eixo viewport__eixo--${e}`}>
              <line
                x1="22"
                y1="22"
                x2="22"
                y2="22"
                ref={(el) => {
                  eixosRef.current[i] = { ...(eixosRef.current[i] || {}), line: el };
                }}
              />
              <circle
                r="3.2"
                cx="22"
                cy="22"
                ref={(el) => {
                  eixosRef.current[i] = { ...(eixosRef.current[i] || {}), dot: el };
                }}
              />
            </g>
          ))}
        </motion.svg>

        <motion.p className="viewport__rotulo viewport__rotulo--br" {...surgir(1.5)}>
          Render · Sólido
        </motion.p>
      </div>
    </div>
  );
}

export default function Hero({ pronto }) {
  const ref = useRef(null);
  const eixosRef = useRef([]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visivel = useInView(ref);
  const [triangulos, setTriangulos] = useState(null);
  const webgl = useMemo(temWebGL, []);
  const aoContar = useCallback((n) => setTriangulos(n), []);

  useEffect(() => {
    if (!webgl) marcarPronto("cena");
  }, [webgl]);

  // Saída "Apple": o conteúdo sobe, desfoca e some ao rolar
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const opacidade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const desfoque = useTransform(scrollYProgress, [0, 0.55], ["blur(0px)", "blur(10px)"]);
  const escurecer = useTransform(scrollYProgress, [0, 1], [0, 0.6]);

  const reserva = (
    <div className="hero__reserva">
      <Simbolo />
    </div>
  );

  const entrar = (d) => ({
    initial: { opacity: 0, y: 24 },
    animate: pronto ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1.1, ease: EASE, delay: d },
  });

  return (
    <section id="topo" ref={ref} className="hero" data-tema="escuro">
      <div className="hero__fundo" aria-hidden="true" />
      <div className="hero__cena" aria-hidden="true">
        {webgl ? (
          <LimiteErro reserva={reserva}>
            <Suspense fallback={null}>
              <HeroScene progresso={scrollYProgress} ativo={visivel} eixosRef={eixosRef} onTriangulos={aoContar} />
            </Suspense>
          </LimiteErro>
        ) : (
          reserva
        )}
      </div>
      <motion.div className="hero__escuro" style={{ opacity: escurecer }} aria-hidden="true" />

      <Viewport ativo={pronto} triangulos={triangulos} eixosRef={eixosRef} />

      <motion.div className="hero__conteudo wrap" style={{ y, opacity: opacidade, filter: desfoque }}>
        <motion.p className="hero__selo" {...entrar(0.35)}>
          <span className="hero__selo-ponto" />
          Estúdio de modelagem 3D
          <span className="hero__selo-sep" />
          Brasil
        </motion.p>
        <Titulo ativo={pronto} />
        <motion.p className="hero__texto" {...entrar(0.95)}>
          Criamos peças 3D com personalidade, do primeiro rabisco ao objeto na sua mão. Escolha nas nossas lojas
          ou traga a sua ideia para a gente modelar.
        </motion.p>
        <motion.div className="hero__acoes" {...entrar(1.08)}>
          <BotaoMagnetico href="#lojas">Ver as lojas</BotaoMagnetico>
          <BotaoMagnetico href="#pedido" variante="vidro">
            <span className="so-largo">Pedir projeto personalizado</span>
            <span className="so-estreito">Pedir projeto</span>
          </BotaoMagnetico>
        </motion.div>
      </motion.div>

      <motion.a href="#manifesto" className="hero__rolar" {...entrar(1.6)}>
        <span>Role para explorar</span>
        <span className="hero__rolar-trilho">
          <span className="hero__rolar-gota" />
        </span>
      </motion.a>
    </section>
  );
}
