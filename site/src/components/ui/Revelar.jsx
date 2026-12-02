import { motion } from "motion/react";

export const EASE = [0.16, 1, 0.3, 1];
export const EASE_SUAVE = [0.65, 0, 0.35, 1];

/** Divide o texto em palavras. *trecho* vira destaque, \n vira quebra de linha. */
function quebrar(texto) {
  const out = [];
  texto.split(/(\*[^*]+\*)/).forEach((seg) => {
    if (!seg) return;
    const destaque = seg.startsWith("*");
    seg
      .replace(/\*/g, "")
      .split(/( |\n)/)
      .forEach((p) => {
        if (p === "\n") out.push({ quebra: true });
        else if (p.trim()) out.push({ p, destaque });
      });
  });
  return out;
}

/**
 * Título com palavras que sobem de dentro de uma máscara.
 * - por padrão anima ao entrar na tela
 * - com `ativo` definido, anima quando `ativo` vira true (ex.: após o carregamento)
 */
export function TextoRevelado({ texto, como: Tag = "h2", className, atraso = 0, passo = 0.045, ativo, duracao = 1.1 }) {
  const itens = quebrar(texto);
  const controlado = ativo !== undefined;
  const M = motion[Tag];
  let n = 0;
  // O título inteiro observa a tela e propaga o estado para cada palavra
  // (palavras curtas, como "A", escondidas na máscara não eram detectadas sozinhas)
  return (
    <M
      className={className}
      aria-label={texto.replace(/\*/g, "").replace(/\n/g, " ")}
      initial="oculto"
      {...(controlado
        ? { animate: ativo ? "visivel" : "oculto" }
        : { whileInView: "visivel", viewport: { once: true, margin: "0px 0px -12% 0px" } })}
    >
      {itens.map((w, i) => {
        if (w.quebra) return <br key={i} />;
        const indice = n++;
        return (
          <span key={i} aria-hidden="true">
            <span className="mascara">
              <motion.span
                className={`mascara__in${w.destaque ? " destaque" : ""}`}
                variants={{ oculto: { y: "112%", rotate: 3 }, visivel: { y: "0%", rotate: 0 } }}
                transition={{ duration: duracao, ease: EASE, delay: atraso + indice * passo }}
              >
                {w.p}
              </motion.span>
            </span>
            {itens[i + 1] && !itens[i + 1].quebra ? " " : null}
          </span>
        );
      })}
    </M>
  );
}

/** Elemento que surge (sobe + aparece) ao entrar na tela */
export function Surgir({ children, atraso = 0, y = 32, como = "div", className, ...resto }) {
  const M = motion[como];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: EASE, delay: atraso }}
      {...resto}
    >
      {children}
    </M>
  );
}

/** Rótulo de seção: ● (02) Lojas */
export function Rotulo({ num, children, className = "" }) {
  return (
    <Surgir como="p" y={12} className={`rotulo ${className}`}>
      <span className="rotulo__ponto" />
      {num && <span className="rotulo__num">({num})</span>}
      <span>{children}</span>
    </Surgir>
  );
}
