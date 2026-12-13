import "./game/atlas";
import { createRoot } from "react-dom/client";
import "./style.css";
import { name, intro } from "./data/citadelData";
import { PixelPanel, PixelButton } from "./components/Pixel";
createRoot(document.getElementById("root")!).render(
  <section>
    <PixelPanel>
      <h1>Starlight Citadel</h1>
      <p>
        {name} · {intro}
      </p>
      <PixelButton
        onClick={() => (document.documentElement.dataset.theme = "light")}
      >
        Shrine
      </PixelButton>
    </PixelPanel>
  </section>,
);
