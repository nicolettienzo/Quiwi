import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { linkWhatsApp } from "../config";
import { IconeWhatsApp } from "./ui/Icones";

export default function BotaoWhatsApp({ pronto }) {
  // Some enquanto o formulário de pedido está na tela (ele já leva ao WhatsApp)
  const [noFormulario, setNoFormulario] = useState(false);
  useEffect(() => {
    const alvo = document.querySelector(".form");
    if (!alvo) return;
    const io = new IntersectionObserver(([e]) => setNoFormulario(e.isIntersecting), { threshold: 0.15 });
    io.observe(alvo);
    return () => io.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {pronto && !noFormulario && (
        <motion.a
          className="zap"
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar com a Quiwi no WhatsApp"
          initial="oculto"
          animate="visivel"
          exit="oculto"
          whileHover="aberto"
          whileFocus="aberto"
          variants={{
            oculto: { scale: 0, opacity: 0, transition: { duration: 0.25 } },
            visivel: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 18 } },
            aberto: { scale: 1, opacity: 1 },
          }}
        >
          <IconeWhatsApp className="zap__icone" />
          <motion.span
            className="zap__texto"
            variants={{
              oculto: { width: 0, opacity: 0, marginLeft: 0 },
              visivel: { width: 0, opacity: 0, marginLeft: 0 },
              aberto: { width: "auto", opacity: 1, marginLeft: 10 },
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            Fale com a gente
          </motion.span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
