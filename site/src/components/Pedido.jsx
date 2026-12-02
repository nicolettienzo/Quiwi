import { useRef, useState } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { Rotulo, Surgir, TextoRevelado } from "./ui/Revelar";
import { BotaoMagnetico } from "./ui/BotaoMagnetico";
import { GradienteVivo } from "./ui/GradienteVivo";
import { CONFIG, linkWhatsApp } from "../config";
import { IconeCheck, IconeConversa, IconeOlho, IconeRaio, IconeWhatsApp } from "./ui/Icones";

const TIPOS = ["Presente", "Decoração", "Colecionável", "Para empresas", "Outro"];
const PRAZOS = ["Sem pressa", "Até 1 mês", "Até 2 semanas", "Urgente"];
const LIMITE = 600;

function Opcoes({ rotulo, opcoes, valor, onChange, grupo, className }) {
  return (
    <fieldset className={`opcoes ${className}`}>
      <legend>{rotulo}</legend>
      <div className="opcoes__lista" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((o) => (
          <button
            type="button"
            key={o}
            role="radio"
            aria-checked={valor === o}
            className={`opcao${valor === o ? " opcao--ativa" : ""}`}
            onClick={() => onChange(o)}
          >
            {valor === o && (
              <motion.span layoutId={grupo} className="opcao__gota" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
            )}
            <span className="opcao__txt">{o}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Formulario() {
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState(TIPOS[0]);
  const [prazo, setPrazo] = useState(PRAZOS[0]);
  const [ideia, setIdeia] = useState("");
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState(false);
  const campoNome = useRef(null);
  const campoIdeia = useRef(null);
  const temporizador = useRef(0);

  const tremer = (el) => el && animate(el, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.45 });

  const enviar = (e) => {
    e.preventDefault();
    const er = { nome: !nome.trim(), ideia: !ideia.trim() };
    setErros(er);
    if (er.nome) tremer(campoNome.current);
    if (er.ideia) tremer(campoIdeia.current);
    if (er.nome || er.ideia) {
      (er.nome ? campoNome : campoIdeia).current?.querySelector("input,textarea")?.focus({ preventScroll: true });
      return;
    }
    const msg =
      `Olá, Quiwi! Quero um projeto personalizado.\n\n` +
      `*Nome:* ${nome.trim()}\n*Tipo:* ${tipo}\n*Prazo:* ${prazo}\n*Ideia:* ${ideia.trim()}`;
    setEnviado(true);
    window.open(linkWhatsApp(msg), "_blank", "noopener,noreferrer");
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEnviado(false), 4200);
  };

  return (
    <Surgir className="form-wrap" atraso={0.15} y={50}>
      <form className="form" onSubmit={enviar} noValidate>
        <div className="form__cab">
          <span className="form__ponto" />
          <span>Novo projeto</span>
          <span className="form__cab-id">QW-{String(new Date().getFullYear()).slice(2)}</span>
        </div>

        <div ref={campoNome} className={`campo${erros.nome ? " campo--erro" : ""}`}>
          <input
            id="f-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder=" "
            autoComplete="name"
            aria-invalid={!!erros.nome}
            aria-describedby={erros.nome ? "f-nome-erro" : undefined}
          />
          <label htmlFor="f-nome">Como podemos te chamar?</label>
          {erros.nome && (
            <span className="campo__erro" id="f-nome-erro">
              Diga seu nome para a gente te responder.
            </span>
          )}
        </div>

        <Opcoes rotulo="O que você quer criar?" opcoes={TIPOS} valor={tipo} onChange={setTipo} grupo="gota-tipo" className="opcoes--chips" />
        <Opcoes rotulo="Para quando?" opcoes={PRAZOS} valor={prazo} onChange={setPrazo} grupo="gota-prazo" className="opcoes--segmentos" />

        <div ref={campoIdeia} className={`campo campo--area${erros.ideia ? " campo--erro" : ""}`}>
          <textarea
            id="f-ideia"
            rows={4}
            value={ideia}
            maxLength={LIMITE}
            onChange={(e) => setIdeia(e.target.value)}
            placeholder=" "
            aria-invalid={!!erros.ideia}
            aria-describedby="f-ideia-dica"
          />
          <label htmlFor="f-ideia">Conte sua ideia</label>
          <span className="campo__dica" id="f-ideia-dica">
            {erros.ideia ? <span className="campo__erro">Conte um pouco do que você imagina.</span> : "Tamanho, cores, para quem é…"}
            <span>
              {ideia.length}/{LIMITE}
            </span>
          </span>
        </div>

        <BotaoMagnetico type="submit" className="form__enviar" icone={enviado ? <IconeCheck /> : <IconeWhatsApp />} forca={0.12}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={enviado ? "ok" : "enviar"}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{ display: "inline-block" }}
            >
              {enviado ? "Abrindo o WhatsApp…" : "Enviar pelo WhatsApp"}
            </motion.span>
          </AnimatePresence>
        </BotaoMagnetico>
        <p className="form__nota">Você poderá anexar fotos e referências direto na conversa.</p>
      </form>
    </Surgir>
  );
}

export default function Pedido() {
  return (
    <section id="pedido" className="pedido" data-tema="escuro">
      <div className="pedido__gradiente" aria-hidden="true">
        <GradienteVivo cores={["#0A1505", "#1BC404", "#234512", "#DCEB5F"]} velocidade={0.8} />
      </div>
      <div className="wrap pedido__grade">
        <div className="pedido__intro">
          <Rotulo num="04">Solicitar orçamento</Rotulo>
          <TextoRevelado texto={"Tem uma ideia?\nA gente *modela.*"} className="titulo-secao" />
          <Surgir como="p" className="pedido__texto" atraso={0.1}>
            Preencha em menos de um minuto. A mensagem chega organizada no nosso WhatsApp e a conversa continua por lá.
          </Surgir>
          <ul className="pedido__garantias">
            {[
              [IconeRaio, "Resposta rápida", "Atendimento direto pelo WhatsApp."],
              [IconeOlho, "Prévias antes de produzir", "Você aprova o modelo 3D antes."],
              [IconeConversa, "Conversa com quem modela", "Sem intermediários."],
            ].map(([I, t, d], i) => (
              <Surgir como="li" key={t} atraso={0.15 + i * 0.08} y={20}>
                <span className="pedido__garantia-icone">
                  <I />
                </span>
                <span>
                  <strong>{t}</strong>
                  {d}
                </span>
              </Surgir>
            ))}
          </ul>
          <Surgir className="pedido__contatos" atraso={0.3} y={16}>
            <span>Prefere falar direto?</span>
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              <IconeWhatsApp /> {CONFIG.whatsappExibicao}
            </a>
            <a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a>
          </Surgir>
        </div>
        <Formulario />
      </div>
    </section>
  );
}
