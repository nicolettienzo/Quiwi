// Ícones desenhados à mão em SVG (traço consistente de 1.6px)
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };

export const IconeSeta = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconeMais = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={1.8} {...p}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconeCheck = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.2} {...p}><path d="M5 12.5l4.2 4.2L19 7" /></svg>
);
export const IconeEscudo = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const IconeCaminhao = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
);
export const IconeRastreio = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const IconeRaio = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" /></svg>
);
export const IconeOlho = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const IconeConversa = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></svg>
);

export const IconeWhatsApp = (p) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3z" />
  </svg>
);
export const IconeTikTok = (p) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path fill="currentColor" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z" />
  </svg>
);
export const IconeShopee = (p) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path fill="currentColor" d="M12 2a4 4 0 0 0-4 4H4.5l1.3 14.2A2 2 0 0 0 7.8 22h8.4a2 2 0 0 0 2-1.8L19.5 6H16a4 4 0 0 0-4-4zm0 1.6A2.4 2.4 0 0 1 14.4 6H9.6A2.4 2.4 0 0 1 12 3.6zm.2 5.4c1.5 0 2.6.6 3 1l-.8 1.2c-.5-.4-1.3-.8-2.2-.8-.9 0-1.4.4-1.4.9 0 1.5 4.6 1 4.6 4 0 1.6-1.3 2.7-3.4 2.7a5 5 0 0 1-3.4-1.3l.9-1.2c.7.6 1.6 1 2.5 1 1 0 1.6-.5 1.6-1.1 0-1.6-4.6-1-4.6-4 0-1.4 1.2-2.4 3.2-2.4z" />
  </svg>
);
export const IconeInstagram = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" /></svg>
);
export const IconeAlvo = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>
);
export const IconeLampada = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z" /></svg>
);
export const IconeCrescer = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>
);
export const IconeCoracao = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z" /></svg>
);
export const IconeEmail = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={1.8} {...p}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7.5l8 5.5 8-5.5" /></svg>
);
export const IconeEstrela = ({ cheia = true, ...p }) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path
      d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.7z"
      fill={cheia ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);
