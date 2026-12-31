import { be as P, bf as v, bg as ct, bh as it, s as H, bi as lt, bj as ut, bk as ft, bl as yt, a$ as pt, bm as ht, bn as gt, bo as G, bp as U, bq as dt, br as et } from "./index-mbnkNSbE.js";
const xt = { in: 1, ft: 2, mm: 4, cm: 5, m: 6 }, nt = 0.04, At = 0.71, rt = (t, n) => t.x * n.y - t.y * n.x, Y = (t, n) => t.x * n.x + t.y * n.y, B = (t, n) => ({ x: t.x - n.x, y: t.y - n.y }), J = (t) => {
  const n = Math.hypot(t.x, t.y) || 1;
  return { x: t.x / n, y: t.y / n };
};
function Q(t, n, e) {
  const o = ct(t, n);
  if (Math.hypot(o.x, o.y) > 1e-9) return J(o);
  const s = 1e-3;
  return J(e ? B(P(t, n), P(t, n - s)) : B(P(t, n + s), P(t, n)));
}
const j = (t, n, e) => {
  const o = B(e, t);
  return Math.tan(Math.atan2(rt(n, o), Y(n, o)) / 2);
};
function ot(t, n, e) {
  const o = (1 - e * e) / (4 * e), s = { x: (t.x + n.x) / 2 - (n.y - t.y) * o, y: (t.y + n.y) / 2 + (n.x - t.x) * o };
  return { c: s, r: v(t, s) };
}
function W(t, n, e, o) {
  if (Math.abs(o) < 1e-6) {
    const r = B(e, n), a = Y(r, r) || 1, u = Math.max(0, Math.min(1, Y(B(t, n), r) / a));
    return v(t, { x: n.x + r.x * u, y: n.y + r.y * u });
  }
  const { c: s, r: l } = ot(n, e, o);
  return Math.abs(v(t, s) - l);
}
function bt(t, n, e, o) {
  const s = B(e, t), l = { x: n.x + o.x, y: n.y + o.y }, r = Y(s, l), a = 2 * (1 - Y(n, o)), u = Y(s, s), y = a < 1e-12 ? u / (2 * r) : (-r + Math.sqrt(r * r + a * u)) / a;
  if (!Number.isFinite(y) || y <= 0) return null;
  const x = { x: (t.x + e.x + y * (n.x - o.x)) / 2, y: (t.y + e.y + y * (n.y - o.y)) / 2 }, h = j(t, n, x), A = -j(e, { x: -o.x, y: -o.y }, x);
  return Number.isFinite(h) && Number.isFinite(A) ? { m: x, b1: h, b2: A } : null;
}
function V(t, n, e, o, s, l) {
  const r = P(t, n), a = P(t, e), u = Q(t, n, !1), y = Q(t, e, !0);
  if (Y(u, y) > -0.05) {
    const h = bt(r, u, a, y);
    if (h) {
      let A = 0;
      for (let f = 1; f < 12; f++) {
        const g = P(t, n + (e - n) * f / 12);
        A = Math.max(A, Math.min(W(g, r, h.m, h.b1), W(g, h.m, a, h.b2)));
      }
      if (A <= o) {
        const f = j(r, u, a);
        Math.abs(f) > 1e-6 && W(h.m, r, a, f) < o / 10 && Math.sign(h.b1) === Math.sign(h.b2) ? l.push({ ...r, bulge: f }) : l.push({ ...r, bulge: h.b1 }, { ...h.m, bulge: h.b2 });
        return;
      }
    }
  }
  if (s <= 0 || v(r, a) < o / 10 && s < 8) {
    l.push({ ...r, bulge: 0 });
    return;
  }
  const x = (n + e) / 2;
  V(t, n, x, o, s - 1, l), V(t, x, e, o, s - 1, l);
}
function q(t) {
  if (t.line) return !0;
  const n = B(t.p3, t.p0), e = Math.hypot(n.x, n.y);
  if (e < 1e-9) return !1;
  const o = { x: n.x / e, y: n.y / e };
  return [t.p1, t.p2].every((s) => {
    const l = B(s, t.p0), r = Y(l, o);
    return Math.abs(rt(o, l)) < 1e-6 && r > -1e-6 && r < e + 1e-6;
  });
}
function Et(t, n = nt) {
  const e = t.segs.filter((r) => !(v(r.p0, r.p3) < 1e-9 && q({ ...r, line: !0 }) && r.line)), o = [];
  if (!e.length) return { vertices: o, closed: !1 };
  for (const r of e)
    q(r) ? o.push({ x: r.p0.x, y: r.p0.y, bulge: 0 }) : V(r, 0, 1, n, 14, o);
  const s = e[e.length - 1].p3, l = v(s, e[0].p0) < 1e-6;
  return l || o.push({ x: s.x, y: s.y, bulge: 0 }), { vertices: o, closed: l || t.closed };
}
function mt(t, n) {
  if (t.length < 2 || t.some((r) => Math.abs(r.bulge) < 1e-6)) return null;
  const e = t.reduce((r, a) => r + 4 * Math.atan(a.bulge), 0);
  if (Math.abs(Math.abs(e) - 2 * Math.PI) > 0.01) return null;
  const o = t.map((r, a) => ot(r, t[(a + 1) % t.length], r.bulge)), s = { x: o.reduce((r, a) => r + a.c.x, 0) / o.length, y: o.reduce((r, a) => r + a.c.y, 0) / o.length }, l = o.reduce((r, a) => r + a.r, 0) / o.length;
  return o.every((r) => v(r.c, s) < n && Math.abs(r.r - l) < n) ? { c: s, r: l } : null;
}
const X = (() => {
  const t = [[0, 0, 0], [255, 0, 0], [255, 255, 0], [0, 255, 0], [0, 255, 255], [0, 0, 255], [255, 0, 255], [255, 255, 255], [128, 128, 128], [192, 192, 192]], n = [255, 165, 127, 76, 38];
  for (let e = 10; e < 250; e++) {
    const o = n[e % 10 >> 1], s = e % 2 ? o / 2 : 0, l = Math.floor(e / 10 - 1) / 4, r = 1 - Math.abs(l % 2 - 1), a = (h) => Math.floor(s + (o - s) * h), [u, y, x] = [[1, r, 0], [r, 1, 0], [0, 1, r], [0, r, 1], [r, 0, 1], [1, 0, r]][Math.floor(l) % 6];
    t.push([a(u), a(y), a(x)]);
  }
  for (const e of [51, 91, 132, 173, 214, 255]) t.push([e, e, e]);
  return t;
})();
function Dt(t) {
  const n = /^#?([0-9a-f]{6})/i.exec(t);
  if (!n) return 7;
  const e = parseInt(n[1], 16), o = [e >> 16, e >> 8 & 255, e & 255];
  if (Math.max(...o) < 40 || Math.min(...o) > 240) return 7;
  let s = 7, l = 1 / 0;
  for (let r = 1; r < X.length; r++) {
    const a = (X[r][0] - o[0]) ** 2 + (X[r][1] - o[1]) ** 2 + (X[r][2] - o[2]) ** 2;
    a < l && (l = a, s = r);
  }
  return s;
}
const at = (t) => Array.from(t).map((n) => {
  const e = n.codePointAt(0);
  return e < 32 ? " " : e < 127 ? n : e > 65535 ? "?" : `\\U+${e.toString(16).toUpperCase().padStart(4, "0")}`;
}).join(""), St = (t) => at(t.replace(/%%/g, "%%%%%%").replace(/\^/g, "^ ")), Z = (t) => at(t.replace(/[<>/\\":;?*|=`,]/g, "_").trim().slice(0, 80)) || "0", I = (t) => {
  const n = t.toFixed(6).replace(/\.?0+$/, "");
  return n === "-0" || n === "" ? "0" : n;
};
function Mt(t, n) {
  const e = n.perPx, o = n.tolerance ?? nt;
  let s = 1 / 0, l = 1 / 0, r = -1 / 0, a = -1 / 0;
  const u = (c, p) => {
    s = Math.min(s, c), r = Math.max(r, c), l = Math.min(l, p), a = Math.max(a, p);
  }, y = t.map((c) => c.kind === "text" ? (u(c.at.x, c.at.y), null) : c.contours.map((p) => {
    const { vertices: d, closed: E } = Et(p, o);
    for (const m of p.segs) for (let T = 0; T <= 8; T++) {
      const z = P(m, T / 8);
      u(z.x, z.y);
    }
    return { vertices: d, closed: E, circle: E ? mt(d, o) : null };
  }));
  s === 1 / 0 && (s = l = r = a = 0);
  const x = (c) => I((c - s) * e), h = (c) => I((a - c) * e), A = (r - s) * e, f = (a - l) * e, g = [], i = (...c) => {
    for (let p = 0; p < c.length; p += 2) g.push(String(c[p]), String(c[p + 1]));
  };
  let w = 48;
  const M = () => (w++).toString(16).toUpperCase(), b = "1F", D = "1B", S = "C", N = "D", C = /* @__PURE__ */ new Map([["0", "0"]]);
  for (const c of t) {
    const p = Z(c.layer);
    C.has(p.toUpperCase()) || C.set(p.toUpperCase(), p);
  }
  const O = (c) => C.get(Z(c).toUpperCase()), k = (c, p) => i(0, c, 5, M(), 330, b, 100, "AcDbEntity", 8, O(p.layer), 62, Dt(p.color));
  t.forEach((c, p) => {
    if (c.kind === "text") {
      const d = St(c.text.replace(/\u00A0/g, " ")).trimEnd();
      if (!d.trim()) return;
      const E = (-c.angle * 180 / Math.PI % 360 + 360) % 360, m = c.align === "left" ? 0 : (c.width ?? 0) * (c.align === "center" ? 0.5 : 1);
      k("TEXT", c), i(100, "AcDbText", 10, x(c.at.x - Math.cos(c.angle) * m), 20, h(c.at.y - Math.sin(c.angle) * m), 30, 0, 40, I(c.size * At * e), 1, d, 50, I(E), 7, "Standard"), c.align !== "left" && i(72, c.align === "center" ? 1 : 2, 11, x(c.at.x), 21, h(c.at.y), 31, 0), i(100, "AcDbText");
      return;
    }
    for (const { vertices: d, closed: E, circle: m } of y[p])
      if (m)
        k("CIRCLE", c), i(100, "AcDbCircle", 10, x(m.c.x), 20, h(m.c.y), 30, 0, 40, I(m.r * e));
      else if (d.length === 2 && !E && !d[0].bulge)
        k("LINE", c), i(100, "AcDbLine", 10, x(d[0].x), 20, h(d[0].y), 30, 0, 11, x(d[1].x), 21, h(d[1].y), 31, 0);
      else if (d.length >= 2) {
        k("LWPOLYLINE", c), i(100, "AcDbPolyline", 90, d.length, 70, E ? 1 : 0, 43, 0);
        for (const T of d)
          i(10, x(T.x), 20, h(T.y)), Math.abs(T.bulge) > 1e-9 && i(42, I(-T.bulge));
      }
  });
  const F = g.splice(0), R = (c, p, d) => {
    i(0, "TABLE", 2, c, 5, p, 330, 0, 100, "AcDbSymbolTable", 70, d.length), d.forEach((E) => E()), i(0, "ENDTAB");
  }, L = (c, p, d, E, m, T = 0) => {
    i(0, c, c === "DIMSTYLE" ? 105 : 5, p, 330, d, 100, "AcDbSymbolTableRecord", 100, E, 2, m), c !== "BLOCK_RECORD" && i(70, T);
  };
  i(0, "SECTION", 2, "TABLES"), R("VPORT", "8", [() => {
    L("VPORT", "29", "8", "AcDbViewportTableRecord", "*Active"), i(
      10,
      0,
      20,
      0,
      11,
      1,
      21,
      1,
      12,
      I(A / 2),
      22,
      I(f / 2),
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
      I(Math.max(f, A / 1.6, 1e-3) * 1.1),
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
  }]), R("LTYPE", "5", ["ByBlock", "ByLayer", "Continuous"].map((c, p) => () => {
    L("LTYPE", ["14", "15", "16"][p], "5", "AcDbLinetypeTableRecord", c), i(3, c === "Continuous" ? "Solid line" : "", 72, 65, 73, 0, 40, 0);
  })), R("LAYER", "2", [...C.values()].map((c, p) => () => {
    L("LAYER", p ? M() : "10", "2", "AcDbLayerTableRecord", c), i(62, 7, 6, "Continuous", 390, "F");
  })), R("STYLE", "3", [() => {
    L("STYLE", "11", "3", "AcDbTextStyleTableRecord", "Standard"), i(40, 0, 41, 1, 50, 0, 71, 0, 42, 2.5, 3, "arial.ttf", 4, "");
  }]), R("VIEW", "6", []), R("UCS", "7", []), R("APPID", "9", [() => L("APPID", "12", "9", "AcDbRegAppTableRecord", "ACAD")]), i(0, "TABLE", 2, "DIMSTYLE", 5, "A", 330, 0, 100, "AcDbSymbolTable", 70, 1, 100, "AcDbDimStyleTable"), L("DIMSTYLE", "27", "A", "AcDbDimStyleTableRecord", "Standard"), i(0, "ENDTAB"), R("BLOCK_RECORD", "1", [
    () => {
      L("BLOCK_RECORD", b, "1", "AcDbBlockTableRecord", "*Model_Space"), i(340, "22");
    },
    () => {
      L("BLOCK_RECORD", D, "1", "AcDbBlockTableRecord", "*Paper_Space"), i(340, "1E");
    }
  ]), i(0, "ENDSEC"), i(0, "SECTION", 2, "BLOCKS");
  for (const [c, p, d, E, m] of [[b, "*Model_Space", "20", "21", 0], [D, "*Paper_Space", "1C", "1D", 1]]) {
    const T = m ? [67, 1] : [];
    i(0, "BLOCK", 5, d, 330, c, 100, "AcDbEntity", ...T, 8, 0, 100, "AcDbBlockBegin", 2, p, 70, 0, 10, 0, 20, 0, 30, 0, 3, p, 1, ""), i(0, "ENDBLK", 5, E, 330, c, 100, "AcDbEntity", ...T, 8, 0, 100, "AcDbBlockEnd");
  }
  i(0, "ENDSEC"), i(0, "SECTION", 2, "ENTITIES");
  for (const c of F) g.push(c);
  i(0, "ENDSEC"), i(0, "SECTION", 2, "OBJECTS");
  const $ = (c, p, d) => i(0, "DICTIONARY", 5, c, 330, p, 100, "AcDbDictionary", 281, 1, ...d.flatMap(([E, m]) => [3, E, 350, m]));
  $(S, "0", [["ACAD_GROUP", N], ["ACAD_LAYOUT", "1A"], ["ACAD_PLOTSTYLENAME", "E"]]), $(N, S, []), $("1A", S, [["Layout1", "1E"], ["Model", "22"]]), i(0, "ACDBDICTIONARYWDFLT", 5, "E", 330, S, 100, "AcDbDictionary", 281, 1, 3, "Normal", 350, "F", 100, "AcDbDictionaryWithDefault", 340, "F"), i(0, "ACDBPLACEHOLDER", 5, "F", 330, "E");
  for (const [c, p, d, E, m] of [["1E", "Layout1", 1, D, 688], ["22", "Model", 0, b, 1712]])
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
      m,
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
      p,
      70,
      1,
      71,
      d,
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
      I(A),
      25,
      I(f),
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
      E
    );
  i(0, "ENDSEC", 0, "EOF");
  const st = g.splice(0);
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
    xt[n.unit],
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
    I(A),
    20,
    I(f),
    30,
    0,
    9,
    "$HANDSEED",
    5,
    M(),
    0,
    "ENDSEC",
    0,
    "SECTION",
    2,
    "CLASSES",
    0,
    "ENDSEC"
  ), g.concat(st).join(`\r
`) + `\r
`;
}
const Ct = /* @__PURE__ */ new Set(["fineliner", "inkbrush", "marker", "ink", "freedraw", "highlighter"]), Tt = /* @__PURE__ */ new Set(["defs", "style", "title", "desc", "clippath", "mask", "filter", "metadata"]), It = "Dimensions", Lt = (t) => ({
  ...t,
  renderStyle: "architectural",
  roughness: 0,
  fillStyle: "solid",
  strokeStyle: "solid",
  strokeDashArray: void 0,
  strokeAlign: "center",
  shadowEnabled: !1,
  glowEnabled: !1,
  featherRadius: 0,
  clipMaskId: null
}), Nt = () => {
  const t = pt();
  return t === "px" ? "mm" : t;
};
function _(t, n) {
  const e = t?.trim();
  if (!e || e === "none" || e === "transparent") return null;
  if (e.startsWith("url(") || !n) return "#000000";
  n.fillStyle = "#000000", n.fillStyle = e;
  const o = String(n.fillStyle);
  if (o.startsWith("#")) return o;
  const s = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(o);
  return s ? s[4] !== void 0 && +s[4] == 0 ? null : "#" + [s[1], s[2], s[3]].map((l) => Math.round(+l).toString(16).padStart(2, "0")).join("") : "#000000";
}
function Ot(t, n) {
  return dt(t).map(({ anchors: e, closed: o }) => {
    const s = [], l = (r, a) => {
      const u = U(n, r.x, r.y), y = U(n, a.x, a.y);
      if (!(r.outX || r.outY || a.inX || a.inY)) {
        Math.hypot(u.x - y.x, u.y - y.y) > 1e-9 && s.push(et(u, y, 0, 0));
        return;
      }
      s.push({
        p0: u,
        p1: U(n, r.x + (r.outX ?? 0), r.y + (r.outY ?? 0)),
        p2: U(n, a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)),
        p3: y,
        line: !1,
        op: 0,
        contour: 0
      });
    };
    for (let r = 0; r + 1 < e.length; r++) l(e[r], e[r + 1]);
    return o && l(e[e.length - 1], e[0]), { segs: s, closed: o };
  }).filter((e) => e.segs.length);
}
function kt(t) {
  const n = (a) => `${Math.round(a.x * 100)},${Math.round(a.y * 100)}`, e = (a, u) => (q(a) ? [u[0], u[3]] : u).map(n).join(" "), o = t.segs.map((a) => e(a, [a.p0, a.p1, a.p2, a.p3])), s = [...t.segs].reverse().map((a) => e(a, [a.p3, a.p2, a.p1, a.p0])), [l, r] = [o.join("|"), s.join("|")];
  return l < r ? l : r;
}
function Rt(t, n) {
  if (t.segs.length !== 1 || !t.segs[0].line) return [t];
  const { p0: e, p3: o } = t.segs[0], s = { x: o.x - e.x, y: o.y - e.y };
  let l = 0, r = 1;
  for (const [u, y, x, h] of [[e.x, s.x, n.minX, n.maxX], [e.y, s.y, n.minY, n.maxY]]) {
    if (Math.abs(y) < 1e-9) {
      if (u < x || u > h) return [t];
      continue;
    }
    const A = (x - u) / y, f = (h - u) / y;
    l = Math.max(l, Math.min(A, f)), r = Math.min(r, Math.max(A, f));
  }
  if (l >= r) return [t];
  const a = (u) => ({ x: e.x + s.x * u, y: e.y + s.y * u });
  return [[0, l], [r, 1]].filter(([u, y]) => y - u > 1e-6).map(([u, y]) => ({ segs: [et(a(u), a(y), 0, 0)], closed: !1 }));
}
const K = (t, n) => {
  for (let e = t; e; e = e.parentElement) {
    const o = e.getAttribute(n);
    if (o !== null) return o;
  }
  return null;
};
function tt(t, n, e, o, s, l) {
  const r = /* @__PURE__ */ new Set();
  let a = 0;
  const u = t.querySelector("[data-yappy-backing]"), y = (g) => parseFloat(u.getAttribute(g)), x = u && { minX: y("x"), minY: y("y"), maxX: y("x") + y("width"), maxY: y("y") + y("height") }, h = l.length, A = (g, i, w) => {
    const M = g.querySelectorAll("tspan").length ? Array.from(g.querySelectorAll("tspan")) : [g];
    for (const b of M) {
      const D = b.textContent ?? "", S = _(G(b, w).fill, s);
      if (!D.trim() || !S) continue;
      const N = parseFloat(b.getAttribute("x") ?? g.getAttribute("x") ?? "0") || 0, C = parseFloat(b.getAttribute("y") ?? g.getAttribute("y") ?? "0") || 0, O = parseFloat(K(b, "font-size") ?? "16") || 16, k = K(b, "text-anchor"), F = K(b, "dominant-baseline"), R = F === "central" || F === "middle" ? O * 0.35 : F === "hanging" ? O * 0.75 : 0, L = O * Math.hypot(i[2], i[3]);
      s && (s.font = `${L}px Arial, sans-serif`), l.push({
        kind: "text",
        layer: e,
        color: S,
        text: D,
        at: U(i, N, C + R),
        align: k === "middle" ? "center" : k === "end" ? "right" : "left",
        size: L,
        angle: Math.atan2(i[1], i[0]),
        width: s?.measureText(D.trimEnd()).width
      });
    }
  }, f = (g, i, w) => {
    const M = g.tagName.toLowerCase();
    if (Tt.has(M) || g.hasAttribute("data-yappy-backing")) return;
    if (M === "image") {
      a++;
      return;
    }
    const b = ht(i, gt(g.getAttribute("transform"))), D = G(g, w);
    if (M === "text") {
      A(g, b, D);
      return;
    }
    if (!o) {
      const S = Ot(g, b).flatMap((O) => x ? Rt(O, x) : [O]), N = S.length ? (D.strokeWidth > 0 ? _(D.stroke, s) : null) ?? _(D.fill, s) : null, C = N ? S.filter((O) => {
        const k = kt(O);
        return !r.has(k) && !!r.add(k);
      }) : [];
      C.length && l.push({ kind: "path", layer: e, color: N, contours: C });
    }
    for (const S of Array.from(g.children)) f(S, b, D);
  };
  return f(t, n, { fill: "#000000", stroke: "none", strokeWidth: 1, opacity: 1 }), { drawn: l.length - h, images: a };
}
function wt(t = !1, n = {}) {
  const e = it(t, { pages: n.pages, elementIds: !0, prepare: Lt });
  if (!e) return;
  const o = Array.from(e.svg.children).find((f) => f.tagName.toLowerCase() === "g"), s = new Map(e.elements.map((f) => [f.id, f])), l = new Map(H.layers.map((f) => [f.id, f.name])), r = document.createElement("canvas").getContext("2d"), a = [1, 0, 0, 1, 0, 0], u = [];
  let y = 0;
  for (const f of Array.from(o?.children ?? [])) {
    if (f.hasAttribute("data-yappy-page-bg")) continue;
    const g = f.matches("[data-yappy-id]") ? f : f.querySelector("[data-yappy-id]"), i = g ? s.get(g.getAttribute("data-yappy-id")) : void 0;
    if (!i) {
      f.hasAttribute("data-yappy-dimension") && tt(f, a, It, !1, r, u);
      continue;
    }
    const w = l.get(i.layerId) ?? "0", M = Ct.has(i.type), { drawn: b, images: D } = tt(f, a, w, M || i.type === "text" || i.type === "richtext", r, u);
    if (!D && !M) continue;
    if (i.type === "image" || i.type === "video") {
      y++;
      continue;
    }
    if (b && !M) continue;
    let S = [];
    try {
      S = lt(i).filter((C) => C.length);
    } catch {
    }
    const N = _(i.strokeColor, r) ?? _(i.backgroundColor, r);
    S.length && N ? u.push({ kind: "path", layer: w, color: N, contours: S.map((C) => ({ segs: C, closed: !1 })) }) : D && y++;
  }
  const x = n.unit ?? Nt(), h = ut(1, x, n.size === "page" ? 1 : ft()), A = H.elements.filter((f) => f.clipMaskId && s.has(f.id)).length;
  return { dxf: Mt(u, { unit: x, perPx: h }), pictures: y, clipped: A };
}
async function Yt(t = !1, n = {}) {
  const e = wt(t, n);
  return e && await yt(new Blob([e.dxf], { type: "image/vnd.dxf" }), "yappy_drawing.dxf", { description: "DXF drawing", accept: { "image/vnd.dxf": [".dxf"] } }), e;
}
export {
  Nt as defaultDxfUnit,
  Yt as exportToDxf,
  wt as renderDxf
};
