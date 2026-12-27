// The five ratings, from glass to solid. Rendered to an image by render-ratings.js, not shipped with the page.
import {
  WebGLRenderer,
  Scene,
  Color,
  PerspectiveCamera,
  DirectionalLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  ShadowMaterial,
  PlaneGeometry,
  CanvasTexture,
  SRGBColorSpace,
  PMREMGenerator,
  NeutralToneMapping,
  PCFShadowMap,
  BoxGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const R = new WebGLRenderer({
    canvas: document.querySelector("canvas"),
    antialias: true,
    preserveDrawingBuffer: true,
  }),
  W = 2400,
  H = 860;
R.setSize(W, H, false);
R.toneMapping = NeutralToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = PCFShadowMap;
const S = new Scene();
S.background = new Color("#0f0f0e");
S.environment = new PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
S.environmentIntensity = 0.42;
const cam = new PerspectiveCamera(17, W / H, 1, 100);
cam.position.set(0, 3.1, 26);
cam.lookAt(0, 1.15, 0);
const L = (c, i, x, y, z, sh) => {
  const l = new DirectionalLight(c, i);
  l.position.set(x, y, z);
  if (sh) {
    l.castShadow = true;
    l.shadow.mapSize.set(4096, 4096);
    Object.assign(l.shadow.camera, { left: -14, right: 14, top: 8, bottom: -6 });
    l.shadow.radius = 10;
    l.shadow.normalBias = 0.03;
  }
  S.add(l);
};
L("#fff4e4", 2.6, -7, 12, 9, 1);
L("#cfe0ff", 3.6, 9, 7, -12);
const g = new Mesh(new PlaneGeometry(90, 90), new ShadowMaterial({ opacity: 0.7 }));
g.rotation.x = -Math.PI / 2;
g.position.y = 0.004;
g.receiveShadow = true;
S.add(g);
{
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d"),
    r = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  r.addColorStop(0, "rgba(100,95,86,.95)");
  r.addColorStop(0.4, "rgba(58,55,50,.5)");
  r.addColorStop(1, "rgba(15,15,14,0)");
  x.fillStyle = r;
  x.fillRect(0, 0, 512, 512);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  const p = new Mesh(
    new PlaneGeometry(27, 17),
    new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }),
  );
  p.rotation.x = -Math.PI / 2;
  S.add(p);
}
["Guess", "Hunch", "Leaning", "Sure", "Certain"].forEach((n, i) => {
  const h = [1.5, 1.75, 2.05, 2.4, 2.8][i],
    w = 2.35,
    x = (i - 2) * 2.85,
    tr = [1, 0.93, 0.62, 0.18, 0][i],
    m = new MeshPhysicalMaterial({
      color: new Color("#ffcb1f").lerp(new Color("#fff"), [0.75, 0.45, 0.15, 0, 0][i]),
      roughness: [0.05, 0.12, 0.34, 0.42, 0.42][i],
      transmission: tr,
      thickness: 1,
      ior: 1.22,
      attenuationColor: new Color("#ffcb1f"),
      attenuationDistance: [9, 3, 1.4, 1, 1][i],
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      envMapIntensity: tr > 0.5 ? 1.5 : 0.6,
      emissive: new Color("#ffcb1f").multiplyScalar([0.03, 0.06, 0.05, 0, 0][i]),
    });
  const b = new Mesh(new RoundedBoxGeometry(w, h, 1.7, 8, 0.17), m);
  b.position.set(x, h / 2, 0);
  b.rotation.y = (i - 2) * -0.05;
  b.castShadow = i > 1;
  b.receiveShadow = true;
  S.add(b);
  if (i < 2) {
    const d = 0.12,
      q = 0.09,
      t = 0.022,
      G = new BoxGeometry(1, 1, 1),
      M = new MeshBasicMaterial({ color: "#ffe490", toneMapped: false }),
      run = (len, f) => {
        const k = Math.floor((len + q) / (d + q)),
          s = (len - (k * (d + q) - q)) / 2;
        for (let a = 0; a < k; a++) f(-len / 2 + s + d / 2 + a * (d + q));
      },
      put = (X, Y, Z, A, B, C) => {
        const o = new Mesh(G, M);
        o.position.set(X, Y, Z);
        o.scale.set(A, B, C);
        b.add(o);
      };
    for (const a of [-1, 1])
      for (const c of [-1, 1]) {
        run(w, (e) => put(e, (a * h) / 2, c * 0.85, d, t, t));
        run(h, (e) => put((a * w) / 2, e, c * 0.85, t, d, t));
        run(1.7, (e) => put((a * w) / 2, (c * h) / 2, e, t, t, d));
      }
  }
  const c = document.createElement("canvas");
  c.width = 940;
  c.height = Math.round((940 * h) / w);
  const y = c.getContext("2d");
  y.font = '550 128px "Instrument Sans"';
  y.fillStyle = i < 2 ? "#fff" : "#1a1917";
  y.textBaseline = "top";
  y.fillText(n, 96, 92);
  for (let a = 0; a < 5; a++) {
    y.globalAlpha = a <= i ? 0.9 : 0.22;
    y.beginPath();
    y.roundRect(96 + a * 70, c.height - 130, 54, 19, 9);
    y.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  const p = new Mesh(
    new PlaneGeometry(w, h),
    new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }),
  );
  p.position.z = 0.86;
  b.add(p);
});
R.render(S, cam);
window.done = 1;
