// Google Analytics. It loads after everything else, visitors can turn it off from the footer,
// and the page works the same if it's off or blocked.
const ID = "G-GY71576CMV",
  LIVE = "getprepslate.vercel.app", // visits to test copies aren't counted
  KEY = "prepslate-analytics";
const toggle = document.getElementById("analytics");

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const save = (answer) => {
  try {
    localStorage.setItem(KEY, answer);
  } catch {
    // Storage is off, so the choice lasts for this visit only.
  }
};

let started = false,
  allowed = false;
function gtag() {
  window.dataLayer.push(arguments);
}
const send = (name) => allowed && started && gtag("event", name);

// Each scene has its own event name, so they show in Google's reports without extra setup.
const SCENES = [
  "story_0_start",
  "story_1_the_idea",
  "story_2_the_guesses",
  "story_3_the_fall",
  "story_4_the_board",
  "story_5_how_sure",
  "story_6_compare",
  "story_7_build",
  "story_8_finished",
];
const watchStory = () => {
  const places = [...document.querySelectorAll("#film .ch"), document.getElementById("inside")];
  // A scene counts once, when it crosses the middle of the screen.
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || !allowed) continue;
        seen.unobserve(e.target);
        send(SCENES[places.indexOf(e.target)]);
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  places.forEach((p) => seen.observe(p));
};

const AD_OFF = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
// The EU, Iceland, Liechtenstein, Norway, the UK and Switzerland. Cookies need permission first there.
const ASK_FIRST =
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");

const start = (saidYes) => {
  allowed = true;
  window[`ga-disable-${ID}`] = false;
  if (location.hostname !== LIVE) return;
  if (started) return gtag("consent", "update", { analytics_storage: "granted" });
  started = true;
  window.dataLayer = window.dataLayer || [];
  gtag("consent", "default", { ...AD_OFF, analytics_storage: "granted" });
  if (!saidYes) gtag("consent", "default", { ...AD_OFF, analytics_storage: "denied", region: ASK_FIRST });
  gtag("js", new Date());
  gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  watchStory();
  const load = () => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(s);
  };
  document.readyState === "complete" ? load() : addEventListener("load", load, { once: true });
};

const stop = () => {
  allowed = false;
  window[`ga-disable-${ID}`] = true;
  for (const c of document.cookie.split("; ")) {
    const name = c.split("=")[0];
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", `; domain=${location.hostname}`])
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
};

const label = () => (toggle.textContent = allowed ? "Turn off analytics" : "Turn on analytics");
toggle.addEventListener("click", () => {
  save(allowed ? "no" : "yes");
  allowed ? stop() : start(true);
  label();
});

document.addEventListener("click", (e) => {
  const name = e.target.closest?.("[data-count]")?.dataset.count;
  if (name) send(name);
});

const before = saved();
if (before !== "no") start(before === "yes");
label();
