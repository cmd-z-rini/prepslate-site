// The scroll film: one tower of ideas, from hero to rebuilt. Time `t` is scroll position in screens.
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  MeshBasicMaterial,
  ShadowMaterial,
  PlaneGeometry,
  Group,
  CanvasTexture,
  SRGBColorSpace,
  Vector3,
  Quaternion,
  Color,
  Raycaster,
  Vector2,
  Shape,
  ExtrudeGeometry,
  BoxGeometry,
  InstancedMesh,
  Object3D,
  RepeatWrapping,
  PCFShadowMap,
  MeshPhysicalMaterial,
  Plane,
  PMREMGenerator,
  NeutralToneMapping,
  SpotLight,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import fall from "./fall.json";

export const C = {
    stone: "#cfc8ba",
    blue: "#6fb2ff",
    coral: "#ff8466",
    yellow: "#ffcb1f",
    violet: "#ab8dff",
    green: "#5fce82",
  },
  INK = "#1a1917",
  PAPER = "#ffffff";
const LV = ["", "Guess", "Hunch", "Leaning", "Sure", "Certain"],
  THICK = [0, 0.07, 0.13, 0.5, 1, 1.75];
// text, colour, rating. Order matches bake.mjs, where 1, 4, 7 and 11 are the ones that give way.
const N = [
  ["Help baristas find extra shifts.", "stone", 5],
  ["Cafes will fill in new details.", "violet", 1],
  ["Maya works across two cafes.", "blue", 4],
  ["Maya cares more about distance than pay.", "coral", 4],
  ["Open on “Best match” every time.", "yellow", 2],
  ["Maya opens every listing to see the pay.", "coral", 4],
  ["Show pay on every row.", "yellow", 5],
  ["Under thirty seconds to choose.", "green", 2],
  ["Maya checks her phone between orders.", "blue", 4],
  ["Has to work on a cheap phone.", "violet", 4],
  ["Sort by pay, distance or start time.", "yellow", 4],
  ["Save a shift for later.", "yellow", 1],
  ["Maya finds a shift worth taking.", "green", 3],
];
const BOARD = [
  [-3.6, -2.8],
  [-1.2, 1.7],
  [-3.6, -1],
  [-1.2, -1.45],
  [1.2, -0.1],
  [-1.2, -2.8],
  [1.2, -2.8],
  [3.6, -1.45],
  [-3.6, 0.35],
  [-1.2, 0.35],
  [1.2, -1.45],
  [1.2, 1.25],
  [3.6, -2.8],
];
const REST = {
    0: [-2.12, 0],
    9: [0, 0],
    2: [2.12, 0],
    8: [-1.06, 1],
    5: [1.06, 1],
    3: [-1.06, 2],
    6: [1.06, 2],
    10: [0, 3],
    12: [0, 4],
  },
  LEFT = { 1: -3.3, 4: -1.1, 7: 1.1, 11: 3.3 };
const HEAD = [
  ["The ask", -3.6, -3.62],
  ["Who it’s for", -3.6, -1.82],
  ["What’s going wrong", -1.2, -3.62],
  ["Limits", -1.2, -0.47],
  ["What we’d build", 1.2, -3.62],
  ["How we’ll know", 3.6, -3.62],
];
// time, how dark (0 light, 1 lights down), look-at, size to fit (w,h), azimuth, elevation, where on screen it sits [x0,y0,x1,y1]
const SIDE = [0.4, 0.09, 1, 0.97],
  TOP = [0.08, 0.31, 0.92, 1],
  LOW = [0.08, 0.39, 0.92, 1],
  FALL = [0.45, 0.09, 1, 0.97],
  LIGHT = "#f6f5f2",
  DARK = "#0f0f0e";
