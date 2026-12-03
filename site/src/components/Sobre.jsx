import { useRef } from "react";
import { motion, useSpring } from "motion/react";
import { Rotulo, Surgir, TextoRevelado } from "./ui/Revelar";
import { Semente, Simbolo } from "../brand/Logo";
import { IconeAlvo, IconeOlho, IconeLampada, IconeEstrela, IconeEscudo, IconeCoracao, IconeCrescer } from "./ui/Icones";

// ------------------------------------------------------------
// Missão, visão e valores — RASCUNHO para a Quiwi revisar
// ------------------------------------------------------------
const MISSAO =
  "Transformar ideias em objetos 3D criativos e bem-acabados, que deixam o dia a dia mais divertido e cheio de personalidade.";
const VISAO =
  "Ser referência brasileira em peças 3D autorais, reconhecida pelo design original e por uma experiência de compra cuidadosa do primeiro clique à entrega.";
const VALORES = [
  { Icone: IconeLampada, titulo: "Criatividade", texto: "Cada peça nasce de uma ideia original, com design autoral e personalidade." },
  { Icone: IconeEstrela, titulo: "Capricho", texto: "Cuidamos de cada detalhe, da modelagem ao acabamento e à embalagem." },
  { Icone: IconeEscudo, titulo: "Transparência", texto: "Informações claras sobre produtos, entregas e trocas, sem letras miúdas." },
  { Icone: IconeCoracao, titulo: "Proximidade", texto: "Atendimento humano e direto: quem fala com você conhece cada peça." },
  { Icone: IconeCrescer, titulo: "Evolução", texto: "Ouvimos nossos clientes e melhoramos a cada nova coleção." },
];

/** Cartão que inclina levemente seguindo o mouse */
function CartaoInclinavel({ className, children }) {
  const ref = useRef(null);
  const mola = { stiffness: 160, damping: 18, mass: 0.6 };
  const rx = useSpring(0, mola);
  const ry = useSpring(0, mola);
  const mover = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 8);
    rx.set(-(py - 0.5) * 6);
    ref.current.style.setProperty("--px", `${px * 100}%`);
    ref.current.style.setProperty("--py", `${py * 100}%`);
  };
  const sair = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <motion.article ref={ref} className={className} style={{ rotateX: rx, rotateY: ry }} onPointerMove={mover} onPointerLeave={sair}>
      {children}
    </motion.article>
  );
}

export default function Sobre() {
  return (
    <section id="sobre" className="sobre" data-tema="claro">
      <div className="wrap">
        <div className="secao-cab">
          <div>
            <Rotulo num="02">Quem somos</Rotulo>
            <TextoRevelado texto={"Uma Quiwi em\ncada *detalhe.*"} className="titulo-secao" />
          </div>
          <Surgir como="p" className="secao-cab__texto" atraso={0.15}>
            Somos um estúdio brasileiro de modelagem 3D. Criamos peças autorais que unem design, bom humor e acabamento
            caprichado, e levamos tudo isso até você pelas nossas lojas.
          </Surgir>
        </div>

        <div className="sobre__mv">
          <Surgir y={60} className="sobre__mv-wrap">
            <CartaoInclinavel className="mv mv--missao">
              <span className="mv__luz" aria-hidden="true" />
              <Simbolo className="mv__marca" />
              <div className="mv__topo">
                <span className="mv__icone">
                  <IconeAlvo />
                </span>
                <span className="mv__rotulo">Missão</span>
              </div>
              <p className="mv__texto">{MISSAO}</p>
            </CartaoInclinavel>
          </Surgir>
          <Surgir y={60} atraso={0.12} className="sobre__mv-wrap">
            <CartaoInclinavel className="mv mv--visao">
              <span className="mv__luz" aria-hidden="true" />
              <Simbolo className="mv__marca" />
              <div className="mv__topo">
                <span className="mv__icone">
                  <IconeOlho />
                </span>
                <span className="mv__rotulo">Visão</span>
              </div>
              <p className="mv__texto">{VISAO}</p>
            </CartaoInclinavel>
          </Surgir>
        </div>

        <div className="valores">
          <div className="valores__cab">
            <Surgir como="h3" className="valores__titulo">
              Nossos valores
            </Surgir>
            <Surgir como="p" className="valores__sub" atraso={0.1}>
              <Semente className="valores__semente" /> As sementes de tudo o que fazemos.
            </Surgir>
          </div>
          <ul className="valores__grade">
            {VALORES.map(({ Icone, titulo, texto }, i) => (
              <Surgir como="li" key={titulo} atraso={i * 0.08} y={40} className="valor">
                <span className="valor__num">0{i + 1}</span>
                <span className="valor__icone">
                  <Icone />
                </span>
                <h4 className="valor__titulo">{titulo}</h4>
                <p className="valor__texto">{texto}</p>
              </Surgir>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
