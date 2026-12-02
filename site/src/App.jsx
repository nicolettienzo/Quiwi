import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig } from "motion/react";
import Loader from "./components/Loader";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Faixas from "./components/Faixas";
import Manifesto from "./components/Manifesto";
import Lojas from "./components/Lojas";
import Processo from "./components/Processo";
import Pedido from "./components/Pedido";
import Depoimentos from "./components/Depoimentos";
import Duvidas from "./components/Duvidas";
import ChamadaFinal from "./components/ChamadaFinal";
import Rodape from "./components/Rodape";
import BotaoWhatsApp from "./components/BotaoWhatsApp";
import { iniciarRolagem, rolarPara, travarRolagem } from "./lib/rolagem";
import { marcarPronto } from "./lib/carregamento";

export default function App() {
  const [pronto, setPronto] = useState(false);
  const aoTerminar = useCallback(() => setPronto(true), []);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const parar = iniciarRolagem();
    if (document.fonts?.ready) document.fonts.ready.then(() => marcarPronto("fontes"));
    else marcarPronto("fontes");
    return parar;
  }, []);

  useEffect(() => {
    travarRolagem(!pronto);
    if (pronto) {
      // avisa o gerenciador de cookies que a abertura terminou
      window.__quiwiPronto = true;
      window.dispatchEvent(new Event("quiwi:pronto"));
    }
    if (pronto && window.location.hash.length > 1) {
      const t = setTimeout(() => rolarPara(window.location.hash), 800);
      return () => clearTimeout(t);
    }
  }, [pronto]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <AnimatePresence>{!pronto && <Loader key="carregador" onFim={aoTerminar} />}</AnimatePresence>
        <Header pronto={pronto} />
        <main id="conteudo">
          <Hero pronto={pronto} />
          <Faixas />
          <Manifesto />
          <Lojas />
          <Processo />
          <Pedido />
          <Depoimentos />
          <Duvidas />
          <ChamadaFinal />
        </main>
        <Rodape />
        <BotaoWhatsApp pronto={pronto} />
      </LayoutGroup>
    </MotionConfig>
  );
}
