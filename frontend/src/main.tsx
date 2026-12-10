import { createRoot } from "react-dom/client";
import { App } from "./app";
import { AppearanceProvider } from "./appearance";
import "./style.css";
import "./appearance.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <AppearanceProvider>
    <App />
  </AppearanceProvider>,
);