const K = [
  [-1.1, 0, [0, 8.5, 0], 5, 5.5, 26, 3, [0.1, 0.52, 0.9, 1]],
  [-0.8, 0, [0, 8.5, 0], 5, 5.5, 22, 3, [0.1, 0.52, 0.9, 1]],
  [0, 0, [0, 5.6, 0], 6, 12.6, 14, 6, SIDE],
  [0.65, 0, [0, 5.6, 0], 6, 12.6, 2, 6, SIDE],
  [1.2, 1, [0, 5.6, 0], 6, 12.6, -20, 7, SIDE],
  [1.85, 1, [0, 5.6, 0], 6, 12.6, -27, 7, SIDE],
  [2.5, 1, [-0.7, 3.5, 0.6], 11.4, 9.6, 10, 12, FALL],
  [3.2, 1, [-1, 1.9, 0.8], 13.2, 8.4, 18, 20, FALL],
  [4.4, 0, [0, 0, -0.42], 10.2, 7.6, 0, 89, TOP],
  [4.95, 0, [0, 0, -0.42], 10.2, 7.6, 0, 89, TOP],
  [5.7, 0, [0.2, 0.2, 0], 11.4, 6.4, -34, 34, LOW],
  [6.4, 0, [0.2, 0.2, 0], 11.4, 6.4, -22, 34, LOW],
  [7.1, 0, [0, 1.5, 0], 7.7, 4.9, -16, 9, SIDE],
  [7.95, 0, [0, 1.5, 0], 7.7, 4.9, 2, 8, SIDE],
  [9.4, 0, [0, 4.1, 0], 8.8, 11.6, 24, 7, SIDE],
  [10.6, 0, [0, 4.1, 0], 8.8, 11.6, 8, 7, SIDE],
];
const STOPS = [-1.1, 0.3, 1.4, 3.2, 4.7, 5.8, 7.3, 9.6];

