import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Rotulo, Surgir, TextoRevelado, EASE } from "./ui/Revelar";
import { DUVIDAS, linkWhatsApp } from "../config";
import { IconeMais, IconeSeta } from "./ui/Icones";

const dadosEstruturados = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: DUVIDAS.map((d) => ({
    "@type": "Question",
    name: d.p,
    acceptedAnswer: { "@type": "Answer", text: d.r },
  })),
});

export default function Duvidas() {
  const [aberto, setAberto] = useState(0);
  return (
    <section id="duvidas" className="duvidas" data-tema="claro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dadosEstruturados }} />
      <div className="wrap duvidas__grade">
        <div className="duvidas__lado">
          <Rotulo num="06">Dúvidas</Rotulo>
          <TextoRevelado texto={"Perguntas\n*frequentes.*"} className="titulo-secao" />
          <Surgir como="p" className="duvidas__ajuda" atraso={0.15}>
            Não encontrou o que procurava?
            <a href={linkWhatsApp("Olá, Quiwi! Tenho uma dúvida.")} target="_blank" rel="noopener noreferrer">
              Fale com a gente <IconeSeta />
            </a>
          </Surgir>
        </div>

        <div className="duvidas__lista">
          {DUVIDAS.map((d, i) => {
            const estaAberto = aberto === i;
            return (
              <Surgir key={d.p} atraso={i * 0.06} y={22} className={`duvida${estaAberto ? " duvida--aberta" : ""}`}>
                <h3 className="duvida__titulo">
                  <button
                    className="duvida__pergunta"
                    aria-expanded={estaAberto}
                    aria-controls={`duvida-${i}`}
                    onClick={() => setAberto(estaAberto ? -1 : i)}
                  >
                    <span className="duvida__num">0{i + 1}</span>
                    <span className="duvida__p">{d.p}</span>
                    <span className="duvida__icone">
                      <IconeMais />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {estaAberto && (
                    <motion.div
                      id={`duvida-${i}`}
                      className="duvida__resposta"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: EASE }}
                    >
                      <p>{d.r}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Surgir>
            );
          })}
        </div>
      </div>
    </section>
  );
}
