import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Semente } from "../brand/Logo";

/** Faixa infinita que acelera e inverte com a velocidade da rolagem */
function Linha({ itens, velocidade = 60, direcao = 1, className = "" }) {
  const reduzir = useReducedMotion();
  const x = useMotionValue(0);
  const trilho = useRef(null);
  const sentido = useRef(direcao);
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const velSuave = useSpring(vel, { damping: 50, stiffness: 400 });
  const fator = useTransform(velSuave, [-1800, 0, 1800], [-5, 0, 5], { clamp: false });

  useAnimationFrame((_, delta) => {
    if (reduzir || !trilho.current) return;
    const metade = trilho.current.scrollWidth / 2 || 1;
    const f = fator.get();
    if (f < 0) sentido.current = -direcao;
    else if (f > 0) sentido.current = direcao;
    let mover = sentido.current * velocidade * (delta / 1000);
    mover += mover * Math.abs(f);
    const nx = (((x.get() - mover) % metade) - metade) % metade;
    x.set(nx);
  });

  return (
    <div className={`faixa ${className}`}>
      <motion.div ref={trilho} className="faixa__trilho" style={{ x }}>
        {[0, 1].map((k) => (
          <div className="faixa__grupo" key={k} aria-hidden={k === 1 || undefined}>
            {itens.map((t) => (
              <span key={t} className="faixa__item">
                {t}
                <Semente className="faixa__semente" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default function Faixas() {
  return (
    <section className="faixas" aria-label="O que a Quiwi faz">
      <div className="faixas__a">
        <Linha
          className="faixa--kiwi"
          itens={["Modelagem 3D", "Peças autorais", "Projetos sob medida", "Presentes únicos", "Decoração", "Colecionáveis"]}
        />
      </div>
      <div className="faixas__b">
        <Linha
          className="faixa--tinta"
          direcao={-1}
          velocidade={45}
          itens={["Do rabisco ao objeto", "Prévias antes de produzir", "Acabamento caprichado", "Feito no Brasil"]}
        />
      </div>
    </section>
  );
}
