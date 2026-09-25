import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { IOSInstallBanner } from "./components/IOSInstallBanner";
import { registerServiceWorkers } from "./lib/registerSW";

registerServiceWorkers();

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <IOSInstallBanner />
  </>
);
