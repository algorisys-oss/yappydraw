import { s as v, p as W, f as x, c8 as F, h as X, c9 as Tt, ca as Yt, cb as at, cc as Wt, cd as it, av as Ft, aw as G, aC as Xt, bM as T, aE as w, aF as jt, aG as vt, aH as yt, bt as Ut, ce as Et, aJ as zt, aK as ot, bO as Y, bN as Pt, aL as qt, cf as Jt, aM as Kt } from "./index-7YCrsYSk.js";
import { G as Bt } from "./game-templates-zxIUe3kh.js";
import { o as Qt } from "./use-escape-qlgoGMpG.js";
/* empty css                         */
import { t as Zt, b as te } from "./target-Saha4IKM.js";
import { g as ee, c as ne } from "./gamepad-2-CfaiuXL7.js";
import { s as et } from "./sparkles-z6jcYMnb.js";
import { w as nt } from "./workflow-DO9zZE4r.js";
let ie = 0;
const y = (e, i, n, r, a, o, s, c) => ({
  id: `game-ex-${Date.now()}-${++ie}`,
  type: e,
  x: i,
  y: n,
  width: r,
  height: a,
  tag: o,
  backgroundColor: s,
  fillStyle: "solid",
  strokeColor: "transparent",
  strokeWidth: 0,
  strokeStyle: "solid",
  opacity: 100,
  angle: 0,
  roughness: 0,
  renderStyle: "architectural",
  locked: !1,
  layerId: v.activeLayerId || "default-layer",
  seed: 1,
  roundness: null,
  behaviors: c
}), g = (e, i) => ({ id: Tt(), trigger: e, actions: i });
function ae() {
  const e = v.slides[v.activeSlideIndex] || v.slides[0], i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 800, a = e ? e.dimensions.height : 600, o = y("rectangle", i + r / 2 - 90, n + a - 60, 180, 24, "Paddle", "#111827", [
    g({ kind: "keyHold", button: "left" }, [{ kind: "moveDir", dir: "left", speed: "fast" }]),
    g({ kind: "keyHold", button: "right" }, [{ kind: "moveDir", dir: "right", speed: "fast" }])
  ]), s = y("circle", i + r / 2 - 16, n + a / 2, 32, 32, "Ball", "#dc2626", [
    g({ kind: "start" }, [{ kind: "glide", dir: "upRight", speed: "medium" }]),
    g({ kind: "hit", target: "edge", edge: "any" }, [{ kind: "bounce" }, { kind: "playSound", sound: "blip" }]),
    g({ kind: "hit", target: "Paddle" }, [{ kind: "bounce" }, { kind: "score", delta: 1 }, { kind: "playSound", sound: "coin" }]),
    g({ kind: "leaveScreen" }, [{ kind: "playSound", sound: "lose" }, { kind: "gameOver", message: "GAME OVER" }])
  ]);
  W(), x("elements", (c) => [...c, o, s]), x("selection", [s.id]), F([g({ kind: "start" }, [{ kind: "score", delta: 0 }])]), X();
}
function oe() {
  const e = v.slides[v.activeSlideIndex] || v.slides[0], i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 800, a = e ? e.dimensions.height : 600, o = y("rectangle", i + r / 2 - 70, n + a - 70, 140, 34, "Basket", "#92400e", [
    g({ kind: "keyHold", button: "left" }, [{ kind: "moveDir", dir: "left", speed: "fast" }]),
    g({ kind: "keyHold", button: "right" }, [{ kind: "moveDir", dir: "right", speed: "fast" }])
  ]), s = y("star", i + r / 2 - 22, n + 20, 44, 44, "Star", "#f59e0b", [
    g({ kind: "start" }, [{ kind: "glide", dir: "down", speed: "medium" }]),
    // caught → +1 and jump back to a random spot up top (keeps falling)
    g({ kind: "hit", target: "Basket" }, [{ kind: "score", delta: 1 }, { kind: "moveTo", at: "randomTop" }]),
    // missed → game over
    g({ kind: "leaveScreen" }, [{ kind: "gameOver", message: "MISSED!" }])
  ]);
  W(), x("elements", (c) => [...c, o, s]), x("selection", [s.id]), F([g({ kind: "start" }, [{ kind: "score", delta: 0 }])]), X();
}
function se() {
  const e = v.slides[v.activeSlideIndex] || v.slides[0], i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 800, a = e ? e.dimensions.height : 600, o = n + a - 40, s = y("rectangle", i, o, r, 40, "Ground", "#334155", []), c = y("rectangle", i + 170, n + 430, 120, 20, "P1", "#64748b", []), m = y("rectangle", i + 350, n + 320, 120, 20, "P2", "#64748b", []), p = y("rectangle", i + 560, n + 380, 190, 20, "P3", "#64748b", []), S = y("circle", i + 216, n + 372, 26, 26, "Coin1", "#fbbf24", []), E = y("circle", i + 396, n + 262, 26, 26, "Coin2", "#fbbf24", []), b = y("circle", i + 612, n + 322, 26, 26, "Coin3", "#fbbf24", []), l = y("triangle", i + 700, n + 336, 34, 44, "Goal", "#ef4444", []), u = (h) => g({ kind: "hit", target: h }, [
    { kind: "score", delta: 100 },
    { kind: "destroy", target: h },
    { kind: "playSound", sound: "coin" }
  ]), f = y("rectangle", i + 40, n + 80, 40, 44, "Hero", "#22c55e", [
    g({ kind: "start" }, [{ kind: "gravity", on: !0 }]),
    g({ kind: "keyHold", button: "left" }, [{ kind: "moveDir", dir: "left", speed: "medium" }]),
    g({ kind: "keyHold", button: "right" }, [{ kind: "moveDir", dir: "right", speed: "medium" }]),
    g({ kind: "keyPress", button: "a" }, [{ kind: "jump", strength: "medium" }, { kind: "playSound", sound: "jump" }]),
    // land on the ground and every platform
    g({ kind: "touching", target: "Ground" }, [{ kind: "land" }]),
    g({ kind: "touching", target: "P1" }, [{ kind: "land" }]),
    g({ kind: "touching", target: "P2" }, [{ kind: "land" }]),
    g({ kind: "touching", target: "P3" }, [{ kind: "land" }]),
    // collect coins, reach the flag to win, fall off to lose
    u("Coin1"),
    u("Coin2"),
    u("Coin3"),
    g({ kind: "hit", target: "Goal" }, [{ kind: "playSound", sound: "win" }, { kind: "win", message: "YOU WIN!" }]),
    g({ kind: "leaveScreen" }, [{ kind: "playSound", sound: "lose" }, { kind: "gameOver", message: "FELL OFF!" }])
  ]);
  W(), x("elements", (h) => [...h, s, c, m, p, S, E, b, l, f]), x("selection", [f.id]), F([]), X();
}
let re = 0;
const d = (e, i, n, r, a, o, s) => ({
  id: `bp-ex-${Date.now()}-${++re}`,
  type: e,
  x: i,
  y: n,
  width: r,
  height: a,
  tag: o,
  backgroundColor: s,
  fillStyle: "solid",
  strokeColor: "transparent",
  strokeWidth: 0,
  strokeStyle: "solid",
  opacity: 100,
  angle: 0,
  roughness: 0,
  renderStyle: "architectural",
  locked: !1,
  layerId: v.activeLayerId || "default-layer",
  seed: 1,
  roundness: null,
  behaviors: []
});
function H(e) {
  const i = [], n = [];
  return e.forEach((r, a) => {
    const o = 40 + a * 96, s = { id: it(), kind: "event", x: 40, y: o, trigger: r.trigger };
    i.push(s);
    let c = s.id;
    r.actions.forEach((m, p) => {
      const S = { id: it(), kind: "action", x: 280 + p * 210, y: o, action: m };
      i.push(S), n.push({ from: c, pin: "out", to: S.id }), c = S.id;
    });
  }), { nodes: i, edges: n };
}
function st(e, i, n) {
  W(), x("elements", (a) => [...a, ...e]), F([]);
  for (const [a, o] of Object.entries(i)) Yt(a, o);
  at("visual");
  const r = e.find((a) => a.tag === n);
  r && x("selection", [r.id]), X(), Wt(!0);
}
const rt = () => v.slides[v.activeSlideIndex] || v.slides[0];
function ce() {
  const e = rt(), i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 800, a = e ? e.dimensions.height : 600, o = n + a - 40, s = [
    d("rectangle", i, o, r, 40, "Ground", "#334155"),
    d("rectangle", i + 170, n + 430, 120, 20, "P1", "#64748b"),
    d("rectangle", i + 350, n + 320, 120, 20, "P2", "#64748b"),
    d("rectangle", i + 560, n + 380, 190, 20, "P3", "#64748b"),
    d("circle", i + 216, n + 372, 26, 26, "Coin1", "#fbbf24"),
    d("circle", i + 396, n + 262, 26, 26, "Coin2", "#fbbf24"),
    d("circle", i + 612, n + 322, 26, 26, "Coin3", "#fbbf24"),
    d("triangle", i + 700, n + 336, 34, 44, "Goal", "#ef4444"),
    d("rectangle", i + 40, n + 80, 40, 44, "Hero", "#22c55e")
  ], c = (p) => ({
    trigger: { kind: "hit", target: p },
    actions: [{ kind: "score", delta: 100 }, { kind: "destroy", target: p }, { kind: "playSound", sound: "coin" }]
  }), m = H([
    { trigger: { kind: "start" }, actions: [{ kind: "gravity", on: !0 }] },
    { trigger: { kind: "keyHold", button: "left" }, actions: [{ kind: "moveDir", dir: "left", speed: "medium" }] },
    { trigger: { kind: "keyHold", button: "right" }, actions: [{ kind: "moveDir", dir: "right", speed: "medium" }] },
    { trigger: { kind: "keyPress", button: "a" }, actions: [{ kind: "jump", strength: "medium" }, { kind: "playSound", sound: "jump" }] },
    { trigger: { kind: "touching", target: "Ground" }, actions: [{ kind: "land" }] },
    { trigger: { kind: "touching", target: "P1" }, actions: [{ kind: "land" }] },
    { trigger: { kind: "touching", target: "P2" }, actions: [{ kind: "land" }] },
    { trigger: { kind: "touching", target: "P3" }, actions: [{ kind: "land" }] },
    c("Coin1"),
    c("Coin2"),
    c("Coin3"),
    { trigger: { kind: "hit", target: "Goal" }, actions: [{ kind: "playSound", sound: "win" }, { kind: "win", message: "YOU WIN!" }] },
    { trigger: { kind: "leaveScreen" }, actions: [{ kind: "playSound", sound: "lose" }, { kind: "gameOver", message: "FELL OFF!" }] }
  ]);
  st(s, { Hero: m }, "Hero");
}
function de() {
  const e = rt(), i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 800, a = e ? e.dimensions.height : 600, o = 5, s = 2, c = 116, m = 30, p = 12, S = o * c + (o - 1) * p, E = i + (r - S) / 2, b = n + 70, l = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6"], u = [], f = [];
  for (let N = 0; N < s; N++) for (let A = 0; A < o; A++) {
    const _ = `Brick${N * o + A + 1}`;
    f.push(_), u.push(d("rectangle", E + A * (c + p), b + N * (m + p), c, m, _, l[A]));
  }
  const h = d("rectangle", i + r / 2 - 70, n + a - 40, 140, 18, "Paddle", "#111827"), P = d("circle", i + r / 2 - 9, n + a - 130, 18, 18, "Ball", "#e11d48"), L = [...u, h, P], V = (N) => ({
    trigger: { kind: "hit", target: N },
    actions: [{ kind: "bounce" }, { kind: "destroy", target: N }, { kind: "score", delta: 10 }, { kind: "changeVar", name: "bricks", delta: -1 }, { kind: "playSound", sound: "hit" }]
  }), j = H([
    { trigger: { kind: "start" }, actions: [{ kind: "glide", dir: "upRight", speed: "medium" }] },
    { trigger: { kind: "hit", target: "edge", edge: "top" }, actions: [{ kind: "bounce" }] },
    { trigger: { kind: "hit", target: "edge", edge: "left" }, actions: [{ kind: "bounce" }] },
    { trigger: { kind: "hit", target: "edge", edge: "right" }, actions: [{ kind: "bounce" }] },
    { trigger: { kind: "hit", target: "Paddle" }, actions: [{ kind: "bounce" }, { kind: "playSound", sound: "blip" }] },
    ...f.map(V),
    { trigger: { kind: "leaveScreen" }, actions: [{ kind: "playSound", sound: "lose" }, { kind: "gameOver", message: "GAME OVER" }] }
  ]), t = H([
    { trigger: { kind: "keyHold", button: "left" }, actions: [{ kind: "moveDir", dir: "left", speed: "fast" }] },
    { trigger: { kind: "keyHold", button: "right" }, actions: [{ kind: "moveDir", dir: "right", speed: "fast" }] }
  ]), D = H([
    { trigger: { kind: "start" }, actions: [{ kind: "setVar", name: "bricks", value: f.length }, { kind: "showVar", name: "bricks" }] },
    { trigger: { kind: "varReaches", name: "bricks", value: 0, compare: "atMost" }, actions: [{ kind: "playSound", sound: "win" }, { kind: "win", message: "YOU WIN!" }] }
  ]);
  st(L, { "": D, Ball: j, Paddle: t }, "Ball");
}
function St() {
  const e = [], i = [];
  let n = 0;
  return { nodes: e, edges: i, N: (o, s) => {
    const c = it();
    return e.push({ id: c, kind: o, x: 40 + n % 6 * 200, y: 40 + Math.floor(n / 6) * 130, ...s }), n++, c;
  }, E: (o, s, c, m) => i.push(m ? { from: o, pin: s, to: c, toPin: m } : { from: o, pin: s, to: c }) };
}
function le(e, i, n, r) {
  const a = i + r - 40, o = e + 150, s = a - 100, c = 10.5, m = 1600, p = ["Pig1", "Pig2", "Pig3"], S = ["Block1", "Block2", "Block3", "Block4"], E = 30, b = 48, l = e + n - 340, u = "#6d4c41", f = "#4e342e", h = o - 28, P = s - 49, L = o + 28, V = s - 49, j = [
    d("rectangle", e, i, n, r, "Sky", "#bfe9ff"),
    d("rectangle", e, a, n, i + r - a, "Ground", "#7cb342"),
    // Slingshot = a Y-fork: a centre trunk plus two angled prongs, with the bird in the crook.
    d("rectangle", o - 6, s, 12, a - s, "Post", u),
    { ...d("rectangle", o - 22, s - 52, 10, 60, "ForkL", u), angle: -0.42 },
    { ...d("rectangle", o + 12, s - 52, 10, 60, "ForkR", u), angle: 0.42 },
    // Elastic bands: each own graph re-fits it from a fork tip to the bird every tick (until
    // launch). Placed before the bird so it renders on top of them.
    d("rectangle", h, P, 6, 40, "Band1", f),
    d("rectangle", L, V, 6, 40, "Band2", f),
    d("circle", o - 20, s - 20, 40, 40, "Bird", "#e53935"),
    // A little 2×2 wall of wooden blocks guarding the pigs — smash through them.
    d("rectangle", l, a - b, E, b, "Block1", "#a1887f"),
    d("rectangle", l, a - b * 2, E, b, "Block2", "#8d6e63"),
    d("rectangle", l + E + 6, a - b, E, b, "Block3", "#8d6e63"),
    d("rectangle", l + E + 6, a - b * 2, E, b, "Block4", "#a1887f"),
    d("circle", e + n - 250, a - 46, 46, 46, "Pig1", "#5bbf3a"),
    d("circle", e + n - 160, a - 46, 46, 46, "Pig2", "#5bbf3a"),
    d("circle", e + n - 90, a - 130, 46, 46, "Pig3", "#5bbf3a")
  ], t = St(), D = t.N("literal", { dataValue: c }), N = t.N("literal", { dataValue: o }), A = t.N("literal", { dataValue: s }), _ = t.N("literal", { dataValue: 1 }), ct = t.N("pointer", { axis: "x" }), dt = t.N("pointer", { axis: "y" }), xt = t.N("pointer", { axis: "down" }), At = t.N("getVar", { varName: "aiming" }), $t = t.N("event", { trigger: { kind: "start" } }), lt = t.N("action", { action: { kind: "moveToXY", x: o, y: s } }), gt = t.N("action", { action: { kind: "setVar", name: "aiming", value: 0 } }), Ct = t.N("action", { action: { kind: "setVar", name: "launched", value: 0 } });
  t.E($t, "out", lt), t.E(lt, "out", gt), t.E(gt, "out", Ct);
  const Gt = t.N("event", { trigger: { kind: "tap" } }), _t = t.N("action", { action: { kind: "setVar", name: "aiming", value: 1 } });
  t.E(Gt, "out", _t);
  const Ot = t.N("event", { trigger: { kind: "tick" } }), U = t.N("compare", { op: "atLeast" });
  t.E(At, "val", U, "a"), t.E(_, "val", U, "b");
  const z = t.N("branch", { condition: { name: "aiming", compare: "atLeast", value: 1 } });
  t.E(U, "val", z, "cond");
  const q = t.N("compare", { op: "atLeast" });
  t.E(xt, "val", q, "a"), t.E(_, "val", q, "b");
  const M = t.N("branch", { condition: { name: "aiming", compare: "atLeast", value: 1 } });
  t.E(q, "val", M, "cond"), t.E(Ot, "out", z), t.E(z, "true", M);
  const J = t.N("action", { action: { kind: "moveToXY", x: 0, y: 0 } });
  t.E(ct, "val", J, "x"), t.E(dt, "val", J, "y"), t.E(M, "true", J);
  const K = t.N("math", { mathOp: "-" });
  t.E(N, "val", K, "a"), t.E(ct, "val", K, "b");
  const Q = t.N("math", { mathOp: "*" });
  t.E(K, "val", Q, "a"), t.E(D, "val", Q, "b");
  const Z = t.N("math", { mathOp: "-" });
  t.E(A, "val", Z, "a"), t.E(dt, "val", Z, "b");
  const tt = t.N("math", { mathOp: "*" });
  t.E(Z, "val", tt, "a"), t.E(D, "val", tt, "b");
  const I = t.N("action", { action: { kind: "setVelocity", vx: 0, vy: 0 } });
  t.E(Q, "val", I, "vx"), t.E(tt, "val", I, "vy");
  const ut = t.N("action", { action: { kind: "gravity", on: !0, strength: m } }), kt = t.N("action", { action: { kind: "setVar", name: "aiming", value: 0 } }), pt = t.N("action", { action: { kind: "setVar", name: "launched", value: 1 } }), Ht = t.N("action", { action: { kind: "playSound", sound: "powerup" } });
  t.E(M, "false", I), t.E(I, "out", ut), t.E(ut, "out", kt), t.E(kt, "out", pt), t.E(pt, "out", Ht);
  for (const $ of p) {
    const O = t.N("event", { trigger: { kind: "hit", target: $ } }), k = t.N("action", { action: { kind: "destroy", target: $ } }), C = t.N("action", { action: { kind: "score", delta: 1e3 } }), B = t.N("action", { action: { kind: "changeVar", name: "pigs", delta: -1 } }), R = t.N("action", { action: { kind: "playSound", sound: "explosion" } });
    t.E(O, "out", k), t.E(k, "out", C), t.E(C, "out", B), t.E(B, "out", R);
  }
  for (const $ of S) {
    const O = t.N("event", { trigger: { kind: "hit", target: $ } }), k = t.N("action", { action: { kind: "destroy", target: $ } }), C = t.N("action", { action: { kind: "score", delta: 250 } }), B = t.N("action", { action: { kind: "playSound", sound: "hit" } });
    t.E(O, "out", k), t.E(k, "out", C), t.E(C, "out", B);
  }
  const Lt = t.N("event", { trigger: { kind: "leaveScreen" } }), ht = t.N("action", { action: { kind: "setVelocity", vx: 0, vy: 0 } }), mt = t.N("action", { action: { kind: "gravity", on: !1 } }), ft = t.N("action", { action: { kind: "moveToXY", x: o, y: s } }), Vt = t.N("action", { action: { kind: "setVar", name: "launched", value: 0 } });
  t.E(Lt, "out", ht), t.E(ht, "out", mt), t.E(mt, "out", ft), t.E(ft, "out", Vt);
  const Dt = { nodes: t.nodes, edges: t.edges }, bt = ($, O) => {
    const k = St(), C = k.N("event", { trigger: { kind: "tick" } }), B = k.N("branch", { condition: { name: "launched", compare: "atMost", value: 0 } }), R = k.N("action", { action: { kind: "tether", ax: $, ay: O, target: "Bird" } }), It = k.N("action", { action: { kind: "show" } }), Rt = k.N("action", { action: { kind: "hide" } });
    return k.E(C, "out", B), k.E(B, "true", R), k.E(R, "out", It), k.E(B, "false", Rt), { nodes: k.nodes, edges: k.edges };
  }, Mt = H([
    { trigger: { kind: "start" }, actions: [{ kind: "setVar", name: "pigs", value: p.length }, { kind: "showVar", name: "pigs" }] },
    { trigger: { kind: "varReaches", name: "pigs", value: 0, compare: "atMost" }, actions: [{ kind: "playSound", sound: "win" }, { kind: "win", message: "POPPED 'EM ALL!" }] }
  ]);
  return {
    elements: j,
    blueprints: {
      "": Mt,
      Bird: Dt,
      Band1: bt(h, P),
      Band2: bt(L, V)
    }
  };
}
function ge() {
  const e = rt(), i = e ? e.spatialPosition.x : 0, n = e ? e.spatialPosition.y : 0, r = e ? e.dimensions.width : 1280, a = e ? e.dimensions.height : 720, { elements: o, blueprints: s } = le(i, n, r, a);
  st(o, s, "Bird");
}
var ue = /* @__PURE__ */ ot("<div class=ng-overlay><div role=dialog aria-modal=true class=ng-modal><div class=ng-header><h2>New Game</h2><button class=ng-close></button></div><p class=ng-lead>Pick a stage size and a starting point. You can switch views (Simple · Graph · Blueprint · Code) any time.</p><div class=ng-stage-row><span class=ng-stage-label>Stage</span><div class=ng-stage-chips></div></div><div class=ng-grid>"), ke = /* @__PURE__ */ ot("<button class=ng-stage-chip> <span class=ng-stage-dim>×"), pe = /* @__PURE__ */ ot("<button><span class=ng-card-icon></span><span class=ng-card-title></span><span class=ng-card-sub>");
const he = () => Bt.find((e) => e.id === "slingshot")?.script ?? "", me = () => Bt.find((e) => e.id === "flappy")?.script ?? "", Nt = (e) => {
  Jt(e), at("code"), Pt(!0);
}, wt = [{
  key: "landscape",
  label: "Landscape",
  w: 800,
  h: 600
}, {
  key: "wide",
  label: "Wide 16:9",
  w: 1280,
  h: 720
}, {
  key: "portrait",
  label: "Portrait",
  w: 540,
  h: 960
}, {
  key: "square",
  label: "Square",
  w: 720,
  h: 720
}], fe = [{
  key: "blank",
  title: "Blank Game",
  sub: "Start from scratch with the visual builder",
  icon: ee,
  after: () => Y(!0)
}, {
  key: "pong",
  title: "Pong",
  sub: "Classic paddle & ball starter",
  icon: et,
  after: () => {
    ae(), Y(!0);
  }
}, {
  key: "catch",
  title: "Catch the Stars",
  sub: "Move to catch falling things",
  icon: et,
  after: () => {
    oe(), Y(!0);
  }
}, {
  key: "platformer",
  title: "Platformer",
  sub: "Jump & run with gravity",
  icon: et,
  after: () => {
    se(), Y(!0);
  }
}, {
  key: "slingshot",
  title: "Slingshot",
  sub: "Angry-Birds-style — drag & fire (code)",
  icon: Zt,
  stage: {
    w: 1280,
    h: 720
  },
  after: () => Nt(he())
}, {
  key: "flappy",
  title: "Flappy",
  sub: "One-button flyer — tap to flap (code)",
  icon: te,
  stage: {
    w: 540,
    h: 960
  },
  after: () => Nt(me())
}, {
  key: "bp-platformer",
  title: "Platformer · Blueprint",
  sub: "The platformer, wired in the Blueprint editor",
  icon: nt,
  after: () => ce()
}, {
  key: "bp-breakout",
  title: "Breakout · Blueprint",
  sub: "Smash the bricks — Blueprint + variables",
  icon: nt,
  after: () => de()
}, {
  key: "bp-slingshot",
  title: "Slingshot · Blueprint",
  sub: "Drag & fire — Blueprint pointer + physics",
  icon: nt,
  stage: {
    w: 1280,
    h: 720
  },
  after: () => ge()
}, {
  key: "code",
  title: "Code (Advanced)",
  sub: "Hand-write the game script yourself",
  icon: ne,
  after: () => {
    at("code"), Pt(!0);
  }
}], Be = () => {
  Qt(Et, () => T(!1));
  const [e, i] = Ft(wt[0]), n = (r) => {
    T(!1);
    const a = r.stage ?? e();
    qt("game", {
      width: a.w,
      height: a.h
    }, r.after);
  };
  return G(zt, {
    get when() {
      return Et();
    },
    get children() {
      return G(Xt, {
        get children() {
          var r = ue(), a = r.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling, m = o.nextSibling, p = m.nextSibling, S = p.firstChild, E = S.nextSibling, b = p.nextSibling;
          return r.$$click = (l) => {
            l.target === l.currentTarget && T(!1);
          }, a.$$click = (l) => l.stopPropagation(), c.$$click = () => T(!1), w(c, G(jt, {
            size: 18
          })), w(E, G(vt, {
            each: wt,
            children: (l) => (() => {
              var u = ke(), f = u.firstChild, h = f.nextSibling, P = h.firstChild;
              return u.$$click = () => i(l), w(u, () => l.label, f), w(h, () => l.w, P), w(h, () => l.h, null), yt(() => u.classList.toggle("active", e().key === l.key)), u;
            })()
          })), w(b, G(vt, {
            each: fe,
            children: (l) => (() => {
              var u = pe(), f = u.firstChild, h = f.nextSibling, P = h.nextSibling;
              return u.$$click = () => n(l), w(f, G(l.icon, {
                size: 22
              })), w(h, () => l.title), w(P, () => l.sub), yt(() => Ut(u, `ng-card ng-${l.key}`)), u;
            })()
          })), r;
        }
      });
    }
  });
};
Kt(["click"]);
export {
  Be as default
};
