import { be as B, bf as _, bg as ut, bh as ft, s as $, bi as Z, bj as pt, bk as yt, bl as W, bm as dt, bn as ht, bo as gt, bp as xt, a$ as mt, bq as At, br as bt, bs as tt, bt as Et, bu as St, bv as F, bw as Mt, bx as rt } from "./index-BsW0ReB5.js";
const Dt = { in: 1, ft: 2, mm: 4, cm: 5, m: 6 }, at = 0.04, Ct = 0.71, ct = (t, n) => t.x * n.y - t.y * n.x, U = (t, n) => t.x * n.x + t.y * n.y, X = (t, n) => ({ x: t.x - n.x, y: t.y - n.y }), et = (t) => {
  const n = Math.hypot(t.x, t.y) || 1;
  return { x: t.x / n, y: t.y / n };
};
function nt(t, n, e) {
  const s = ut(t, n);
  if (Math.hypot(s.x, s.y) > 1e-9) return et(s);
  const r = 1e-3;
  return et(e ? X(B(t, n), B(t, n - r)) : X(B(t, n + r), B(t, n)));
}
const V = (t, n, e) => {
  const s = X(e, t);
  return Math.tan(Math.atan2(ct(n, s), U(n, s)) / 2);
};
function it(t, n, e) {
  const s = (1 - e * e) / (4 * e), r = { x: (t.x + n.x) / 2 - (n.y - t.y) * s, y: (t.y + n.y) / 2 + (n.x - t.x) * s };
  return { c: r, r: _(t, r) };
}
function K(t, n, e, s) {
  if (Math.abs(s) < 1e-6) {
    const o = X(e, n), a = U(o, o) || 1, u = Math.max(0, Math.min(1, U(X(t, n), o) / a));
    return _(t, { x: n.x + o.x * u, y: n.y + o.y * u });
  }
  const { c: r, r: l } = it(n, e, s);
  return Math.abs(_(t, r) - l);
}
function Tt(t, n, e, s) {
  const r = X(e, t), l = { x: n.x + s.x, y: n.y + s.y }, o = U(r, l), a = 2 * (1 - U(n, s)), u = U(r, r), p = a < 1e-12 ? u / (2 * o) : (-o + Math.sqrt(o * o + a * u)) / a;
  if (!Number.isFinite(p) || p <= 0) return null;
  const A = { x: (t.x + e.x + p * (n.x - s.x)) / 2, y: (t.y + e.y + p * (n.y - s.y)) / 2 }, y = V(t, n, A), S = -V(e, { x: -s.x, y: -s.y }, A);
  return Number.isFinite(y) && Number.isFinite(S) ? { m: A, b1: y, b2: S } : null;
}
function q(t, n, e, s, r, l) {
  const o = B(t, n), a = B(t, e), u = nt(t, n, !1), p = nt(t, e, !0);
  if (U(u, p) > -0.05) {
    const y = Tt(o, u, a, p);
    if (y) {
      let S = 0;
      for (let b = 1; b < 12; b++) {
        const h = B(t, n + (e - n) * b / 12);
        S = Math.max(S, Math.min(K(h, o, y.m, y.b1), K(h, y.m, a, y.b2)));
      }
      if (S <= s) {
        const b = V(o, u, a);
        Math.abs(b) > 1e-6 && K(y.m, o, a, b) < s / 10 && Math.sign(y.b1) === Math.sign(y.b2) ? l.push({ ...o, bulge: b }) : l.push({ ...o, bulge: y.b1 }, { ...y.m, bulge: y.b2 });
        return;
      }
    }
  }
  if (r <= 0 || _(o, a) < s / 10 && r < 8) {
    l.push({ ...o, bulge: 0 });
    return;
  }
  const A = (n + e) / 2;
  q(t, n, A, s, r - 1, l), q(t, A, e, s, r - 1, l);
}
function G(t) {
  if (t.line) return !0;
  const n = X(t.p3, t.p0), e = Math.hypot(n.x, n.y);
  if (e < 1e-9) return !1;
  const s = { x: n.x / e, y: n.y / e };
  return [t.p1, t.p2].every((r) => {
    const l = X(r, t.p0), o = U(l, s);
    return Math.abs(ct(s, l)) < 1e-6 && o > -1e-6 && o < e + 1e-6;
  });
}
function It(t, n = at) {
  const e = t.segs.filter((o) => !(_(o.p0, o.p3) < 1e-9 && G({ ...o, line: !0 }) && o.line)), s = [];
  if (!e.length) return { vertices: s, closed: !1 };
  for (const o of e)
    G(o) ? s.push({ x: o.p0.x, y: o.p0.y, bulge: 0 }) : q(o, 0, 1, n, 14, s);
  const r = e[e.length - 1].p3, l = _(r, e[0].p0) < 1e-6;
  return l || s.push({ x: r.x, y: r.y, bulge: 0 }), { vertices: s, closed: l || t.closed };
}
function Lt(t, n) {
  if (t.length < 2 || t.some((o) => Math.abs(o.bulge) < 1e-6)) return null;
  const e = t.reduce((o, a) => o + 4 * Math.atan(a.bulge), 0);
  if (Math.abs(Math.abs(e) - 2 * Math.PI) > 0.01) return null;
  const s = t.map((o, a) => it(o, t[(a + 1) % t.length], o.bulge)), r = { x: s.reduce((o, a) => o + a.c.x, 0) / s.length, y: s.reduce((o, a) => o + a.c.y, 0) / s.length }, l = s.reduce((o, a) => o + a.r, 0) / s.length;
  return s.every((o) => _(o.c, r) < n && Math.abs(o.r - l) < n) ? { c: r, r: l } : null;
}
const z = (() => {
  const t = [[0, 0, 0], [255, 0, 0], [255, 255, 0], [0, 255, 0], [0, 255, 255], [0, 0, 255], [255, 0, 255], [255, 255, 255], [128, 128, 128], [192, 192, 192]], n = [255, 165, 127, 76, 38];
  for (let e = 10; e < 250; e++) {
    const s = n[e % 10 >> 1], r = e % 2 ? s / 2 : 0, l = Math.floor(e / 10 - 1) / 4, o = 1 - Math.abs(l % 2 - 1), a = (y) => Math.floor(r + (s - r) * y), [u, p, A] = [[1, o, 0], [o, 1, 0], [0, 1, o], [0, o, 1], [o, 0, 1], [1, 0, o]][Math.floor(l) % 6];
    t.push([a(u), a(p), a(A)]);
  }
  for (const e of [51, 91, 132, 173, 214, 255]) t.push([e, e, e]);
  return t;
})();
function Nt(t) {
  const n = /^#?([0-9a-f]{6})/i.exec(t);
  if (!n) return 7;
  const e = parseInt(n[1], 16), s = [e >> 16, e >> 8 & 255, e & 255];
  if (Math.max(...s) < 40 || Math.min(...s) > 240) return 7;
  let r = 7, l = 1 / 0;
  for (let o = 1; o < z.length; o++) {
    const a = (z[o][0] - s[0]) ** 2 + (z[o][1] - s[1]) ** 2 + (z[o][2] - s[2]) ** 2;
    a < l && (l = a, r = o);
  }
  return r;
}
const J = (t) => Array.from(t).map((n) => {
  const e = n.codePointAt(0);
  return e < 32 ? " " : e < 127 ? n : e > 65535 ? "?" : `\\U+${e.toString(16).toUpperCase().padStart(4, "0")}`;
}).join(""), Ot = (t) => J(t.replace(/%%/g, "%%%%%%").replace(/\^/g, "^ ")), ot = (t) => J(t.replace(/[<>/\\":;?*|=`,]/g, "_").trim().slice(0, 80)) || "0", I = (t) => {
  const n = t.toFixed(6).replace(/\.?0+$/, "");
  return n === "-0" || n === "" ? "0" : n;
};
function kt(t, n) {
  const e = n.perPx, s = n.tolerance ?? at;
  let r = 1 / 0, l = 1 / 0, o = -1 / 0, a = -1 / 0;
  const u = (c, d) => {
    r = Math.min(r, c), o = Math.max(o, c), l = Math.min(l, d), a = Math.max(a, d);
  }, p = t.map((c) => c.kind === "text" ? (u(c.at.x, c.at.y), null) : c.contours.map((d) => {
    const { vertices: x, closed: g } = It(d, s);
    for (const E of d.segs) for (let k = 0; k <= 8; k++) {
      const Q = B(E, k / 8);
      u(Q.x, Q.y);
    }
    return { vertices: x, closed: g, circle: g ? Lt(x, s) : null };
  }));
  r === 1 / 0 && (r = l = o = a = 0);
  const A = (c) => I((c - r) * e), y = (c) => I((a - c) * e), S = (o - r) * e, b = (a - l) * e, h = [], i = (...c) => {
    for (let d = 0; d < c.length; d += 2) h.push(String(c[d]), String(c[d + 1]));
  };
  let P = 48;
  const O = () => (P++).toString(16).toUpperCase(), D = "1F", f = "1B", C = "C", M = "D", v = /* @__PURE__ */ new Map([["0", "0"]]);
  for (const c of t) {
    const d = ot(c.layer);
    v.has(d.toUpperCase()) || v.set(d.toUpperCase(), d);
  }
  const L = (c) => v.get(ot(c).toUpperCase()), N = (c, d) => i(0, c, 5, O(), 330, D, 100, "AcDbEntity", 8, L(d.layer), 62, Nt(d.color));
  t.forEach((c, d) => {
    if (c.kind === "text") {
      const x = Ot(c.text.replace(/\u00A0/g, " ")).trimEnd();
      if (!x.trim()) return;
      const g = (-c.angle * 180 / Math.PI % 360 + 360) % 360, E = c.align === "left" ? 0 : (c.width ?? 0) * (c.align === "center" ? 0.5 : 1);
      N("TEXT", c), i(100, "AcDbText", 10, A(c.at.x - Math.cos(c.angle) * E), 20, y(c.at.y - Math.sin(c.angle) * E), 30, 0, 40, I(c.size * Ct * e), 1, x, 50, I(g), 7, "Standard"), c.align !== "left" && i(72, c.align === "center" ? 1 : 2, 11, A(c.at.x), 21, y(c.at.y), 31, 0), i(100, "AcDbText");
      return;
    }
    if (c.kind === "hatch") {
      const x = p[d].filter((g) => g.vertices.length >= 2);
      if (!x.length || !c.families.length) return;
      N("HATCH", c), i(100, "AcDbHatch", 10, 0, 20, 0, 30, 0, 210, 0, 220, 0, 230, 1, 2, J(c.name.toUpperCase()), 70, 0, 71, 0, 91, x.length);
      for (const { vertices: g } of x) {
        i(92, 3, 72, 1, 73, 1, 93, g.length);
        for (const E of g) i(10, A(E.x), 20, y(E.y), 42, I(-E.bulge));
        i(97, 0);
      }
      i(75, 0, 76, 2, 52, 0, 41, 1, 77, 0, 78, c.families.length);
      for (const g of c.families)
        i(53, I((-Math.atan2(g.dy, g.dx) * 180 / Math.PI % 360 + 360) % 360), 43, A(g.x), 44, y(g.y), 45, I(g.sx * e), 46, I(-g.sy * e)), g.gap ? i(79, 2, 49, I(g.dash * e), 49, I(-g.gap * e)) : i(79, 0);
      i(98, 0);
      return;
    }
    for (const { vertices: x, closed: g, circle: E } of p[d])
      if (E)
        N("CIRCLE", c), i(100, "AcDbCircle", 10, A(E.c.x), 20, y(E.c.y), 30, 0, 40, I(E.r * e));
      else if (x.length === 2 && !g && !x[0].bulge)
        N("LINE", c), i(100, "AcDbLine", 10, A(x[0].x), 20, y(x[0].y), 30, 0, 11, A(x[1].x), 21, y(x[1].y), 31, 0);
      else if (x.length >= 2) {
        N("LWPOLYLINE", c), i(100, "AcDbPolyline", 90, x.length, 70, g ? 1 : 0, 43, 0);
        for (const k of x)
          i(10, A(k.x), 20, y(k.y)), Math.abs(k.bulge) > 1e-9 && i(42, I(-k.bulge));
      }
  });
  const w = h.splice(0), m = (c, d, x) => {
    i(0, "TABLE", 2, c, 5, d, 330, 0, 100, "AcDbSymbolTable", 70, x.length), x.forEach((g) => g()), i(0, "ENDTAB");
  }, T = (c, d, x, g, E, k = 0) => {
    i(0, c, c === "DIMSTYLE" ? 105 : 5, d, 330, x, 100, "AcDbSymbolTableRecord", 100, g, 2, E), c !== "BLOCK_RECORD" && i(70, k);
  };
  i(0, "SECTION", 2, "TABLES"), m("VPORT", "8", [() => {
    T("VPORT", "29", "8", "AcDbViewportTableRecord", "*Active"), i(
      10,
      0,
      20,
      0,
      11,
      1,
      21,
      1,
      12,
      I(S / 2),
      22,
      I(b / 2),
      13,
      0,
      23,
      0,
      14,
      1,
      24,
      1,
      15,
      1,
      25,
      1,
      16,
      0,
      26,
      0,
      36,
      1,
      17,
      0,
      27,
      0,
      37,
      0,
      40,
      I(Math.max(b, S / 1.6, 1e-3) * 1.1),
      41,
      1.6,
      42,
      50,
      43,
      0,
      44,
      0,
      50,
      0,
      51,
      0,
      71,
      0,
      72,
      100,
      73,
      1,
      74,
      3,
      75,
      0,
      76,
      0,
      77,
      0,
      78,
      0
    );
  }]), m("LTYPE", "5", ["ByBlock", "ByLayer", "Continuous"].map((c, d) => () => {
    T("LTYPE", ["14", "15", "16"][d], "5", "AcDbLinetypeTableRecord", c), i(3, c === "Continuous" ? "Solid line" : "", 72, 65, 73, 0, 40, 0);
  })), m("LAYER", "2", [...v.values()].map((c, d) => () => {
    T("LAYER", d ? O() : "10", "2", "AcDbLayerTableRecord", c), i(62, 7, 6, "Continuous", 390, "F");
  })), m("STYLE", "3", [() => {
    T("STYLE", "11", "3", "AcDbTextStyleTableRecord", "Standard"), i(40, 0, 41, 1, 50, 0, 71, 0, 42, 2.5, 3, "arial.ttf", 4, "");
  }]), m("VIEW", "6", []), m("UCS", "7", []), m("APPID", "9", [() => T("APPID", "12", "9", "AcDbRegAppTableRecord", "ACAD")]), i(0, "TABLE", 2, "DIMSTYLE", 5, "A", 330, 0, 100, "AcDbSymbolTable", 70, 1, 100, "AcDbDimStyleTable"), T("DIMSTYLE", "27", "A", "AcDbDimStyleTableRecord", "Standard"), i(0, "ENDTAB"), m("BLOCK_RECORD", "1", [
    () => {
      T("BLOCK_RECORD", D, "1", "AcDbBlockTableRecord", "*Model_Space"), i(340, "22");
    },
    () => {
      T("BLOCK_RECORD", f, "1", "AcDbBlockTableRecord", "*Paper_Space"), i(340, "1E");
    }
  ]), i(0, "ENDSEC"), i(0, "SECTION", 2, "BLOCKS");
  for (const [c, d, x, g, E] of [[D, "*Model_Space", "20", "21", 0], [f, "*Paper_Space", "1C", "1D", 1]]) {
    const k = E ? [67, 1] : [];
    i(0, "BLOCK", 5, x, 330, c, 100, "AcDbEntity", ...k, 8, 0, 100, "AcDbBlockBegin", 2, d, 70, 0, 10, 0, 20, 0, 30, 0, 3, d, 1, ""), i(0, "ENDBLK", 5, g, 330, c, 100, "AcDbEntity", ...k, 8, 0, 100, "AcDbBlockEnd");
  }
  i(0, "ENDSEC"), i(0, "SECTION", 2, "ENTITIES");
  for (const c of w) h.push(c);
  i(0, "ENDSEC"), i(0, "SECTION", 2, "OBJECTS");
  const Y = (c, d, x) => i(0, "DICTIONARY", 5, c, 330, d, 100, "AcDbDictionary", 281, 1, ...x.flatMap(([g, E]) => [3, g, 350, E]));
  Y(C, "0", [["ACAD_GROUP", M], ["ACAD_LAYOUT", "1A"], ["ACAD_PLOTSTYLENAME", "E"]]), Y(M, C, []), Y("1A", C, [["Layout1", "1E"], ["Model", "22"]]), i(0, "ACDBDICTIONARYWDFLT", 5, "E", 330, C, 100, "AcDbDictionary", 281, 1, 3, "Normal", 350, "F", 100, "AcDbDictionaryWithDefault", 340, "F"), i(0, "ACDBPLACEHOLDER", 5, "F", 330, "E");
  for (const [c, d, x, g, E] of [["1E", "Layout1", 1, f, 688], ["22", "Model", 0, D, 1712]])
    i(
      0,
      "LAYOUT",
      5,
      c,
      330,
      "1A",
      100,
      "AcDbPlotSettings",
      1,
      "",
      2,
      "none_device",
      4,
      "",
      6,
      "",
      40,
      0,
      41,
      0,
      42,
      0,
      43,
      0,
      44,
      0,
      45,
      0,
      46,
      0,
      47,
      0,
      48,
      0,
      49,
      0,
      140,
      0,
      141,
      0,
      142,
      1,
      143,
      1,
      70,
      E,
      72,
      0,
      73,
      0,
      74,
      5,
      7,
      "",
      75,
      16,
      147,
      1,
      148,
      0,
      149,
      0,
      100,
      "AcDbLayout",
      1,
      d,
      70,
      1,
      71,
      x,
      10,
      0,
      20,
      0,
      11,
      12,
      21,
      9,
      12,
      0,
      22,
      0,
      32,
      0,
      14,
      0,
      24,
      0,
      34,
      0,
      15,
      I(S),
      25,
      I(b),
      35,
      0,
      146,
      0,
      13,
      0,
      23,
      0,
      33,
      0,
      16,
      1,
      26,
      0,
      36,
      0,
      17,
      0,
      27,
      1,
      37,
      0,
      76,
      0,
      330,
      g
    );
  i(0, "ENDSEC", 0, "EOF");
  const R = h.splice(0);
  return i(
    0,
    "SECTION",
    2,
    "HEADER",
    9,
    "$ACADVER",
    1,
    "AC1015",
    9,
    "$DWGCODEPAGE",
    3,
    "ANSI_1252",
    9,
    "$INSUNITS",
    70,
    Dt[n.unit],
    9,
    "$MEASUREMENT",
    70,
    n.unit === "in" || n.unit === "ft" ? 0 : 1,
    9,
    "$EXTMIN",
    10,
    0,
    20,
    0,
    30,
    0,
    9,
    "$EXTMAX",
    10,
    I(S),
    20,
    I(b),
    30,
    0,
    9,
    "$HANDSEED",
    5,
    O(),
    0,
    "ENDSEC",
    0,
    "SECTION",
    2,
    "CLASSES",
    0,
    "ENDSEC"
  ), h.concat(R).join(`\r
`) + `\r
`;
}
const vt = /* @__PURE__ */ new Set(["fineliner", "inkbrush", "marker", "ink", "freedraw", "highlighter"]), wt = /* @__PURE__ */ new Set(["defs", "style", "title", "desc", "clippath", "mask", "filter", "metadata"]), Rt = "Dimensions", Pt = "Hatching", Yt = (t) => ({
  ...t,
  renderStyle: "architectural",
  roughness: 0,
  fillStyle: t.fillStyle === "pattern" ? "pattern" : "solid",
  strokeStyle: "solid",
  strokeDashArray: void 0,
  patternFill: t.patternFill && { ...t.patternFill, background: void 0 },
  strokeAlign: "center",
  shadowEnabled: !1,
  glowEnabled: !1,
  featherRadius: 0,
  clipMaskId: null
}), Bt = () => {
  const t = mt();
  return t === "px" ? "mm" : t;
};
function H(t, n) {
  const e = t?.trim();
  if (!e || e === "none" || e === "transparent") return null;
  if (e.startsWith("url(") || !n) return "#000000";
  n.fillStyle = "#000000", n.fillStyle = e;
  const s = String(n.fillStyle);
  if (s.startsWith("#")) return s;
  const r = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(s);
  return r ? r[4] !== void 0 && +r[4] == 0 ? null : "#" + [r[1], r[2], r[3]].map((l) => Math.round(+l).toString(16).padStart(2, "0")).join("") : "#000000";
}
function Ft(t, n) {
  return Mt(t).map(({ anchors: e, closed: s }) => {
    const r = [], l = (o, a) => {
      const u = F(n, o.x, o.y), p = F(n, a.x, a.y);
      if (!(o.outX || o.outY || a.inX || a.inY)) {
        Math.hypot(u.x - p.x, u.y - p.y) > 1e-9 && r.push(rt(u, p, 0, 0));
        return;
      }
      r.push({
        p0: u,
        p1: F(n, o.x + (o.outX ?? 0), o.y + (o.outY ?? 0)),
        p2: F(n, a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)),
        p3: p,
        line: !1,
        op: 0,
        contour: 0
      });
    };
    for (let o = 0; o + 1 < e.length; o++) l(e[o], e[o + 1]);
    return s && l(e[e.length - 1], e[0]), { segs: r, closed: s };
  }).filter((e) => e.segs.length);
}
function Ut(t) {
  const n = (a) => `${Math.round(a.x * 100)},${Math.round(a.y * 100)}`, e = (a, u) => (G(a) ? [u[0], u[3]] : u).map(n).join(" "), s = t.segs.map((a) => e(a, [a.p0, a.p1, a.p2, a.p3])), r = [...t.segs].reverse().map((a) => e(a, [a.p3, a.p2, a.p1, a.p0])), [l, o] = [s.join("|"), r.join("|")];
  return l < o ? l : o;
}
function Xt(t, n) {
  if (t.segs.length !== 1 || !t.segs[0].line) return [t];
  const { p0: e, p3: s } = t.segs[0], r = { x: s.x - e.x, y: s.y - e.y };
  let l = 0, o = 1;
  for (const [u, p, A, y] of [[e.x, r.x, n.minX, n.maxX], [e.y, r.y, n.minY, n.maxY]]) {
    if (Math.abs(p) < 1e-9) {
      if (u < A || u > y) return [t];
      continue;
    }
    const S = (A - u) / p, b = (y - u) / p;
    l = Math.max(l, Math.min(S, b)), o = Math.min(o, Math.max(S, b));
  }
  if (l >= o) return [t];
  const a = (u) => ({ x: e.x + r.x * u, y: e.y + r.y * u });
  return [[0, l], [o, 1]].filter(([u, p]) => p - u > 1e-6).map(([u, p]) => ({ segs: [rt(a(u), a(p), 0, 0)], closed: !1 }));
}
const j = (t, n) => {
  for (let e = t; e; e = e.parentElement) {
    const s = e.getAttribute(n);
    if (s !== null) return s;
  }
  return null;
};
function st(t, n, e, s, r, l) {
  const o = /* @__PURE__ */ new Set();
  let a = 0;
  const u = t.querySelector("[data-yappy-backing]"), p = (h) => parseFloat(u.getAttribute(h)), A = u && { minX: p("x"), minY: p("y"), maxX: p("x") + p("width"), maxY: p("y") + p("height") }, y = l.length, S = (h, i, P) => {
    const O = h.querySelectorAll("tspan").length ? Array.from(h.querySelectorAll("tspan")) : [h];
    for (const D of O) {
      const f = D.textContent ?? "", C = H(tt(D, P).fill, r);
      if (!f.trim() || !C) continue;
      const M = parseFloat(D.getAttribute("x") ?? h.getAttribute("x") ?? "0") || 0, v = parseFloat(D.getAttribute("y") ?? h.getAttribute("y") ?? "0") || 0, L = parseFloat(j(D, "font-size") ?? "16") || 16, N = j(D, "text-anchor"), w = j(D, "dominant-baseline"), m = w === "central" || w === "middle" ? L * 0.35 : w === "hanging" ? L * 0.75 : 0, T = L * Math.hypot(i[2], i[3]);
      r && (r.font = `${T}px Arial, sans-serif`), l.push({
        kind: "text",
        layer: e,
        color: C,
        text: f,
        at: F(i, M, v + m),
        align: N === "middle" ? "center" : N === "end" ? "right" : "left",
        size: T,
        angle: Math.atan2(i[1], i[0]),
        width: r?.measureText(f.trimEnd()).width
      });
    }
  }, b = (h, i, P) => {
    const O = h.tagName.toLowerCase();
    if (wt.has(O) || h.hasAttribute("data-yappy-backing")) return;
    if (O === "image") {
      a++;
      return;
    }
    const D = At(i, bt(h.getAttribute("transform"))), f = tt(h, P);
    if (O === "text") {
      S(h, D, f);
      return;
    }
    if (!s) {
      const C = Ft(h, D).flatMap((m) => A ? Xt(m, A) : [m]), M = C.length ? (f.strokeWidth > 0 ? H(f.stroke, r) : null) ?? H(f.fill, r) : null, v = /^url\(["']?#(.+?)["']?\)$/.exec(f.fill ?? ""), L = v && C.length ? Et.get(t.closest("svg")?.querySelector(`[id="${CSS.escape(v[1])}"]`)) : void 0, N = L ? St(L).map((m) => {
        const T = F(D, m.x, m.y), Y = (x, g) => {
          const E = F(D, x, g), k = F(D, 0, 0);
          return { x: E.x - k.x, y: E.y - k.y };
        }, R = Y(m.dx, m.dy), c = Y(m.sx, m.sy), d = Math.hypot(R.x, R.y) / (Math.hypot(m.dx, m.dy) || 1);
        return { x: T.x, y: T.y, dx: R.x, dy: R.y, dash: m.dash * d, gap: m.gap * d, sx: c.x, sy: c.y };
      }) : [];
      L && N.length && l.push({ kind: "hatch", layer: Pt, color: H(L.color, r) ?? "#000000", name: L.type, contours: C, families: N });
      const w = M ? C.filter((m) => {
        const T = Ut(m);
        return !o.has(T) && !!o.add(T);
      }) : [];
      w.length && l.push({ kind: "path", layer: e, color: M, contours: w });
    }
    for (const C of Array.from(h.children)) b(C, D, f);
  };
  return b(t, n, { fill: "#000000", stroke: "none", strokeWidth: 1, opacity: 1 }), { drawn: l.length - y, images: a };
}
const lt = (t) => t.kind === "text";
function _t(t, n, e) {
  if (lt(t)) return { ...t, at: e(t.at), size: t.size * n, width: t.width === void 0 ? void 0 : t.width * n };
  const s = t.contours.map((r) => ({ ...r, segs: r.segs.map((l) => ({ ...l, p0: e(l.p0), p1: e(l.p1), p2: e(l.p2), p3: e(l.p3) })) }));
  return t.kind === "path" ? { ...t, contours: s } : { ...t, contours: s, families: t.families.map((r) => ({ ...e(r), dx: r.dx * n, dy: r.dy * n, dash: r.dash * n, gap: r.gap * n, sx: r.sx * n, sy: r.sy * n })) };
}
function $t(t, n) {
  const e = [], s = [...t.keys()].sort((o, a) => o - a), r = 80 * Math.max(...s.map(W)) / n;
  let l = 0;
  for (const o of s) {
    const a = t.get(o), u = W(o) / n, { spatialPosition: p, dimensions: A } = $.slides[o];
    let y = p.x, S = p.x + A.width;
    for (const h of a)
      for (const i of lt(h) ? [h.at] : h.contours.flatMap((P) => P.segs.flatMap((O) => [O.p0, O.p1, O.p2, O.p3])))
        y = Math.min(y, i.x), S = Math.max(S, i.x);
    const b = l;
    for (const h of a) e.push(_t(h, u, (i) => ({ x: b + (i.x - y) * u, y: (i.y - p.y) * u })));
    l += (S - y) * u + r;
  }
  return e;
}
function Ht(t = !1, n = {}) {
  const e = ft(t, { pages: n.pages, elementIds: !0, prepare: Yt });
  if (!e) return;
  const s = Array.from(e.svg.children).find((f) => f.tagName.toLowerCase() === "g"), r = new Map(e.elements.map((f) => [f.id, f])), l = new Map($.layers.map((f) => [f.id, f.name])), o = document.createElement("canvas").getContext("2d"), a = [1, 0, 0, 1, 0, 0], u = /* @__PURE__ */ new Map(), p = (f) => u.get(f) ?? u.set(f, []).get(f), A = (f) => {
    const C = $.dimensionAnnotations.find((L) => L.id === f), M = (L) => $.elements.find((N) => N.id === L), v = C && gt(C, M);
    return v ? Z(xt(C, v, M)) : $.activeSlideIndex;
  };
  let y = 0;
  for (const f of Array.from(s?.children ?? [])) {
    if (f.hasAttribute("data-yappy-page-bg")) continue;
    const C = f.matches("[data-yappy-id]") ? f : f.querySelector("[data-yappy-id]"), M = C ? r.get(C.getAttribute("data-yappy-id")) : void 0;
    if (!M) {
      f.hasAttribute("data-yappy-dimension") && st(f, a, Rt, !1, o, p(A(f.getAttribute("data-yappy-dimension"))));
      continue;
    }
    const v = l.get(M.layerId) ?? "0", L = p(Z(M)), N = vt.has(M.type), { drawn: w, images: m } = st(f, a, v, N || M.type === "text" || M.type === "richtext", o, L);
    if (!m && !N) continue;
    if (M.type === "image" || M.type === "video") {
      y++;
      continue;
    }
    if (w && !N) continue;
    let T = [];
    try {
      T = pt(M).filter((R) => R.length);
    } catch {
    }
    const Y = H(M.strokeColor, o) ?? H(M.backgroundColor, o);
    T.length && Y ? L.push({ kind: "path", layer: v, color: Y, contours: T.map((R) => ({ segs: R, closed: !1 })) }) : m && y++;
  }
  const S = n.unit ?? Bt(), b = [...u.keys()], h = b[0] === void 0 || b[0] < 0 ? yt() : W(b[0]), P = n.size !== "page" && b.some((f) => W(f) !== h) ? $t(u, h) : [...u.values()].flat(), O = dt(1, S, n.size === "page" ? 1 : h), D = $.elements.filter((f) => f.clipMaskId && r.has(f.id)).length;
  return { dxf: kt(P, { unit: S, perPx: O }), pictures: y, clipped: D };
}
async function Wt(t = !1, n = {}) {
  const e = Ht(t, n);
  return e && await ht(new Blob([e.dxf], { type: "image/vnd.dxf" }), "yappy_drawing.dxf", { description: "DXF drawing", accept: { "image/vnd.dxf": [".dxf"] } }), e;
}
export {
  Bt as defaultDxfUnit,
  Wt as exportToDxf,
  Ht as renderDxf
};
