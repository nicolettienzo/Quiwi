import { useRef } from "react";
import { motion, useSpring } from "motion/react";
import { Rotulo, Surgir, TextoRevelado } from "./ui/Revelar";
import { CONFIG } from "../config";
import { IconeCaminhao, IconeEscudo, IconeRastreio, IconeSeta, IconeShopee, IconeTikTok, IconeCheck } from "./ui/Icones";

const LOJAS = [
  {
    id: "tiktok",
    nome: "TikTok Shop",
    texto: "Veja as peças em vídeo, de todos os ângulos, e compre sem sair do app.",
    itens: ["Peças em vídeo", "Lives e lançamentos", "Compra dentro do app"],
    Icone: IconeTikTok,
    href: CONFIG.links.tiktok,
  },
  {
    id: "shopee",
    nome: "Shopee",
    texto: "Use seus cupons, acompanhe a entrega e compre com a proteção da plataforma.",
    itens: ["Cupons e ofertas", "Rastreio do pedido", "Avaliações de clientes"],
    Icone: IconeShopee,
    href: CONFIG.links.shopee,
  },
];

function CartaoLoja({ loja, atraso }) {
  const ref = useRef(null);
  const mola = { stiffness: 160, damping: 18, mass: 0.6 };
  const rx = useSpring(0, mola);
  const ry = useSpring(0, mola);
  const { Icone } = loja;

  const mover = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 9);
    rx.set(-(py - 0.5) * 7);
    ref.current.style.setProperty("--px", `${px * 100}%`);
    ref.current.style.setProperty("--py", `${py * 100}%`);
  };
  const sair = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <Surgir atraso={atraso} y={60} className="loja-wrap">
      <motion.a
        ref={ref}
        href={loja.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`loja loja--${loja.id}`}
        style={{ rotateX: rx, rotateY: ry }}
        onPointerMove={mover}
        onPointerLeave={sair}
        whileTap={{ scale: 0.985 }}
      >
        <span className="loja__borda" aria-hidden="true" />
        <span className="loja__luz" aria-hidden="true" />
        <Icone className="loja__marca-dagua" aria-hidden="true" />

        <div className="loja__topo">
          <span className="loja__icone">
            <Icone />
          </span>
          <span className="loja__tag">Loja Quiwi</span>
        </div>

        <div className="loja__meio">
          <h3 className="loja__nome">{loja.nome}</h3>
          <p className="loja__texto">{loja.texto}</p>
        </div>

        <ul className="loja__itens">
          {loja.itens.map((i) => (
            <li key={i}>
              <IconeCheck />
              {i}
            </li>
          ))}
        </ul>

        <span className="loja__cta">
          Abrir loja
          <span className="loja__cta-seta">
            <IconeSeta />
          </span>
        </span>
      </motion.a>
    </Surgir>
  );
}

export default function Lojas() {
  return (
    <section id="lojas" className="lojas" data-tema="claro">
      <div className="wrap">
        <div className="secao-cab">
          <div>
            <Rotulo num="04">Onde comprar</Rotulo>
            <TextoRevelado texto={"Escolha onde\n*comprar.*"} className="titulo-secao" />
          </div>
          <Surgir como="p" className="secao-cab__texto" atraso={0.15}>
            Nossas peças estão nas plataformas que você já usa, com pagamento seguro e entrega para todo o Brasil.
          </Surgir>
        </div>

        <div className="lojas__grade">
          {LOJAS.map((l, i) => (
            <CartaoLoja key={l.id} loja={l} atraso={i * 0.12} />
          ))}
        </div>

        <ul className="lojas__selos">
          {[
            [IconeEscudo, "Pagamento seguro"],
            [IconeRastreio, "Rastreio do pedido"],
            [IconeCaminhao, "Envio para todo o Brasil"],
          ].map(([I, t], i) => (
            <Surgir como="li" key={t} atraso={0.1 + i * 0.08} y={16}>
              <I />
              {t}
            </Surgir>
          ))}
        </ul>
      </div>
    </section>
  );
}
