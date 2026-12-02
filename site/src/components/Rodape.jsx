import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Logo, MARCA } from "../brand/Logo";
import { CONFIG, NAVEGACAO, linkWhatsApp } from "../config";
import { EASE } from "./ui/Revelar";
import { IconeEmail, IconeInstagram, IconeShopee, IconeTikTok, IconeWhatsApp } from "./ui/Icones";

/** Link com o ícone (na cor) de cada rede */
const Canal = ({ href, rede, Icone, children, externo = true }) => (
  <a href={href} className="canal" {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
    <span className={`canal__icone canal__icone--${rede}`} aria-hidden="true">
      <Icone />
    </span>
    <span className="canal__texto">{children}</span>
    {externo && (
      <span className="canal__seta" aria-hidden="true">
        ↗
      </span>
    )}
  </a>
);

export default function Rodape() {
  const gigante = useRef(null);
  const dentro = useInView(gigante, { once: true, amount: 0.25 });
  const ano = new Date().getFullYear();

  return (
    <footer className="rodape" data-tema="escuro">
      <div className="wrap rodape__grade">
        <div className="rodape__marca">
          <Logo className="rodape__logo" />
          <p>
            Ideias que ganham forma.
            <br />
            Modelagens e peças 3D feitas no Brasil.
          </p>
        </div>
        <nav className="rodape__col" aria-label="Navegação do rodapé">
          <h4>Navegar</h4>
          <ul>
            {NAVEGACAO.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`}>{l.rotulo}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="rodape__col">
          <h4>Comprar</h4>
          <ul>
            <li>
              <Canal href={CONFIG.links.tiktok} rede="tiktok" Icone={IconeTikTok}>TikTok Shop</Canal>
            </li>
            <li>
              <Canal href={CONFIG.links.shopee} rede="shopee" Icone={IconeShopee}>Shopee</Canal>
            </li>
          </ul>
        </div>
        <div className="rodape__col">
          <h4>Contato</h4>
          <ul>
            <li>
              <Canal href={linkWhatsApp()} rede="whatsapp" Icone={IconeWhatsApp}>{CONFIG.whatsappExibicao}</Canal>
            </li>
            <li>
              <Canal href={`mailto:${CONFIG.email}`} rede="email" Icone={IconeEmail} externo={false}>
                {CONFIG.email}
              </Canal>
            </li>
            <li>
              <Canal href={CONFIG.links.instagram} rede="instagram" Icone={IconeInstagram}>Instagram</Canal>
            </li>
          </ul>
        </div>
      </div>

      <nav className="wrap rodape__legal" aria-label="Informações legais">
        <a href="/privacidade.html">Política de privacidade</a>
        <a href="/cookies.html">Política de cookies</a>
        <a href="/termos.html">Termos de uso</a>
        <a href="/entrega.html">Entrega e envio</a>
        <button type="button" data-abrir-cookies>
          Preferências de cookies
        </button>
      </nav>

      <div className="rodape__gigante" ref={gigante} aria-hidden="true">
        <svg viewBox="122 4 230 86" preserveAspectRatio="xMidYMax meet">
          <defs>
            <linearGradient id="g-rodape" x1="0" y1="6" x2="0" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#1BC404" />
              <stop offset="0.7" stopColor="#1BC404" stopOpacity="0.25" />
              <stop offset="1" stopColor="#1BC404" stopOpacity="0" />
            </linearGradient>
          </defs>
          {MARCA.letras.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fillRule="evenodd"
              fill="url(#g-rodape)"
              initial={{ y: 92 }}
              animate={dentro ? { y: 0 } : {}}
              transition={{ duration: 1.4, ease: EASE, delay: i * 0.08 }}
            />
          ))}
        </svg>
      </div>

      <div className="wrap rodape__base">
        <span>© {ano} Quiwi Studio. Todos os direitos reservados.</span>
        <div className="rodape__base-links">
          <span>Conexão protegida com HTTPS</span>
          <a href="#topo">Voltar ao topo ↑</a>
        </div>
      </div>
    </footer>
  );
}
