// ============================================================
// Gera a marca vetorial da Quiwi a partir do PNG original (../2.png)
//  - src/brand/marca.js  → caminhos SVG separados (corpo, sementes, cauda, letras)
//  - public/             → favicons, ícones do app e imagem de compartilhamento
// Uso: npm run marca
// ============================================================
import potrace from "potrace";
import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";

const ORIGEM = "../2.png";
const ESCALA = 4;          // amplia antes de vetorizar (curvas mais suaves)
const FATOR = 0.1;         // escala final das coordenadas
const VERDE = "#1BC404";
const CREME = "#F6F4EA";
const SEMENTE = "#0A1505";

// ---------- 1. Vetoriza ----------
async function vetorizar(arquivo) {
  const meta = await sharp(arquivo).metadata();
  const buf = await sharp(arquivo)
    .flatten({ background: "#ffffff" })
    .resize(meta.width * ESCALA, meta.height * ESCALA, { kernel: "cubic" })
    .blur(ESCALA * 0.9)
    .png()
    .toBuffer();
  return new Promise((ok, erro) => {
    const p = new potrace.Potrace({ threshold: 200, turdSize: 80, optTolerance: 0.6, alphaMax: 1.2 });
    p.loadImage(buf, (e) => (e ? erro(e) : ok(p.getPathTag().match(/ d="([^"]+)"/)[1])));
  });
}

const caixa = (d) => {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

const d = await vetorizar(ORIGEM);
const partes = d.split(/(?=M)/).map((s) => s.trim()).filter(Boolean).map((s) => ({ d: s, ...caixa(s) }));

// ---------- 2. Classifica as peças ----------
const area = (p) => (p.x1 - p.x0) * (p.y1 - p.y0);
const corpo = partes.reduce((a, b) => (area(b) > area(a) ? b : a));
const noSimbolo = partes.filter((p) => p.x0 < corpo.x1 && p !== corpo);
const cauda = noSimbolo.find((p) => p.x1 > corpo.x1);
const cx = (corpo.x0 + corpo.x1) / 2, cy = (corpo.y0 + corpo.y1) / 2;
// sementes em ordem horária (de baixo-esquerda até o topo)
const sementes = noSimbolo
  .filter((p) => p !== cauda)
  .sort((a, b) => {
    // ângulo em tela (y para baixo), normalizado para 0..2π → crescente = sentido horário
    const ang = (p) => {
      const v = Math.atan2((p.y0 + p.y1) / 2 - cy, (p.x0 + p.x1) / 2 - cx);
      return v < 0 ? v + Math.PI * 2 : v;
    };
    return ang(a) - ang(b);
  });

const texto = partes.filter((p) => p.x0 > corpo.x1);
const linhaStudio = Math.max(...texto.map((p) => p.y0)) - 60;
const agrupar = (lista) => {
  const ord = [...lista].sort((a, b) => a.x0 - b.x0);
  const grupos = [];
  for (const p of ord) {
    const g = grupos.find((g) => p.x0 < g.x1 && p.x1 > g.x0);
    if (g) { g.ds.push(p.d); g.x0 = Math.min(g.x0, p.x0); g.x1 = Math.max(g.x1, p.x1); }
    else grupos.push({ ds: [p.d], x0: p.x0, x1: p.x1 });
  }
  return grupos.sort((a, b) => a.x0 - b.x0).map((g) => g.ds.join(" "));
};
const letras = agrupar(texto.filter((p) => p.y0 < linhaStudio));
const studio = agrupar(texto.filter((p) => p.y0 >= linhaStudio));

// ---------- 3. Normaliza coordenadas ----------
const ox = corpo.x0, oy = Math.min(...partes.map((p) => p.y0));
const norm = (s) => {
  let i = 0;
  return s.replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = (Number(n) - (i++ % 2 === 0 ? ox : oy)) * FATOR;
    return String(Math.round(v * 100) / 100);
  });
};
const r = (v) => Math.round(v * 100) / 100;
const simW = r((cauda.x1 - ox) * FATOR), simH = r((Math.max(corpo.y1, cauda.y1) - oy) * FATOR);
const logoW = r((Math.max(...partes.map((p) => p.x1)) - ox) * FATOR);
const logoH = r((Math.max(...partes.map((p) => p.y1)) - oy) * FATOR);

const marca = {
  simbolo: { w: simW, h: simH },
  logo: { w: logoW, h: logoH },
  centro: { x: r((cx - ox) * FATOR), y: r((cy - oy) * FATOR) },
  corpo: norm(corpo.d),
  sementes: sementes.map((s) => norm(s.d)),
  cauda: norm(cauda.d),
  letras: letras.map(norm),
  studio: studio.map(norm),
};

mkdirSync("src/brand", { recursive: true });
writeFileSync(
  "src/brand/marca.js",
  `// Gerado por scripts/gerar-marca.mjs — não editar à mão.\nexport const MARCA = ${JSON.stringify(marca, null, 2)};\n`
);
console.log(`marca.js: ${sementes.length} sementes, ${letras.length} letras, ${studio.length} letras STUDIO`);

// ---------- 4. SVGs auxiliares ----------
const furos = (cor) => marca.sementes.map((s) => `<path d="${s}" fill="${cor}"/>`).join("");
const simboloSVG = (cor, fundo, pad = 0) => {
  const w = simW + pad * 2, h = simH + pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${w} ${h}">` +
    `<path d="${marca.corpo} ${marca.sementes.join(" ")}" fill="${cor}" fill-rule="evenodd"/>` +
    `<path d="${marca.cauda}" fill="${cor}"/>${fundo ? "" : ""}</svg>`;
};

mkdirSync("public", { recursive: true });
// favicon.svg — verde da marca, com variação para aba escura
writeFileSync(
  "public/favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -9 ${simW + 4} ${simW + 4}">` +
    `<style>path{fill:${VERDE}}@media (prefers-color-scheme:dark){path{fill:#3BDB24}}</style>` +
    `<path d="${marca.corpo} ${marca.sementes.join(" ")}" fill-rule="evenodd"/><path d="${marca.cauda}"/></svg>`
);

// Ícone quadrado (app): fundo verde, símbolo creme
const icone = (tam, margem) => {
  const s = tam * (1 - margem * 2);
  const esc = s / simW;
  const tx = (tam - simW * esc) / 2, ty = (tam - simH * esc) / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}">` +
      `<defs><radialGradient id="g" cx="30%" cy="20%" r="90%"><stop offset="0" stop-color="#2FD81A"/><stop offset="1" stop-color="#14A003"/></radialGradient></defs>` +
      `<rect width="${tam}" height="${tam}" fill="url(#g)"/>` +
      `<g transform="translate(${tx} ${ty}) scale(${esc})">` +
      `<path d="${marca.corpo} ${marca.sementes.join(" ")}" fill="${CREME}" fill-rule="evenodd"/><path d="${marca.cauda}" fill="${CREME}"/></g></svg>`
  );
};
await sharp(icone(180, 0.17)).png().toFile("public/apple-touch-icon.png");
await sharp(icone(192, 0.2)).png().toFile("public/icon-192.png");
await sharp(icone(512, 0.2)).png().toFile("public/icon-512.png");

// favicon.ico (16, 32, 48) — PNGs embutidos no formato ICO
const tamanhosIco = [16, 32, 48];
const pngs = await Promise.all(
  tamanhosIco.map((t) =>
    sharp(Buffer.from(simboloSVG(VERDE, false, 4).replace("<svg ", `<svg width="${t}" height="${t}" preserveAspectRatio="xMidYMid meet" `)))
      .resize(t, t, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
  )
);
const cab = Buffer.alloc(6 + 16 * pngs.length);
cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(pngs.length, 4);
let desloc = cab.length;
pngs.forEach((png, i) => {
  const t = tamanhosIco[i], o = 6 + i * 16;
  cab.writeUInt8(t, o); cab.writeUInt8(t, o + 1); cab.writeUInt8(0, o + 2); cab.writeUInt8(0, o + 3);
  cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
  cab.writeUInt32LE(png.length, o + 8); cab.writeUInt32LE(desloc, o + 12);
  desloc += png.length;
});
writeFileSync("public/favicon.ico", Buffer.concat([cab, ...pngs]));

// Imagem de compartilhamento (1200×630)
const W = 1200, H = 630;
const grade = Array.from({ length: 25 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="${H}"/>`).join("") +
  Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 50}" x2="${W}" y2="${i * 50}"/>`).join("");
const escLogo = 760 / logoW;
const og = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs><radialGradient id="b" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#1D4A0C"/><stop offset=".55" stop-color="#0F2207"/><stop offset="1" stop-color="${SEMENTE}"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#b)"/>` +
    `<g stroke="#57A02B" stroke-opacity=".12" stroke-width="1">${grade}</g>` +
    `<g transform="translate(${(W - logoW * escLogo) / 2} 150) scale(${escLogo})">` +
    `<path d="${marca.corpo} ${marca.sementes.join(" ")}" fill="${VERDE}" fill-rule="evenodd"/><path d="${marca.cauda}" fill="${VERDE}"/>` +
    `<path d="${marca.letras.join(" ")}" fill="${CREME}" fill-rule="evenodd"/><path d="${marca.studio.join(" ")}" fill="${CREME}" fill-rule="evenodd"/></g>` +
    `<text x="${W / 2}" y="520" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#BCE29F" letter-spacing="1">Modelagens 3D · Ideias que ganham forma</text>` +
    `</svg>`
);
await sharp(og).png().toFile("public/og-image.png");
console.log("favicons e og-image gerados");
