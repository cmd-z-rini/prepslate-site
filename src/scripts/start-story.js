import { film } from "./story.js";
// If 3D isn't available the poster and the text still tell the story.
const go = () => {
  try {
    const s = document.getElementById("stage");
    window.__film(
      (window.__a = film(
        s,
        document.getElementById("film"),
        matchMedia("(prefers-reduced-motion:reduce)").matches,
        window.__tip,
        window.__vote,
        window.__step,
      )),
    );
    s.classList.add("on");
    window.__fade();
  } catch (e) {
    document.querySelectorAll(".live").forEach((x) => x.remove());
    console.info("3D off, showing the still");
  }
};
document.fonts.load('500 20px "Instrument Sans"').then(go, go);
