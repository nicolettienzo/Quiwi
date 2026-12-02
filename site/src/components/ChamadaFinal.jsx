import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Rotulo, Surgir, TextoRevelado } from "./ui/Revelar";
import { BotaoMagnetico } from "./ui/BotaoMagnetico";
import { GradienteVivo } from "./ui/GradienteVivo";
import { Simbolo } from "../brand/Logo";

export default function ChamadaFinal() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const giro = useTransform(scrollYProgress, [0, 1], [-35, 45]);
  const y = useTransform(scrollYProgress, [0, 1], ["14%", "-14%"]);

  return (
    <section ref={ref} className="final" data-tema="kiwi">
      <div className="final__fundo" aria-hidden="true">
        <GradienteVivo cores={["#16A803", "#2FDB17", "#0D7A02", "#DCEB5F"]} velocidade={0.9} />
      </div>
      <motion.div className="final__simbolo" style={{ rotate: giro, y }} aria-hidden="true">
        <Simbolo />
      </motion.div>
      <div className="wrap final__conteudo">
        <Rotulo>Vamos criar?</Rotulo>
        <TextoRevelado como="h2" texto={"Sua próxima peça\nfavorita ainda\nnão existe."} className="final__titulo" passo={0.05} />
        <Surgir className="final__acoes" atraso={0.3}>
          <BotaoMagnetico href="#pedido" variante="escuro">
            Pedir projeto
          </BotaoMagnetico>
          <BotaoMagnetico href="#lojas" variante="contorno">
            Ver as lojas
          </BotaoMagnetico>
        </Surgir>
      </div>
    </section>
  );
}
