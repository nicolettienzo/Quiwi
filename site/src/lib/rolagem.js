import Lenis from "lenis";

// Rolagem suave (estilo Apple) com Lenis + âncoras com deslocamento do cabeçalho
let lenis = null;

export function iniciarRolagem() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.stop();

  const aoClicar = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    e.preventDefault();
    rolarPara(id);
  };
  document.addEventListener("click", aoClicar);

  return () => {
    document.removeEventListener("click", aoClicar);
    lenis?.destroy();
    lenis = null;
  };
}

export function rolarPara(id) {
  const alvo = id === "#" || id === "#topo" ? 0 : document.querySelector(id);
  if (alvo === null) return;
  if (lenis) lenis.scrollTo(alvo, { offset: alvo === 0 ? 0 : -24, duration: 1.5, force: true });
  else if (alvo === 0) window.scrollTo({ top: 0, behavior: "smooth" });
  else alvo.scrollIntoView({ behavior: "smooth" });
  if (id && id !== "#") history.replaceState(null, "", id);
}

export function rolarParaY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2, force: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function travarRolagem(travar) {
  if (lenis) travar ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle("travado", travar);
}
