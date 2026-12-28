// Everything on the page you can press, drag or type into, apart from the 3D story.
const $ = (i) => document.getElementById(i),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
/* rate your own */
const SAY = [
  "Goes in the brief as “ask first”. Nobody builds on it yet.",
  "Still a guess. Who could tell you in one conversation?",
  "Goes in as “flexible”. It’s worth one small test.",
  "Goes in as solid. What would change your mind?",
  "Solid. Build on it.",
];
let lv = 2;
const rate = (n) => {
  lv = n;
  $("big").dataset.l = n;
  $("say").textContent = SAY[n - 1];
  [...$("lv").children].forEach((b, i) => b.setAttribute("aria-pressed", i === n - 1));
};
$("lv").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) rate(+b.dataset.l);
});
rate(2);
$("claim").addEventListener("focus", (e) => {
  if (e.target.value === "People will pay for this.") e.target.select();
});
/* product tour: plays by itself until you take over */
const tabs = [...$("tabs").children];
let now = 0,
  timer = 0,
  mine = calm;
const show = (n) => {
  now = n;
  tabs.forEach((t, i) => {
    t.setAttribute("aria-selected", i === n);
    t.tabIndex = i === n ? 0 : -1;
    $("v" + i).classList.toggle("on", i === n);
  });
  const f = $("v" + n).querySelector(".fr");
  f.scrollLeft = [0, 222, 999, 999][n];
};
show(0);
const stop = () => {
    clearInterval(timer);
    timer = 0;
    $("tabs").classList.remove("auto");
  },
  start = () => {
    if (!mine && !timer) {
      $("tabs").classList.add("auto");
      timer = setInterval(() => show((now + 1) % 4), 9000);
    }
  };
new IntersectionObserver((e) => (e[0].isIntersecting ? start() : stop()), { threshold: 0.35 }).observe(
  $("view"),
);
const vw = document.querySelector(".view");
vw.addEventListener("pointerenter", () => stop());
vw.addEventListener("pointerleave", () => start());
tabs.forEach((t, i) => {
  t.addEventListener("click", () => {
    mine = true;
    stop();
    show(i);
  });
  t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) {
      mine = true;
      stop();
      const n = (i + d + 4) % 4;
      show(n);
      tabs[n].focus();
    }
  });
});
/* hidden ratings */
$("flip").addEventListener("click", (e) => {
  const on = $("hand").classList.toggle("on");
  e.target.textContent = on ? "Hide them again" : "Show the ratings";
});
/* drag the notes, the line follows */
const box = $("play"),
  N = ["n0", "n1", "n2"].map($);
const wire = () => {
  const [a, b] = N,
    x1 = a.offsetLeft + a.offsetWidth / 2,
    y1 = a.offsetTop + a.offsetHeight,
    x2 = b.offsetLeft + b.offsetWidth / 2,
    y2 = b.offsetTop,
    ac = a.offsetTop + a.offsetHeight / 2,
    bc = b.offsetTop + b.offsetHeight / 2;
  let d, h;
  const s = (p, q) => Math.sign(q - p) || 1;
  if (b.offsetLeft > a.offsetLeft + a.offsetWidth + 24 || a.offsetLeft > b.offsetLeft + b.offsetWidth + 24) {
    const r = x2 > x1,
      p = r ? a.offsetLeft + a.offsetWidth : a.offsetLeft,
      q = r ? b.offsetLeft - 3 : b.offsetLeft + b.offsetWidth + 3,
      m = (p + q) / 2,
      k = Math.min(10, Math.abs(bc - ac) / 2, Math.abs(q - p) / 2),
      dx = r ? 1 : -1,
      dy = s(ac, bc);
    d = `M${p} ${ac}H${m - k * dx}Q${m} ${ac} ${m} ${ac + k * dy}V${bc - k * dy}Q${m} ${bc} ${m + k * dx} ${bc}H${q}`;
    h = `M${q - 7 * dx} ${bc - 6}L${q} ${bc}L${q - 7 * dx} ${bc + 6}`;
  } else {
    const dn = y2 > y1,
      p = dn ? y1 : a.offsetTop,
      q = dn ? y2 - 3 : b.offsetTop + b.offsetHeight + 3,
      m = (p + q) / 2,
      k = Math.min(10, Math.abs(x2 - x1) / 2, Math.abs(q - p) / 2),
      dy = dn ? 1 : -1,
      dx = s(x1, x2);
    d = `M${x1} ${p}V${m - k * dy}Q${x1} ${m} ${x1 + k * dx} ${m}H${x2 - k * dx}Q${x2} ${m} ${x2} ${m + k * dy}V${q}`;
    h = `M${x2 - 6} ${q - 7 * dy}L${x2} ${q}L${x2 + 6} ${q - 7 * dy}`;
  }
  $("w1").setAttribute("d", d);
  $("w2").setAttribute("d", h);
};
// the page is scaled up on big screens, so pointer positions are scaled back down
const scale = () => box.getBoundingClientRect().width / box.offsetWidth;
let top = 3;
N.forEach((n) => {
  let o = null;
  n.addEventListener("pointerdown", (e) => {
    const z = scale();
    o = [e.clientX / z - n.offsetLeft, e.clientY / z - n.offsetTop, z];
    n.setPointerCapture(e.pointerId);
    n.style.zIndex = ++top;
  });
  n.addEventListener("pointermove", (e) => {
    if (!o) return;
    n.style.left = Math.max(6, Math.min(box.clientWidth - n.offsetWidth - 6, e.clientX / o[2] - o[0])) + "px";
    n.style.top =
      Math.max(6, Math.min(box.clientHeight - n.offsetHeight - 6, e.clientY / o[2] - o[1])) + "px";
    wire();
  });
  for (const u of ["pointerup", "pointercancel"]) n.addEventListener(u, () => (o = null));
});
new ResizeObserver(wire).observe(box);
document.fonts?.ready.then(wire);
/* shapes loop needs a second copy */
if (!calm) {
  const b = $("belt"),
    n = b.children.length;
  b.innerHTML += b.innerHTML;
  [...b.children].slice(n).forEach((x) => x.setAttribute("aria-hidden", "true"));
}
/* copy the example */
const MD = `# Shift list for baristas

8 of 17 notes are solid enough to build on.

## Build these
- Show pay, distance and start time on every row.
- Sort by pay, distance or start time.
- Has to work on a cheap phone with patchy signal.

## Keep these flexible
- Open on the last sort she used.
- Under thirty seconds to choose.

## Ask me first
- Distance costs her more than low pay does. (You: certain, Jon: sure, Priya: hunch)
- Save a shift for later.`;
$("copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(MD);
    b.textContent = "Copied";
  } catch {
    b.textContent = "Couldn’t copy";
  }
  setTimeout(() => (b.textContent = "Copy for your AI"), 2200);
});
/* film */
const RAIL = [
    ["The idea", 1.4],
    ["The guesses", 2.5],
    ["The fall", 4.1],
    ["The board", 5.6],
    ["How sure", 7],
    ["Compare", 8.5],
    ["Build", 10.8],
  ],
  rail = $("rail");
