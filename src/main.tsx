import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import "./styles/modoDark.css";
import "./stores/temaStore";

import App from "./App.tsx";
import { useEmpresaStore } from "./stores/empresaStore.ts";
import { aplicarTema } from "./utils/aplicarTema";

// APLICAR CONFIGURAÇÕES SALVAS
aplicarTema(useEmpresaStore.getState().configuracoes);

// ATUALIZAR TEMA AUTOMATICAMENTE
useEmpresaStore.subscribe((state, anterior) => {
  if (state.configuracoes !== anterior.configuracoes) {
    aplicarTema(state.configuracoes);
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
