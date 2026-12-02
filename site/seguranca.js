// ============================================================
// Cabeçalhos de segurança da Quiwi Studio
// Usados pelo servidor de teste (vite preview) e espelhados em
// vercel.json e public/_headers para a hospedagem real.
// ============================================================

export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const CABECALHOS = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

// Só em produção (HTTPS): força conexão criptografada por 2 anos
export const CABECALHOS_HTTPS = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
};
