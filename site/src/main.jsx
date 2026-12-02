import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "lenis/dist/lenis.css";
import "./styles/base.css";
import "./styles/loader.css";
import "./styles/header.css";
import "./styles/hero.css";
import "./styles/secoes.css";
import "./styles/pedido.css";
import "./styles/fim.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
