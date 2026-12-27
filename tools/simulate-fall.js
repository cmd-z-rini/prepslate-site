// npm run simulate-fall -> src/scripts/fall.json. Tries many falls and keeps the one whose blocks are easiest to read when they land.
import * as C from "cannon-es";
import fs from "fs";
const W = 2,
  H = 1.1,
  D = 1.1,
  ghost = new Set([1, 4, 7, 11]);
// x and row of each block, in the same order as story.js. The four guesses give way, so they don't take part in the fall.
const tower = [
  [-1.12, 0],
  [1.08, 0],
  [-0.95, 1],
  [1.2, 1],
  [-1.2, 2],
  [0.92, 2],
  [-0.98, 3],
  [1.16, 3],
  [-1.16, 4],
  [0.98, 4],
  [-0.96, 5],
  [1.14, 5],
  [0.12, 6],
];
let seed = 1;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  sp = (a) => (R() * 2 - 1) * a;
function run(k, keep) {
  seed = k * 7919 + 1;
  const w = new C.World({ gravity: new C.Vec3(0, -14, 0) });
  w.solver.iterations = 20;
  const m = new C.Material();
  w.addContactMaterial(new C.ContactMaterial(m, m, { friction: 0.4, restitution: 0.12 }));
  w.addBody(
    new C.Body({
      mass: 0,
      material: m,
      shape: new C.Plane(),
      quaternion: new C.Quaternion().setFromEuler(-Math.PI / 2, 0, 0),
    }),
  );
  const bs = tower.map(([x, r], i) => {
    const g = ghost.has(i),
      b = new C.Body({
        mass: g ? 0 : 2,
        material: m,
        shape: new C.Box(new C.Vec3(W / 2, H / 2, D / 2)),
        position: new C.Vec3(x, H / 2 + r * H, 0),
        linearDamping: 0.03,
        angularDamping: 0.12,
      });
    if (g) b.collisionResponse = false;
    else {
      const s = i % 2 ? 1 : -1;
      b.velocity.set(i === 12 ? sp(2.4) : s * R() * (0.3 + r * 0.62), 0, sp(0.5 + r * 0.62));
      b.angularVelocity.set(sp(0.3), sp(0.5), -s * R() * 0.1 * r);
    }
    w.addBody(b);
    return b;
  });
  const ph = new C.Body({
    mass: 1,
    material: m,
    shape: new C.Box(new C.Vec3(0.8, 1.65, 0.14)),
    position: new C.Vec3(0.1, 7 * H + 1.65, 0),
    linearDamping: 0.12,
    angularDamping: 0.1,
  });
  ph.velocity.set(sp(2.6), 0, 1 + R() * 2.4);
  ph.angularVelocity.set(-0.25 - R() * 0.35, sp(0.2), sp(0.3));
  w.addBody(ph);
  bs.push(ph);
  const f = [];
  for (let s = 0; s <= 285; s++) {
    if (keep && s % 3 === 0)
      f.push(
        bs.flatMap((b) =>
          [
            b.position.x,
            b.position.y,
            b.position.z,
            b.quaternion.x,
            b.quaternion.y,
            b.quaternion.z,
            b.quaternion.w,
          ].map((v) => +v.toFixed(3)),
        ),
      );
    w.step(1 / 60);
  }
  // score: how much the landed blocks hide each other from the camera in the last shot
  const el = (23 * Math.PI) / 180,
    az = (18 * Math.PI) / 180,
    v = new C.Vec3(),
    o = new C.Vec3();
  const box = bs
    .map((b, i) => {
      if (ghost.has(i)) return null;
      const e = b.shapes[0].halfExtents,
        r = [1e9, 1e9, -1e9, -1e9];
      for (const a of [-1, 1])
        for (const c of [-1, 1])
          for (const d of [-1, 1]) {
            v.set(a * e.x, c * e.y, d * e.z);
            b.quaternion.vmult(v, o);
            const x = o.x + b.position.x,
              y = o.y + b.position.y,
              z = o.z + b.position.z,
              X = x * Math.cos(az) - z * Math.sin(az),
              Z = x * Math.sin(az) + z * Math.cos(az),
              Y = y * Math.cos(el) - Z * Math.sin(el);
            r[0] = Math.min(r[0], X);
            r[1] = Math.min(r[1], Y);
            r[2] = Math.max(r[2], X);
            r[3] = Math.max(r[3], Y);
          }
      return r;
    })
    .filter(Boolean);
  let s = 0;
  for (let i = 0; i < box.length; i++)
    for (let j = 0; j < i; j++) {
      const a = box[i],
        b = box[j];
      s +=
        Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
        Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    }
  const l = Math.min(...box.map((b) => b[0])),
    r = Math.max(...box.map((b) => b[2]));
  s += Math.max(0, r - l - 11.6) * 3;
  const move = bs.reduce((n, b, i) => n + (ghost.has(i) ? 0 : b.velocity.length()), 0);
  s += move * 2;
  // face of the block or phone we can still read
  bs.forEach((b, i) => {
    if (ghost.has(i)) return;
    b.quaternion.vmult(new C.Vec3(0, 0, 1), o);
    const see = o.x * Math.sin(az) * Math.cos(el) + o.y * Math.sin(el) + o.z * Math.cos(az) * Math.cos(el);
    s += see < 0.3 ? (i === 13 ? 5 : 0.9) : 0;
  });
  return { s, f, l, r };
}
let best = { s: 1e9 };
for (let k = 1; k <= 700; k++) {
  const r = run(k);
  if (r.s < best.s) best = { ...r, k };
}
const o = run(best.k, true);
fs.writeFileSync(new URL("../src/scripts/fall.json", import.meta.url), JSON.stringify(o.f));
console.log(
  "fall",
  best.k,
  "score",
  best.s.toFixed(1),
  "x",
  best.l.toFixed(1),
  best.r.toFixed(1),
  "frames",
  o.f.length,
);
