import { motion } from "motion/react";
import { Rotulo, Surgir, TextoRevelado } from "./ui/Revelar";
import { BotaoMagnetico } from "./ui/BotaoMagnetico";
import { CONFIG, linkWhatsApp } from "../config";
import { IconeEstrela } from "./ui/Icones";

const Aspas = () => (
  <svg className="convite__aspas" viewBox="0 0 64 48" aria-hidden="true">
    <motion.path
      d="M4 44V28C4 14 11 6 24 4l2 6c-7 2-10 7-10 14h10v20zM36 44V28C36 14 43 6 56 4l2 6c-7 2-10 7-10 14h10v20z"
      initial={{ pathLength: 0, fillOpacity: 0 }}
      whileInView={{ pathLength: 1, fillOpacity: 1 }}
      viewport={{ once: true }}
      transition={{ pathLength: { duration: 1.4, ease: [0.65, 0, 0.35, 1] }, fillOpacity: { delay: 1, duration: 0.6 } }}
    />
  </svg>
);

/** Baralho de cartões vazios — os lugares esperando os primeiros depoimentos */
function Baralho() {
  const cartas = [
    { r: -9, x: -46, y: 22 },
    { r: 2, x: 0, y: 0 },
    { r: 11, x: 50, y: 30 },
  ];
  return (
    <motion.div className="baralho" initial="fechado" whileInView="aberto" whileHover="leque" viewport={{ once: true, amount: 0.4 }}>
      {cartas.map((c, i) => (
        <motion.div
          key={i}
          className={`baralho__carta${i === 1 ? " baralho__carta--frente" : ""}`}
          variants={{
            fechado: { rotate: 0, x: 0, y: 60, opacity: 0 },
            aberto: { rotate: c.r, x: c.x, y: c.y, opacity: 1, transition: { delay: 0.15 * i, type: "spring", stiffness: 110, damping: 16 } },
            leque: { rotate: c.r * 1.6, x: c.x * 1.7, y: c.y - 10, opacity: 1, transition: { type: "spring", stiffness: 160, damping: 15 } },
          }}
        >
          <div className="baralho__estrelas">
            {[0, 1, 2, 3, 4].map((k) => (
              <IconeEstrela key={k} cheia={i === 1} />
            ))}
          </div>
          <span className="baralho__linha" style={{ width: "92%" }} />
          <span className="baralho__linha" style={{ width: "80%" }} />
          <span className="baralho__linha" style={{ width: "56%" }} />
          <div className="baralho__autor">
            <span className="baralho__avatar" />
            <span className="baralho__nome">{i === 1 ? "Seu nome aqui" : ""}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function Convite() {
  return (
    <div className="convite">
      <Surgir className="convite__texto">
        <Aspas />
        <h3>Os primeiros depoimentos estão chegando.</h3>
        <p>
          A Quiwi acabou de nascer, e a sua opinião pode inaugurar este mural. Comprou uma peça? Conte pra gente como foi.
        </p>
        <BotaoMagnetico
          href={linkWhatsApp("Olá, Quiwi! Quero deixar meu depoimento sobre a peça que comprei.")}
          variante="escuro"
        >
          Enviar meu depoimento
        </BotaoMagnetico>
      </Surgir>
      <Baralho />
    </div>
  );
}

function Mural({ lista }) {
  return (
    <div className="mural">
      {lista.map((d, i) => (
        <Surgir key={i} como="figure" className="mural__item" atraso={(i % 3) * 0.08}>
          <div className="baralho__estrelas" aria-label={`Nota ${d.nota ?? 5} de 5`}>
            {[0, 1, 2, 3, 4].map((k) => (
              <IconeEstrela key={k} cheia={k < (d.nota ?? 5)} />
            ))}
          </div>
          <blockquote>“{d.texto}”</blockquote>
          <figcaption>
            <span className="mural__avatar">{d.nome?.[0]}</span>
            <span>
              <strong>{d.nome}</strong>
              <small>{d.origem}</small>
            </span>
          </figcaption>
        </Surgir>
      ))}
    </div>
  );
}

export default function Depoimentos() {
  const lista = CONFIG.depoimentos;
  return (
    <section id="depoimentos" className="depo" data-tema="claro">
      <div className="wrap">
        <div className="secao-cab">
          <div>
            <Rotulo num="05">Clientes</Rotulo>
            <TextoRevelado texto={"Quem já tem\numa *Quiwi.*"} className="titulo-secao" />
          </div>
          <Surgir como="p" className="secao-cab__texto" atraso={0.15}>
            Opiniões reais de quem comprou nas nossas lojas ou encomendou um projeto personalizado.
          </Surgir>
        </div>
        {lista.length ? <Mural lista={lista} /> : <Convite />}
      </div>
    </section>
  );
}
