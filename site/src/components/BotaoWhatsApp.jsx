import { motion, AnimatePresence } from "motion/react";
import { linkWhatsApp } from "../config";
import { IconeWhatsApp } from "./ui/Icones";

/** Único canal de contato direto do site: botão flutuante do WhatsApp */
export default function BotaoWhatsApp({ pronto }) {
  return (
    <AnimatePresence>
      {pronto && (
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
            visivel: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 18, delay: 1.2 } },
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