rail.innerHTML = RAIL.map(
  (r) => `<button type="button" aria-label="${r[0]}"><i></i><span>${r[0]}</span></button>`,
).join("");
[...rail.children].forEach((b, i) =>
  b.addEventListener("click", () =>
    scrollTo({ top: ($("film").offsetHeight / 12.7) * RAIL[i][1], behavior: calm ? "auto" : "smooth" }),
  ),
);
let step = -2;
window.__step = (t) => {
  const T = t + 1.1,
    n = T < 1 ? -1 : T < 2.1 ? 0 : T < 3.2 ? 1 : T < 4.7 ? 2 : T < 6.2 ? 3 : T < 7.9 ? 4 : T < 9.5 ? 5 : 6;
  if (n === step) return;
  step = n;
  rail.classList.toggle("on", n >= 0);
  [...rail.children].forEach((b, i) => {
    b.classList.toggle("was", i < n);
    i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current");
  });
};
let api,
  done = false;
$("settle").addEventListener("click", () => api?.settle(!done));
const WHO = ["Priya", "Jon", "You"],
  WORD = ["", "a guess", "a hunch", "leaning", "sure", "certain"];
window.__vote = (v) => {
  const lo = Math.min(...v),
    hi = Math.max(...v),
    far = hi - lo > 1,
    low = v.map((n, i) => (n === lo ? i : -1)).filter((i) => i >= 0),
    n = low.map((i) => WHO[i]),
    you = low.length === 1 && low[0] === 2;
  done = !far;
  $("st").textContent = far
    ? `${n.join(" and ")} ${low.length > 1 || you ? "have" : "has"} doubts, so ${low.length > 1 ? "they speak" : you ? "you speak" : "she speaks"} first.`.replace(
        "Jon has doubts, so she",
        "Jon has doubts, so he",
      )
    : lo < 3
      ? "You agree, but it’s still a guess. Ask someone before you build on it."
      : "Close enough. Safe to build on.";
  $("settle").textContent = far ? "Talk it through" : "Start again";
};
$("see").addEventListener("click", (e) => {
  if (!api) return;
  e.preventDefault();
  scrollTo({ top: ($("film").offsetHeight / 12.7) * 1.4, behavior: calm ? "auto" : "smooth" });
});
let tt;
window.__tip = (x, y, a) => {
  const t = $("tag");
  t.textContent = a;
  t.style.left = Math.max(60, Math.min(innerWidth - 60, x)) + "px";
  t.style.top = y + "px";
  t.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("on"), 1300);
};
const ch = [...document.querySelectorAll(".ch>div")],
  fade = () => {
    const H = innerHeight;
    ch.forEach((d, i) => {
      const y = d.getBoundingClientRect().top,
        o = i === ch.length - 1 && y < 0 ? 1 : Math.max(0, 1 - Math.abs(y) / (H * 0.16));
      d.style.opacity = o;
      d.classList.toggle("off", o < 0.04);
    });
  };
window.__fade = () => {
  $("film").classList.add("on");
  fade();
  addEventListener("scroll", fade, { passive: true });
  addEventListener("resize", fade);
};
window.__film = (a) => (api = a);
