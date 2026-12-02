import { motion, useTransform } from "motion/react";
import { MARCA } from "./marca";

const CORPO_COM_FUROS = `${MARCA.corpo} ${MARCA.sementes.join(" ")}`;
const LETRAS = MARCA.letras.join(" ");
const STUDIO = MARCA.studio.join(" ");

/** Semente que "amadurece" (acende) conforme o progresso de rolagem */
function SementeMadura({ d, i, progresso }) {
  const opacidade = useTransform(progresso, [i * 0.22 + 0.02, i * 0.22 + 0.2], [0, 1]);
  return <motion.path d={d} className="semente-madura" style={{ opacity: opacidade }} />;
}

/** Logo completo (símbolo + quiwi + STUDIO), em vetor */
export function Logo({ className, progresso, titulo = "Quiwi Studio", ...resto }) {
  return (
    <svg
      viewBox={`0 0 ${MARCA.logo.w} ${MARCA.logo.h}`}
      className={className}
      role="img"
      aria-label={titulo}
      {...resto}
    >
      <path d={CORPO_COM_FUROS} fillRule="evenodd" className="logo__simbolo" />
      <path d={MARCA.cauda} className="logo__simbolo" />
      {progresso && MARCA.sementes.map((d, i) => <SementeMadura key={i} d={d} i={i} progresso={progresso} />)}
      <path d={LETRAS} fillRule="evenodd" className="logo__texto" />
      <path d={STUDIO} fillRule="evenodd" className="logo__texto" />
    </svg>
  );
}

/** Só o símbolo (kiwi + Q) */
export function Simbolo({ className, ...resto }) {
  return (
    <svg viewBox={`0 0 ${MARCA.simbolo.w} ${MARCA.simbolo.h}`} className={className} aria-hidden="true" {...resto}>
      <path d={CORPO_COM_FUROS} fillRule="evenodd" fill="currentColor" />
      <path d={MARCA.cauda} fill="currentColor" />
    </svg>
  );
}

/** Uma semente isolada (usada como ícone/separador) */
export function Semente({ className, ...resto }) {
  // semente do topo, recentralizada
  return (
    <svg viewBox="50.8 20 14.2 23.3" className={className} aria-hidden="true" {...resto}>
      <path d={MARCA.sementes[3]} fill="currentColor" />
    </svg>
  );
}

export { MARCA };