const soft0 = (i) => N[i][2] < 3;
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  sm = (x) => (x = cl(x)) * x * (3 - 2 * x),
  io = (x) => ((x = cl(x)) < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  at = (t, a, b) => cl((t - a) / (b - a)),
  mix = (a, b, k) => a + (b - a) * k,
  D2R = Math.PI / 180;

export function film(stage, film_, calm, onTip, onVote = () => {}, onStep = () => {}) {
  const cv = stage.querySelector("canvas"),
    R = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true;
  R.shadowMap.type = PCFShadowMap;
  R.toneMapping = NeutralToneMapping;
  R.toneMappingExposure = 1.02;
  const S = new Scene(),
    cam = new PerspectiveCamera(24, 1, 1, 160);
  S.background = new Color(LIGHT);
  {
    const pm = new PMREMGenerator(R);
    S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }
  const hi = stage.clientWidth > 820;
  const sky = new HemisphereLight("#ffffff", "#e9e4da", 0.95);
  S.add(sky);
  const rim = new DirectionalLight("#cfe0ff", 0);
  rim.position.set(10, 9, -12);
  S.add(rim);
  const sun = new DirectionalLight("#fff6ea", 2.1);
  sun.position.set(-9, 17, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 14, bottom: -13, near: 1, far: 50 });
  sun.shadow.radius = 9;
  sun.shadow.blurSamples = 16;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  S.add(sun, sun.target);
  const gm = new ShadowMaterial({ color: "#2a2620", opacity: 0.2 }),
    gr = new Mesh(new PlaneGeometry(200, 200), gm);
  gr.rotation.x = -Math.PI / 2;
  gr.receiveShadow = true;
  S.add(gr);
  const F = '"Instrument Sans",system-ui,sans-serif',
    aniso = Math.min(8, R.capabilities.getMaxAnisotropy());
  const canvas = (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    },
    tex = (c) => {
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = aniso;
      return t;
    };
  const lines = (g, s, w) => {
    const o = [];
    let l = "";
    for (const x of s.split(" ")) {
      const n = l ? l + " " + x : x;
      if (g.measureText(n).width > w && l) {
        o.push(l);
        l = x;
      } else l = n;
    }
    return [...o, l];
  };
  const paint = (b, lv, neg) => {
    const g = b.c.getContext("2d"),
      W = b.c.width,
      H = b.c.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = neg ? "#fff" : INK;
    g.font = `550 74px ${F}`;
    g.textBaseline = "top";
    lines(g, b.text, W - 190).forEach((l, i) => g.fillText(l, 82, 80 + i * 88));
    if (lv) {
      for (let i = 0; i < 5; i++) {
        g.globalAlpha = i < lv ? 0.85 : 0.2;
        g.beginPath();
        g.roundRect(82 + i * 44, H - 104, 33, 12, 6);
        g.fill();
      }
      g.globalAlpha = 0.75;
      g.font = `500 42px ${F}`;
      g.fillText(LV[lv], 318, H - 119);
      g.globalAlpha = 1;
    }
    b.t.needsUpdate = true;
    b.shown = lv;
    b.neg = !!neg;
  };

  /* ---- blocks ---- */
  const full = new RoundedBoxGeometry(2, 1.1, 1.1, 6, 0.12),
    dash = new BoxGeometry(1, 1, 1),
    dm = new Object3D();
  const cage = (col) => {
    const p = [],
      d = 0.11,
      g = 0.085,
      w = 0.02,
      X = 1,
      Y = 0.55,
      Z = 0.55,
      run = (L, f) => {
        const n = Math.floor((L + g) / (d + g)),
          s = (L - (n * (d + g) - g)) / 2;
        for (let i = 0; i < n; i++) f(-L / 2 + s + d / 2 + i * (d + g));
      };
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        run(2, (x) => p.push([x, a * Y, b * Z, d, w, w]));
        run(1.1, (y) => p.push([a * X, y, b * Z, w, d, w]));
        run(1.1, (z) => p.push([a * X, b * Y, z, w, w, d]));
      }
    const m = new InstancedMesh(
      dash,
      new MeshBasicMaterial({
        color: new Color(col).lerp(new Color(INK), 0.42),
        transparent: true,
        toneMapped: false,
      }),
      p.length,
    );
    p.forEach((q, i) => {
      dm.position.set(q[0], q[1], q[2]);
      dm.scale.set(q[3], q[4], q[5]);
      dm.updateMatrix();
      m.setMatrixAt(i, dm.matrix);
    });
    m.userData.a = m.material.color.clone();
    m.userData.b = new Color(col).lerp(new Color("#fff"), 0.45);
    return m;
  };
  const B = N.map(([text, col, lv], i) => {
    const g = new Group(),
      b = { g, text, lv, base: lv, parts: [], th: [1, 1], gh: 0, c: canvas(1024, 563) };
    b.t = tex(b.c);
    const M = (geo, x) => {
      const soft = lv < 3,
        m =
          soft && hi
            ? new MeshPhysicalMaterial({
                color: C[col],
                roughness: 0.42,
                clearcoat: 0.35,
                clearcoatRoughness: 0.35,
                ior: 1.22,
                thickness: 1.1,
                attenuationDistance: 2.4,
                attenuationColor: new Color(C[col]),
                envMapIntensity: 0.55,
              })
            : new MeshPhysicalMaterial({
                color: C[col],
                roughness: 0.42,
                clearcoat: 0.35,
                clearcoatRoughness: 0.35,
                envMapIntensity: 0.55,
                transparent: true,
              }),
        me = new Mesh(geo, m);
      me.castShadow = me.receiveShadow = true;
      me.position.x = x;
      me.userData.i = i;
      g.add(me);
      const pg = new PlaneGeometry(2, 1.1);
      const de = new Mesh(
        pg,
        new MeshBasicMaterial({
          map: b.t,
          transparent: true,
          toneMapped: false,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      de.position.x = x;
      g.add(de);
      de.renderOrder = 2;
      b.parts.push({ me, m, de });
    };
    M(full, 0);
    b.cage = cage(C[col]);
    b.cage.visible = false;
    g.add(b.cage);
    paint(b, null);
    S.add(g);
    return b;
  });

  /* ---- the thing standing on top ---- */
  const ph = new Group();
  {
    const w = 1.6,
      h = 3.3,
      r = 0.3,
      s = new Shape(),
      x = -w / 2 + 0.03,
      y = -h / 2 + 0.03,
      W = w - 0.06,
      H = h - 0.06;
    s.moveTo(x + r, y);
    s.lineTo(x + W - r, y);
    s.quadraticCurveTo(x + W, y, x + W, y + r);
    s.lineTo(x + W, y + H - r);
    s.quadraticCurveTo(x + W, y + H, x + W - r, y + H);
    s.lineTo(x + r, y + H);
    s.quadraticCurveTo(x, y + H, x, y + H - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const m = new Mesh(
      new ExtrudeGeometry(s, {
        depth: 0.22,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 4,
        curveSegments: 12,
      }),
      new MeshPhysicalMaterial({
        color: "#1b1a19",
        roughness: 0.28,
        metalness: 0.4,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
      }),
    );
    m.position.z = -0.11;
    m.castShadow = m.receiveShadow = true;
    ph.add(m);
    const c = canvas(720, 1536),
      g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(0, 0, 720, 1536, 110);
    g.fill();
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(260, 34, 200, 52, 26);
    g.fill();
    g.textBaseline = "top";
    g.font = `600 72px ${F}`;
    g.fillText("Shifts near you", 56, 160);
    g.fillStyle = "#f1efea";
    g.beginPath();
    g.roundRect(56, 280, 608, 100, 24);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(64, 288, 196, 84, 18);
    g.fill();
    g.font = `500 38px ${F}`;
    [
      ["Pay", INK, 126],
      ["Distance", "#69655d", 288],
      ["Start", "#69655d", 512],
    ].forEach(([s, f, x]) => {
      g.fillStyle = f;
      g.fillText(s, x, 310);
    });
    [
      ["Kettle & Co", "0.4 km, 6 am", C.yellow],
      ["Harbour Coffee", "1.1 km, 7 am", C.blue],
      ["The Little Press", "1.8 km, 2 pm", C.coral],
      ["Northside Roasters", "2.6 km, 5 am", C.green],
    ].forEach(([a, s, f], i) => {
      const y = 430 + i * 212;
      g.fillStyle = "#faf9f6";
      g.beginPath();
      g.roundRect(56, y, 608, 188, 28);
      g.fill();
      g.fillStyle = f;
      g.beginPath();
      g.roundRect(82, y + 34, 120, 120, 22);
      g.fill();
      g.fillStyle = INK;
      g.font = `600 46px ${F}`;
      g.fillText(a, 232, y + 44);
      g.fillStyle = "#69655d";
      g.font = `400 38px ${F}`;
      g.fillText(s, 232, y + 104);
    });
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(56, 1330, 608, 120, 30);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `600 44px ${F}`;
    g.textAlign = "center";
    g.fillText("See this shift", 360, 1366);
    const sc = new Mesh(
      new PlaneGeometry(1.47, 3.14),
      new MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false }),
    );
    sc.position.z = 0.146;
    ph.add(sc);
    S.add(ph);
  }

  /* ---- three people rate the same note: each rises out of the ground as far as they are sure ---- */
  R.localClippingEnabled = true;
  const floor = [new Plane(new Vector3(0, 1, 0), 0)],
    UP = [0, 0.8, 1.1, 1.8, 2.6, 3.3],
    tall = new RoundedBoxGeometry(2, 3.6, 1.1, 6, 0.12);
  const PEOPLE = [
    ["Priya", 2, C.blue],
    ["Jon", 4, C.green],
    ["You", 5, C.yellow],
  ].map(([name, lv, dot], i) => {
    const g = new Group(),
      m = new MeshPhysicalMaterial({
        color: C.coral,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
        envMapIntensity: 0.55,
        ior: 1.22,
        thickness: 0.8,
        attenuationDistance: 3,
        attenuationColor: new Color(C.coral),
        transparent: !hi,
        clippingPlanes: floor,
        clipShadows: true,
      }),
      me = new Mesh(tall, m),
      c = canvas(1024, 563),
      t = tex(c),
      de = new Mesh(
        new PlaneGeometry(2, 1.1),
        new MeshBasicMaterial({
          map: t,
          transparent: true,
          toneMapped: false,
          depthWrite: false,
          clippingPlanes: floor,
        }),
      ),
      ca = cage(C.coral);
    me.position.y = -1.8;
    me.userData.p = i;
    me.receiveShadow = true;
    de.position.set(0, -0.55, 0.555);
    de.renderOrder = 2;
    ca.position.y = -0.55;
    ca.material.clippingPlanes = floor;
    ca.castShadow = false;
    g.add(me, de, ca);
    g.position.x = (i - 1) * 2.5;
    S.add(g);
    return { g, m, me, de, ca, c, t, name, dot, lv, base: lv, h: 0, s: 0, shown: 0 };
  });
  const face = (p) => {
    const g = p.c.getContext("2d");
    g.clearRect(0, 0, 1024, 563);
    g.textBaseline = "middle";
    g.fillStyle = p.dot;
    g.beginPath();
    g.arc(138, 130, 56, 0, 7);
    g.fill();
    g.fillStyle = INK;
    g.textAlign = "center";
    g.font = `600 56px ${F}`;
    g.fillText(p.name[0], 138, 134);
    g.textAlign = "left";
    g.font = `500 82px ${F}`;
    g.fillText(p.name, 222, 134);
    g.font = `600 138px ${F}`;
    g.fillText(LV[p.lv], 78, 306);
    for (let i = 0; i < 5; i++) {
      g.globalAlpha = i < p.lv ? 0.9 : 0.2;
      g.beginPath();
      g.roundRect(84 + i * 82, 426, 64, 20, 10);
      g.fill();
    }
    g.globalAlpha = 1;
    p.t.needsUpdate = true;
    p.shown = p.lv;
  };

  /* ---- the board under the notes ---- */
  const deck = [];
  const flat = (w, h, x, z, y, m) => {
    m.transparent = true;
    m.toneMapped = false;
    m.depthWrite = false;
    const p = new Mesh(new PlaneGeometry(w, h), m);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y, z);
    p.renderOrder = -1;
    S.add(p);
    deck.push(p);
    return p;
  };
  {
    const c = canvas(64, 64),
      g = c.getContext("2d");
    g.fillStyle = "#cfcbc1";
    g.beginPath();
    g.arc(32, 32, 4, 0, 7);
    g.fill();
    const t = tex(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(120, 120);
    flat(60, 60, 0, 0, 0.002, new MeshBasicMaterial({ map: t })).renderOrder = -3;
    for (const [w, h, x, z] of [
      [2.36, 1.95, -3.6, -3.0],
      [2.36, 3.3, -3.6, -0.52],
      [2.36, 3.28, -1.2, -2.32],
      [2.36, 3.3, -1.2, 0.83],
      [2.36, 6.0, 1.2, -0.98],
      [2.36, 3.28, 3.6, -2.32],
    ]) {
      const c = canvas(256, Math.round((256 * h) / w)),
        g = c.getContext("2d");
      g.fillStyle = "#ffffffee";
      g.strokeStyle = "#dcd8ce";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(3, 3, c.width - 6, c.height - 6, 16);
      g.fill();
      g.stroke();
      flat(w, h, x, z, 0.004, new MeshBasicMaterial({ map: tex(c) })).renderOrder = -2;
    }
    for (const [s, x, z] of HEAD) {
      const c = canvas(768, 128),
        g = c.getContext("2d");
      g.font = `600 74px ${F}`;
      g.fillStyle = INK;
      g.textBaseline = "middle";
      g.fillText(s, 20, 66);
      flat(2.2, 0.367, x + 0.02, z, 0.006, new MeshBasicMaterial({ map: tex(c) }));
    }
  }

  /* ---- poses ---- */
  const FL = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2),
    ID = new Quaternion(),
    q1 = new Quaternion(),
    q2 = new Quaternion(),
    v1 = new Vector3(),
    v2 = new Vector3();
  const frame = (i, u, p, q) => {
    const f = cl(u) * (fall.length - 1),
      a = Math.floor(f),
      b = Math.min(a + 1, fall.length - 1),
      k = f - a,
      A = fall[a],
      Z = fall[b],
      o = i * 7;
    p.set(mix(A[o], Z[o], k), mix(A[o + 1], Z[o + 1], k), mix(A[o + 2], Z[o + 2], k));
    q.set(A[o + 3], A[o + 4], A[o + 5], A[o + 6]);
    q2.set(Z[o + 3], Z[o + 4], Z[o + 5], Z[o + 6]);
    q.slerp(q2, k);
  };
  let poke = -1,
    pokeAt = 0,
    spin = 0,
    sv = 0,
    lastDark = -1;
  const pool = flat(
    46,
    46,
    -0.5,
    0.5,
    0.0015,
    new MeshBasicMaterial({
      map: (() => {
        const c = canvas(512, 512),
          g = c.getContext("2d"),
          r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
        r.addColorStop(0, "rgba(92,88,80,.95)");
        r.addColorStop(0.35, "rgba(58,55,50,.6)");
        r.addColorStop(1, "rgba(15,15,14,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 512, 512);
        return tex(c);
      })(),
    }),
  );
  deck.pop();
  pool.renderOrder = -4;
  const bg0 = new Color(),
    bg1 = new Color(),
    tg = new Vector3();
  let mx = 0,
    my = 0,
    cx = 0,
    cy = 0,
    vw = 1,
    vh = 1;
  const pose = (t, snap) => {
    let busy = false;
    const ez = snap ? 1 : 0.2;
    const u = at(t, 1.95, 3.15),
      toB = (t) => at(t, 3.4, 4.4),
      heights = sm(at(t, 5, 5.6)),
      focus = sm(at(t, 6.42, 6.8)) * (1 - sm(at(t, 8.24, 8.46))),
      up = at(t, 8.3, 9.45);
    B.forEach((b, i) => {
      const soft = b.lv < 3,
        rest = REST[i],
        p = b.g.position,
        q = b.g.quaternion;
      frame(i, u, p, q);
      const kb = io(cl(toB(t) * 1.45 - i * 0.034));
      if (kb > 0) {
        v1.set(BOARD[i][0], 0, BOARD[i][1]);
        const lift = Math.sin(kb * Math.PI) * 2.6;
        p.lerp(v1, kb);
        p.y += lift;
        q.slerp(FL, kb);
      }
      let flatK = kb,
        upK = 0;
      if (rest) {
        upK = io(cl(up * 1.75 - rest[1] * 0.17 - (rest[0] + 2.2) * 0.02));
        if (upK > 0) {
          v2.set(rest[0], 0.55 + rest[1] * 1.1, 0);
          p.lerp(v2, upK);
          p.y += Math.sin(upK * Math.PI) * 2.2;
          p.z += Math.sin(upK * Math.PI) * 2.5;
          q.slerp(ID, upK);
          flatK = kb * (1 - upK);
        }
      } else if (up > 0) {
        const k = io(up);
        p.x = mix(p.x, LEFT[i], k);
        p.z = mix(p.z, 3.5, k);
      }
      if (i === 3) {
        const k = io(at(t, 6.45, 6.92)) * (1 - io(at(t, 8.2, 8.5)));
        if (k > 0 && upK < 0.02) {
          v2.set(0, 0.55, 0);
          p.lerp(v2, k);
          p.y += Math.sin(k * Math.PI) * 1.1;
          q.slerp(ID, k);
          flatK = kb * (1 - k);
        }
      }
      // how solid it is
      const known = t > 0.8 ? sm(at(t, 0.85 + i * 0.02, 1.3 + i * 0.02)) : 0,
        g = soft ? known : 0;
      const lay = mix(soft ? 0.09 : 0.32, THICK[b.lv], heights),
        one = mix(1, lay, flatK);
      const a = one,
        z = one,
        gone = soft
          ? sm(at(t, 1.66 + (i % 4) * 0.05, 1.84 + (i % 4) * 0.05)) * (1 - sm(at(t, 3.75, 4.3)))
          : 0,
        shy = Math.max(
          0.0001,
          (1 - gone) *
            (i === 3
              ? 1 - sm(at(t, 6.94, 7.02)) * (1 - sm(at(t, 8.12, 8.2)))
              : 1 - sm(cl(focus * 1.5 - (i % 5) * 0.1))),
        );
      if (i === poke) {
        const k = (performance.now() - pokeAt) / 420;
        if (k < 1) {
          const s = 1 + Math.sin(k * Math.PI) * 0.1;
          b.g.scale.setScalar(s);
          busy = true;
        } else poke = -1;
      }
      if (i !== poke) b.g.scale.setScalar(shy);
      b.g.visible = shy > 0.001;
      b.th[0] += (a - b.th[0]) * ez;
      b.th[1] += (z - b.th[1]) * ez;
      b.gh += (g - b.gh) * ez;
      if (Math.abs(a - b.th[0]) + Math.abs(z - b.th[1]) + Math.abs(g - b.gh) > 0.003) busy = true;
      const ground = flatK > 0 ? flatK : 0,
        mid = Math.min(b.th[0], b.th[0]);
      p.y += mid * 0.55 * ground;
      b.parts.forEach((o, k) => {
        const h = b.th[k];
        o.me.scale.z = h;
        const off = (h - mid) * 0.55 * ground;
        o.me.position.z = off;
        o.de.position.z = off + h * 0.55 + 0.004;
        const gh = b.gh;
        o.me.castShadow = gh < 0.5;
        o.m.color.set(C[N[i][1]]);
        if (soft0(i) && hi) {
          o.m.transmission = gh;
          o.m.roughness = mix(0.42, 0.1, gh);
          o.m.thickness = mix(1.1, 0.25, ground);
          o.m.color.lerp(bg1.set(PAPER), gh * mix(0.55, 0.82, ground));
          o.m.envMapIntensity = mix(0.55, 1.5, gh);
          o.m.emissive.set(C[N[i][1]]).multiplyScalar(gh * Math.max(lastDark, 0) * 0.13);
        } else {
          o.m.opacity = 1 - gh * 0.82;
          o.m.depthWrite = gh < 0.5;
          if (gh) o.m.color.lerp(bg1.set(PAPER), gh * 0.4);
        }
        if (gh) {
        } else if (flatK > 0.01)
          o.m.color.lerp(
            bg1.set(PAPER),
            flatK * heights * (1 - upK) * (b.lv === 3 ? 0.42 : b.lv === 4 ? 0.16 : 0),
          );
      });
      b.cage.visible = b.gh > 0.02;
      b.cage.material.opacity = b.gh;
      b.cage.scale.z = Math.max(b.th[0], 0.04);
      const say = (t > 5.15 && t < 8.25) || (b.gh > 0.5 && !rest) ? b.lv : t > 8.25 && rest ? null : null;
      const neg = lastDark > 0.5 && b.gh > 0.5;
      if (say !== b.shown || neg !== b.neg) paint(b, say, neg);
    });
    frame(13, u, ph.position, ph.quaternion);
    const kp = io(cl(toB(t) * 1.45 - 0.4));
    if (kp > 0) {
      v1.set(3.6, 0.15, 1.02);
      ph.position.lerp(v1, kp);
      ph.position.y += Math.sin(kp * Math.PI) * 3;
      ph.quaternion.slerp(FL, kp);
    }
    const kr = io(at(up, 0.62, 1));
    if (kr > 0) {
      v1.set(0, 5.5 + 1.65, 0);
      ph.position.lerp(v1, kr);
      ph.position.z += Math.sin(kr * Math.PI) * 3;
      ph.position.y += Math.sin(kr * Math.PI) * 1.2;
      ph.quaternion.slerp(ID, kr);
    }
    ph.scale.setScalar(Math.max(0.0001, 1 - sm(focus)));
    ph.visible = focus < 0.999;
    PEOPLE.forEach((p, i) => {
      const k = sm(at(t, 6.92, 7.2)) * (1 - sm(at(t, 7.95, 8.15))),
        h = mix(1.1, UP[p.lv], k) * (t > 6.93 && t < 8.17 ? 1 : 0),
        s = p.lv < 3 ? 1 : 0;
      p.h += (h - p.h) * (snap ? 1 : 0.16);
      p.s += (s - p.s) * ez;
      if (Math.abs(h - p.h) + Math.abs(s - p.s) > 0.003) busy = true;
      p.g.visible = p.h > 0.01;
      if (snap || t < 6.95) p.h = h;
      p.g.position.set((i - 1) * 2.5 * k, p.h, (1 - (i % 2)) * -0.02);
      if (p.shown !== p.lv) face(p);
      p.m.color
        .set(C.coral)
        .lerp(bg1.set(PAPER), Math.max(p.s * 0.72, p.lv === 3 ? 0.38 : p.lv === 4 ? 0.14 : 0));
      if (hi) p.m.transmission = p.s;
      else {
        p.m.opacity = 1 - p.s * 0.7;
        p.m.depthWrite = p.s < 0.5;
      }
      p.m.roughness = mix(0.42, 0.12, p.s);
      p.me.castShadow = p.s < 0.5;
      p.ca.visible = p.s > 0.02;
      p.ca.material.opacity = p.s;
    });
    const dk = sm(at(t, 3.9, 4.4)) * (1 - sm(at(t, 6.42, 6.8)));
    deck.forEach((d) => {
      d.material.opacity = dk;
      d.visible = dk > 0.01;
    });
    // camera
    let n = 0;
    while (n < K.length - 2 && t >= K[n + 1][0]) n++;
    const A = K[n],
      Z = K[n + 1],
      k = io(at(t, A[0], Z[0]));
    const dark = sm(cl(mix(A[1], Z[1], k) * 1.15 - 0.07));
    bg0.set(LIGHT).lerp(bg1.set(DARK), dark);
    S.background.copy(bg0);
    stage.style.backgroundColor = "#" + bg0.getHexString();
    film_.classList.toggle("night", dark > 0.5);
    gm.opacity = mix(mix(0.2, 0.13, dk), 0.75, dark);
    pool.material.opacity = dark;
    pool.visible = dark > 0.01;
    sky.intensity = mix(0.5, 0.1, dark);
    sun.intensity = mix(1.75, 2.6, dark);
    rim.intensity = dark * 4;
    S.environmentIntensity = mix(0.62, 0.4, dark);
    B.forEach((b) => b.cage.material.color.copy(b.cage.userData.a).lerp(b.cage.userData.b, dark));
    if (Math.abs(dark - lastDark) > 0.002) {
      lastDark = dark;
      busy = true;
    }
    tg.set(mix(A[2][0], Z[2][0], k), mix(A[2][1], Z[2][1], k), mix(A[2][2], Z[2][2], k));
    const wide = vw > 820,
      box = (q) => (wide ? q[7] : q === K[0] || q === K[1] ? [0, 0.52, 1, 1] : [0.02, 0.42, 0.98, 0.98]),
      r0 = box(A),
      r1 = box(Z),
      x0 = mix(r0[0], r1[0], k),
      y0 = mix(r0[1], r1[1], k),
      x1 = mix(r0[2], r1[2], k),
      y1 = mix(r0[3], r1[3], k),
      tn = Math.tan((cam.fov / 2) * D2R) * 2,
      w = mix(A[3], Z[3], k),
      h = mix(A[4], Z[4], k),
      d = Math.max(h / (tn * (y1 - y0)), w / (tn * (vw / vh) * (x1 - x0))),
      az = (mix(A[5], Z[5], k) + cx * 4 + spin) * D2R,
      el = cl(mix(A[6], Z[6], k) - cy * 2, 1.2, 89.4) * D2R;
    cam.position.set(
      tg.x + d * Math.sin(az) * Math.cos(el),
      tg.y + d * Math.sin(el),
      tg.z + d * Math.cos(az) * Math.cos(el),
    );
    cam.lookAt(tg);
    cam.setViewOffset(vw, vh, -vw * ((x0 + x1) / 2 - 0.5), -vh * ((y0 + y1) / 2 - 0.5), vw, vh);
    sun.target.position.set(0, 0, 0);
    return busy;
  };

  /* ---- run ---- */
  let cur = -9,
    raf = 0,
    live = true,
    want = 0;
  const read = () => {
    const r = film_.getBoundingClientRect();
    let t = -r.top / (r.height / 12.7) - 1.1;
    t = cl(t, -1.1, 10.6);
    return calm ? STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)) : t;
  };
  const loop = () => {
    raf = 0;
    want = read();
    const first = cur < -2;
    const gap = want - cur;
    cur = first || calm ? want : Math.abs(gap) < 0.0008 ? want : cur + gap * 0.14;
    cx += (mx - cx) * 0.07;
    cy += (my - cy) * 0.07;
    if (cur > 6.4 || cur < 4.9)
      B.forEach((b) => {
        if (b.lv !== b.base) {
          b.lv = b.base;
        }
      });
    if ((cur < 6.3 || cur > 8.3) && PEOPLE.some((p) => p.lv !== p.base)) {
      PEOPLE.forEach((p) => (p.lv = p.base));
      onVote(PEOPLE.map((p) => p.lv));
    }
    if (!hold) {
      spin += sv;
      sv *= 0.93;
      spin *= Math.abs(want - cur) > 0.002 ? 0.9 : 0.985;
      if (Math.abs(spin) < 0.05) spin = 0;
    }
    const busy = pose(cur, first || calm);
    R.render(S, cam);
    api.t = cur;
    onStep(cur);
    if (
      live &&
      (busy ||
        cur !== want ||
        Math.abs(mx - cx) + Math.abs(my - cy) > 0.004 ||
        Math.abs(sv) > 0.01 ||
        (spin && !hold))
    )
      go();
  };
  const go = () => {
    raf ||= requestAnimationFrame(loop);
  };
  const size = () => {
    vw = stage.clientWidth;
    vh = stage.clientHeight;
    cam.aspect = vw / vh;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, vw > 820 ? 2 : 1.75));
    R.setSize(vw, vh, false);
    go();
  };
  new ResizeObserver(size).observe(stage);
  addEventListener("scroll", go, { passive: true });
  new IntersectionObserver((e) => {
    live = e[0].isIntersecting;
    if (live) go();
  }).observe(stage);
  const ray = new Raycaster(),
    pt = new Vector2(),
    meshes = B.flatMap((b) => b.parts.map((o) => o.me));
  const hit = (e) => {
    const r = cv.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, cam);
    const h = ray
      .intersectObjects(cur > 6.6 && cur < 8.1 ? PEOPLE.map((p) => p.me) : meshes)
      .find((h) => h.point.y >= 0);
    if (!h) return -1;
    const u = h.object.userData;
    return u.p === undefined ? u.i : 100 + u.p;
  };
  // drag to turn the scene; press a block to rate it
  let hold = null,
    moved = 0;
  const can = () => (cur > 5.1 && cur < 6.42) || (cur > 6.95 && cur < 7.92);
  if (!calm) {
    stage.addEventListener("pointermove", (e) => {
      if (hold !== null) {
        const dx = e.clientX - hold;
        hold = e.clientX;
        moved += Math.abs(dx);
        sv = dx * -0.16;
        spin = cl(spin + sv, -75, 75);
        go();
        return;
      }
      if (e.pointerType === "mouse") {
        mx = (e.clientX / vw) * 2 - 1;
        my = (e.clientY / vh) * 2 - 1;
        cv.style.cursor = can() && hit(e) >= 0 ? "pointer" : "grab";
        go();
      }
    });
    cv.addEventListener("pointerdown", (e) => {
      hold = e.clientX;
      moved = 0;
      sv = 0;
      cv.style.cursor = "grabbing";
    });
    for (const n of ["pointerup", "pointercancel"])
      addEventListener(n, () => {
        if (hold !== null) {
          hold = null;
          cv.style.cursor = "grab";
          go();
        }
      });
  }
  cv.addEventListener("click", (e) => {
    if (moved > 6 || !can()) return;
    const i = hit(e);
    if (i < 0) return;
    if (i > 99) {
      const p = PEOPLE[i - 100];
      p.lv = (p.lv % 5) + 1;
      onVote(PEOPLE.map((p) => p.lv));
      go();
      return;
    }
    const b = B[i];
    b.lv = (b.lv % 5) + 1;
    poke = i;
    pokeAt = performance.now();
    onTip(e.clientX, e.clientY, LV[b.lv]);
    go();
  });
  const api = {
    t: 0,
    settle(v) {
      PEOPLE.forEach((p) => (p.lv = v ? 4 : p.base));
      onVote(PEOPLE.map((p) => p.lv));
      go();
    },
    still(t) {
      pose(t, true);
      pose(t, true);
      R.render(S, cam);
    },
    go,
  };
  size();
  return api;
}
