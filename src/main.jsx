import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { CacheProvider } from "@emotion/react";

import App from "./App";
import { ThemedApp } from "./theme/ThemedApp";
import rtlCache from "./theme/rtl";

/*
 * Bootstrap only — theming lives in theme/ThemedApp.jsx (dark mode
 * follows prefers-color-scheme, no manual toggle).
 */
ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <CacheProvider value={rtlCache}>
      <ThemedApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemedApp>
    </CacheProvider>
  </React.StrictMode>
);
