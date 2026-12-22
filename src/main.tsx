import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/bodoni-moda/500-italic.css";
import { createRoot } from "react-dom/client";
import App from "./App";
import Intro from "./Intro";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Intro />
  </>,
);
