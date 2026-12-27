import "@fontsource-variable/overpass";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";
import { registerWebApp } from "./ui/webapp";

createRoot(document.getElementById("root")!).render(<App />);
registerWebApp();
