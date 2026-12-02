import { useRef } from "react";
import { motion, useSpring } from "motion/react";
import { IconeSeta } from "./Icones";

/** Botão em pílula que "puxa" levemente em direção ao cursor */
export function BotaoMagnetico({
  href,
  children,
  variante = "kiwi",
  seta = true,
  icone,
  forca = 0.22,
  className = "",
  ...resto
}) {
  const ref = useRef(null);
  const mola = { stiffness: 240, damping: 18, mass: 0.6 };
  const x = useSpring(0, mola);
  const y = useSpring(0, mola);

  const mover = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * forca);
    y.set((e.clientY - (r.top + r.height / 2)) * forca);
  };
  const soltar = () => {
    x.set(0);
    y.set(0);
  };

  const Tag = href ? motion.a : motion.button;
  const externo = href && /^https?:/.test(href);
  return (
    <Tag
      ref={ref}
      href={href}
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      style={{ x, y }}
      onPointerMove={mover}
      onPointerLeave={soltar}
      whileTap={{ scale: 0.96 }}
      className={`botao botao--${variante}${seta || icone ? "" : " botao--sem-seta"} ${className}`}
      {...resto}
    >
      <span>{children}</span>
      {(seta || icone) && <span className="botao__seta">{icone ?? <IconeSeta />}</span>}
    </Tag>
  );
}
