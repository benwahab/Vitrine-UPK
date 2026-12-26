import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AdminApp from "./admin-app";
import "~/styles/app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main id="contenu" className="min-h-dvh">
      <AdminApp />
    </main>
  </StrictMode>,
);
