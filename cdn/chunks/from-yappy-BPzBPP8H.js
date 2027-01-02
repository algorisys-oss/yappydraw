import { K as ct, L as O, M as St, N as $t, O as It, Q as Tt, R as Rt, S as zt, T as Lt, U as Pt, V as Ft, W as Et, X as Ot, Y as Xt, Z as Ht, _ as Dt, $ as Bt, a0 as Yt, a1 as nt, a2 as Wt, a3 as Ut, a4 as Nt, a5 as jt, a6 as Zt, a7 as Vt, a8 as Gt, a9 as dt, aa as ft, ab as _t, ac as qt, ad as Jt, ae as Kt, af as Qt, ag as tn, ah as nn, ai as en, aj as rn, ak as on, al as sn } from "./index-DWLrgdNT.js";
import { t as an } from "./anim-map-D7T1mIAM.js";
import { p as B, c as q, t as X, a as ln } from "./custgeom-CINZnUwd.js";
const Y = (t) => "#" + t.map((n) => n.toString(16).padStart(2, "0")).join("");
function cn(t) {
  const n = t.trim().toLowerCase(), e = n.match(/^#([0-9a-f]{8})$/);
  if (e) return parseInt(e[1].slice(6), 16) / 255;
  const r = n.match(/^#([0-9a-f]{4})$/);
  if (r) return parseInt(r[1][3] + r[1][3], 16) / 255;
  const o = n.match(/^(?:rgba?|hsla?)\(([^)]*)\)$/);
  if (o) {
    const c = o[1].split(/[\s,/]+/).filter(Boolean);
    if (c.length >= 4) return et(c[3]);
  }
  const i = n.match(/\/\s*([\d.]+%?)\s*\)$/);
  return i ? et(i[1]) : 1;
}
const et = (t) => {
  const n = t.endsWith("%") ? parseFloat(t) / 100 : parseFloat(t);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
};
function S(t, n = 1) {
  if (!t) return null;
  const e = O(t);
  if (!e) return null;
  const r = cn(t) * n;
  return r <= 0 ? null : r < 0.999 ? { hex: Y(e), alpha: r } : { hex: Y(e) };
}
const ut = (t) => St(t).split(",")[0].trim().replace(/^['"]|['"]$/g, "") || "Calibri", V = {
  hachure: "ltUpDiag",
  zigzag: "ltUpDiag",
  "zigzag-line": "ltUpDiag",
  dashed: "dashUpDiag",
  "cross-hatch": "diagCross",
  dots: "pct20"
};
function dn(t, n) {
  const e = t.fillStyle || "solid";
  if ((e === "linear" || e === "radial" || e === "conic") && (t.gradientStops?.length ?? 0) > 0) {
    const o = t.gradientStops.map((i) => ({ pos: Math.max(0, Math.min(1, i.offset)), color: S(i.color, n) ?? { hex: "#000000", alpha: 0 } }));
    return e === "linear" ? { kind: "linear", stops: o, angle: t.gradientDirection ?? 45, scaled: !0 } : { kind: "radial", stops: o };
  }
  const r = S(t.backgroundColor, n);
  return r ? V[e] ? { kind: "pattern", preset: V[e], color: r } : { kind: "solid", color: r } : { kind: "none" };
}
function ht(t) {
  if (t.strokeStyle === "dotted") return "sysDot";
  if (t.strokeStyle === "dashed") return "dash";
  if (Array.isArray(t.strokeDashArray) && t.strokeDashArray.length >= 2) {
    const [n] = t.strokeDashArray;
    return n <= (t.strokeWidth || 2) * 1.5 ? "sysDot" : "dash";
  }
}
function N(t, n, e = !1) {
  const r = S(t.strokeColor, n);
  if (!r || !(t.strokeWidth > 0)) return null;
  const o = t.strokeLineCap === "butt" ? "flat" : t.strokeLineCap === "square" ? "sq" : "rnd";
  return {
    width: t.strokeWidth,
    color: r,
    dash: ht(t),
    cap: e ? o : void 0,
    join: t.strokeLineJoin === "miter" ? "miter" : t.strokeLineJoin === "bevel" ? "bevel" : "round"
  };
}
function rt(t, n, e) {
  if (!t) return;
  const r = n / Math.max(e, 0.5), o = r <= 2.5 ? "sm" : r <= 4 ? "med" : "lg";
  return { type: t === "triangle" ? "triangle" : t === "dot" || t === "circle" ? "oval" : t === "diamond" || t === "diamondFilled" ? "diamond" : "arrow", size: o };
}
const J = (t, n) => t === "center" ? "ctr" : t === "right" ? "r" : t === "left" ? "l" : n, pt = (t) => t === "top" ? "t" : t === "bottom" ? "b" : "ctr";
function K(t, n) {
  return t.split(`
`).map((e) => ({ runs: e ? [{ text: e }] : [], align: n }));
}
function fn(t) {
  const n = { "lower-alpha": "alphaLc", "upper-alpha": "alphaUc", "lower-roman": "romanLc", "upper-roman": "romanUc" }[t.listNumberStyle ?? ""] ?? "arabic", e = { paren: "ParenR", parens: "ParenBoth", none: "Plain" }[t.listNumberSuffix ?? ""] ?? "Period";
  return n + e;
}
let E;
function un(t, n) {
  if (E === void 0 && (E = typeof document < "u" ? document.createElement("canvas").getContext("2d") : null), E)
    return E.font = n, E.measureText(t).width;
  const e = Number(/(\d+(?:\.\d+)?)px/.exec(n)?.[1] ?? 16);
  return t.length * e * 0.6;
}
function hn(t, n, e, r) {
  const o = t.listLevel || 0, i = { bullet: t.listType === "ordered" ? "num" : "char", level: o };
  if (i.bullet === "num") {
    const l = fn(t);
    l !== "arabicPeriod" && (i.numType = l), !(e && e.level === o && e.scheme === l && (t.listIndex || 1) === e.index + 1) && (t.listIndex || 1) > 1 && (i.startAt = t.listIndex);
  } else t.listMarker && t.listMarker !== "•" && (i.bulletChar = t.listMarker);
  if (t.listMarkerColor) {
    const l = S(t.listMarkerColor, n);
    l && (i.bulletColor = l);
  }
  t.listMarkerScale && t.listMarkerScale !== 1 && (i.bulletScale = t.listMarkerScale);
  const c = sn(t), d = r(t);
  return i.marL = d, i.indent = c - d, i;
}
function mt(t, n, e, r) {
  const o = [];
  let i = { runs: [], align: n }, c = !1, d = null;
  const l = nn(un, t, r), s = () => {
    o.push(i), i = { runs: [], align: n }, c = !1;
  };
  for (const a of t)
    String(a.text ?? "").split(`
`).forEach((p, h) => {
      if (h > 0 && s(), a.fontSize && !c && (i.endSize = a.fontSize), !p) return;
      c || (c = !0, a.paragraphSpaceBefore && (i.spaceBefore = a.paragraphSpaceBefore), a.paragraphAlign && (i.align = J(a.paragraphAlign, n ?? "l")), a.listType && a.listType !== "none" && Object.assign(i, hn(a, e, d, l)), d = i.bullet === "num" ? { level: i.level ?? 0, scheme: i.numType ?? "arabicPeriod", index: a.listIndex || 1 } : null);
      const u = { text: p };
      if (a.bold && (u.bold = !0), a.italic && (u.italic = !0), a.underline && (u.underline = !0), a.underline && a.underlineStyle && a.underlineStyle !== "single" && (u.underlineStyle = a.underlineStyle), a.highlight) {
        const x = S(a.highlight, e);
        x && (u.highlight = x);
      }
      if (a.strikethrough && (u.strike = !0), a.script && (u.script = a.script), a.color) {
        const x = S(a.color, e);
        x && (u.color = x);
      }
      a.fontSize && (u.size = a.fontSize), a.fontFamily && (u.font = ut(a.fontFamily)), i.runs.push(u);
    });
  return s(), o;
}
function Q(t, n, e) {
  const r = S(t.textColor || t.strokeColor || "#000000", n) ?? void 0;
  return {
    size: e,
    color: r,
    font: ut(t.fontFamily),
    bold: Zt(t.fontWeight) >= 600 ? !0 : void 0,
    italic: jt(t.fontStyle) === "italic" ? !0 : void 0,
    caps: t.allCaps ? !0 : void 0,
    smallCaps: t.smallCaps ? !0 : void 0
  };
}
const gt = (t) => en(t) / rn;
function pn(t, n) {
  const e = t.richText && t.richText.length > 0, r = J(t.textAlign, e ? "ctr" : "l"), o = e ? mt(t.richText, r, n, { fontSize: t.fontSize || 20, fontFamily: t.fontFamily || "sans-serif" }) : K(Vt(t), r), i = Gt(t);
  return o.forEach((c, d) => {
    i.firstLineIndent && !c.bullet && (c.indent = i.firstLineIndent), i.spaceAfter && d < o.length - 1 && (c.spaceAfter = i.spaceAfter);
  }), {
    paragraphs: o,
    anchor: pt(t.verticalAlign),
    insets: { l: 4, t: 4, r: 4, b: 4 },
    wrap: !t.autoResize,
    lineSpacing: gt(t),
    defaults: Q(t, n, t.fontSize || 20),
    ...t.textFit === "shrink" && !t.autoResize && { shrink: dt(ft(), t, "text") }
  };
}
function xt(t, n) {
  const e = t.richContainerText && t.richContainerText.length > 0;
  if (!e && !t.containerText) return;
  const r = J(t.textAlign, "ctr");
  return {
    paragraphs: e ? mt(t.richContainerText, r, n, { fontSize: t.fontSize || 28, fontFamily: t.fontFamily || "hand-drawn" }) : K(t.containerText, r),
    anchor: pt(t.verticalAlign),
    insets: { l: 10, t: 4, r: 10, b: 4 },
    wrap: !0,
    lineSpacing: gt(t),
    defaults: Q(t, n, t.fontSize || 16),
    ...t.textFit === "shrink" && { shrink: dt(ft(), t, "label") }
  };
}
function mn(t, n, e) {
  const r = [], o = Math.abs(n) / 2, i = Math.abs(e) / 2, c = (l, s, a) => {
    const f = X(B(l), o, i);
    if (f.length === 0) return;
    const p = s, h = { fill: p.noFill ? !1 : void 0, stroke: p.noStroke ? !1 : void 0 };
    if (a) {
      r.push({ cmds: f, ...h });
      return;
    }
    let u = [];
    for (const x of f)
      x.op === "M" && u.length && (r.push({ cmds: u, ...h }), u = []), u.push(x);
    u.length && r.push({ cmds: u, ...h });
  }, d = (l) => {
    const s = (a) => Math.round(a * 1e3) / 1e3;
    switch (l.type) {
      case "rect": {
        const a = Math.min(Math.abs(l.w), Math.abs(l.h)) / 2, [f, p, h, u] = (Array.isArray(l.r) ? l.r : [l.r || 0, l.r || 0, l.r || 0, l.r || 0]).map((M) => Math.max(0, Math.min(M || 0, a))), x = (M, C, R) => M ? ` A ${s(M)} ${s(M)} 0 0 1 ${s(C)} ${s(R)}` : "", { x: y, y: v } = l, m = l.w, w = l.h;
        c(`M ${y + f} ${v} H ${y + m - p}${x(p, y + m, v + p)} V ${v + w - h}${x(h, y + m - h, v + w)} H ${y + u}${x(u, y, v + w - u)} V ${v + f}${x(f, y + f, v)} Z`, l, !1);
        break;
      }
      case "ellipse":
        c(`M ${l.cx - l.rx} ${l.cy} A ${l.rx} ${l.ry} 0 1 0 ${l.cx + l.rx} ${l.cy} A ${l.rx} ${l.ry} 0 1 0 ${l.cx - l.rx} ${l.cy} Z`, l, !1);
        break;
      case "points":
        l.points.length >= 2 && c(`M ${l.points.map((a) => `${a.x} ${a.y}`).join(" L ")}${l.isClosed !== !1 ? " Z" : ""}`, l, !1);
        break;
      case "path":
        c(l.path, l, !!l.evenOdd);
        break;
      case "multi":
        l.shapes.forEach(d);
        break;
    }
  };
  return d(t), r;
}
function gn(t) {
  if (t.warp || t.points && t.points.length) return null;
  if (t.type === "circle") return { kind: "preset", prst: "ellipse" };
  if (t.type === "rectangle") {
    const [n, e, r, o] = _t(t);
    if (!n && !e && !r && !o) return { kind: "preset", prst: "rect" };
    if (qt(t) !== "round") return null;
    if (n === e && e === r && r === o) {
      const i = Math.min(Math.abs(t.width), Math.abs(t.height));
      return i > 0 ? { kind: "preset", prst: "roundRect", adj: { adj: Math.min(5e4, n / i * 1e5) } } : null;
    }
  }
  return null;
}
const xn = /* @__PURE__ */ new Set(["umlClass", "umlInterface", "qrCode", "video", "codeBlock"]), yn = /* @__PURE__ */ new Set(["fineliner", "inkbrush", "marker", "ink"]), kn = /* @__PURE__ */ new Set(["text", "richtext", "image", "line", "arrow"]);
function bn(t) {
  const n = t;
  if (xn.has(t.type) || t.clipMaskId || t.shadowEnabled || t.glowEnabled || (t.featherRadius ?? 0) > 0 || t.blendMode && t.blendMode !== "normal" || t.shearX || t.shearY || zt(t) || Lt(t) || Pt(t) || Ft(t) || t.appearance && (t.appearance.fills?.length ?? 0) + (t.appearance.strokes?.length ?? 0) > 0) return !0;
  const e = t.fillStyle;
  if (e === "image" || e === "mesh" || e === "freeform" || e === "pattern" || t.backgroundImage || t.curvedText || (t.type === "text" || t.type === "richtext") && (t.verticalText || (n.charTransforms?.length ?? 0) > 0)) return !0;
  if (t.type === "image") {
    if (t.warp || t.pixelEffect) return !0;
    const r = t;
    if ((r.filterBrightness ?? 100) !== 100 || (r.filterContrast ?? 100) !== 100 || (r.filterSaturate ?? 100) !== 100 || (r.filterBlur ?? 0) || (r.filterHueRotate ?? 0) || (r.filterInvert ?? 0) || (r.filterSepia ?? 0) || (r.filterGrayscale ?? 0)) return !0;
  }
  return !1;
}
function G(t) {
  const n = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(t);
  if (!n) return null;
  try {
    const e = n[2] ? atob(n[3]) : decodeURIComponent(n[3]), r = new Uint8Array(e.length);
    for (let o = 0; o < e.length; o++) r[o] = e.charCodeAt(o) & 255;
    return { bytes: r, mime: (n[1] || "").toLowerCase() };
  } catch {
    return null;
  }
}
function H(t) {
  if (!t) return null;
  const n = G(t);
  if (n && n.mime === "image/png") return { bytes: n.bytes, ext: "png" };
  if (n && (n.mime === "image/jpeg" || n.mime === "image/jpg")) return { bytes: n.bytes, ext: "jpeg" };
  if (n && n.mime === "image/gif") return { bytes: n.bytes, ext: "gif" };
  const e = ct(t);
  if (!e || !e.naturalWidth) return null;
  try {
    const r = document.createElement("canvas");
    r.width = e.naturalWidth, r.height = e.naturalHeight, r.getContext("2d").drawImage(e, 0, 0);
    const o = G(r.toDataURL("image/png"));
    return o ? { bytes: o.bytes, ext: "png" } : null;
  } catch {
    return null;
  }
}
const $ = (t) => t.name || t.type;
function F(t, n) {
  const e = Math.abs(t.width), r = Math.abs(t.height), o = Math.min(t.x, t.x + t.width) - n.ox, i = Math.min(t.y, t.y + t.height) - n.oy;
  return { x: o, y: i, w: e, h: r, rot: t.angle ? t.angle * 180 / Math.PI : void 0, flipH: !!t.flipX || void 0, flipV: !!t.flipY || void 0 };
}
function W(t, n, e) {
  const r = n.hooks.rasterize(t), o = r ? H(r.dataURL) : null;
  return !r || !o ? [] : (n.report.pictures++, [{ kind: "picture", id: n.nextId++, name: e, x: r.x - n.ox, y: r.y - n.oy, w: r.width, h: r.height, media: o }]);
}
function wn(t, n) {
  const e = H(t.dataURL);
  if (!e) return W([t], n, $(t));
  let r;
  if (t.crop) {
    const i = t.dataURL ? ct(t.dataURL) : null, c = i?.naturalWidth, d = i?.naturalHeight;
    if (c && d) {
      const l = t.crop;
      r = { l: l.x / c, t: l.y / d, r: 1 - (l.x + l.width) / c, b: 1 - (l.y + l.height) / d };
    }
  }
  const o = (t.opacity ?? 100) / 100;
  return n.report.native++, [{ kind: "picture", id: n.nextId++, name: $(t), ...F(t, n), media: e, crop: r, alpha: o < 1 ? o : void 0 }];
}
function vn(t, n, e, r) {
  const o = xt(t, r);
  if (!o) return [];
  const i = t.fontSize || 16, c = (t.containerText || "").split(`
`), d = Math.max(1, ...c.map((a) => a.length)), l = Math.max(40, d * i * 0.6 + 24), s = Math.max(i * 1.6, c.length * i * 1.25 + 8);
  return o.wrap = !1, o.anchor = "ctr", o.paragraphs.forEach((a) => {
    a.align = "ctr";
  }), [{
    kind: "shape",
    id: e.nextId++,
    name: `${$(t)} label`,
    textBox: !0,
    x: n.x - e.ox - l / 2,
    y: n.y - e.oy - s / 2,
    w: l,
    h: s,
    geom: { kind: "preset", prst: "rect" },
    fill: { kind: "none" },
    line: null,
    text: o
  }];
}
function Mn(t, n, e) {
  const r = t.x + t.w / 2, o = t.y + t.h / 2, i = (t.rot || 0) * Math.PI / 180, c = [[0, -t.h / 2], [-t.w / 2, 0], [0, t.h / 2], [t.w / 2, 0]], d = n.x - e.ox, l = n.y - e.oy;
  for (let s = 0; s < 4; s++) {
    let [a, f] = c[s];
    t.flipH && (a = -a), t.flipV && (f = -f);
    const p = r + a * Math.cos(i) - f * Math.sin(i), h = o + a * Math.sin(i) + f * Math.cos(i);
    if (Math.hypot(p - d, h - l) <= 2) return s;
  }
  return -1;
}
function Cn(t, n, e) {
  const r = e.x - n.x, o = e.y - n.y, i = Math.hypot(r, o);
  if (!(i > 0)) return !1;
  const c = (s, a) => Math.abs((s - n.x) * o - (a - n.y) * r) / i, d = (s, a) => ((s - n.x) * r + (a - n.y) * o) / (i * i), l = (s, a) => c(s, a) <= 0.5 && d(s, a) >= -0.01 && d(s, a) <= 1.01;
  return t.every((s) => s.op === "Z" ? !1 : s.op === "C" ? l(s.x1, s.y1) && l(s.x2, s.y2) && l(s.x, s.y) : l(s.x, s.y));
}
function An(t, n) {
  const e = (t.opacity ?? 100) / 100, r = N(t, e, !0), o = Yt(t), i = [];
  if (r) {
    const c = t.type === "arrow", d = c ? t.startArrowhead : null, l = c ? t.endArrowhead || (t.startArrowhead ? null : "arrow") : null, s = { ...r, head: rt(d, nt(t, "start"), t.strokeWidth), tail: rt(l, nt(t, "end"), t.strokeWidth) };
    if (!o.d || Cn(B(o.d), o.start, o.end)) {
      const { start: a, end: f } = o, p = {
        kind: "connector",
        id: n.nextId++,
        name: $(t),
        x: Math.min(a.x, f.x) - n.ox,
        y: Math.min(a.y, f.y) - n.oy,
        w: Math.abs(f.x - a.x),
        h: Math.abs(f.y - a.y),
        flipH: f.x < a.x || void 0,
        flipV: f.y < a.y || void 0,
        geom: { kind: "preset", prst: "straightConnector1" },
        line: s
      }, h = (u, x) => {
        const y = u?.elementId ? n.ids.get(u.elementId) : void 0;
        if (!y) return;
        const v = Mn(y.item, x, n);
        return v >= 0 ? { id: y.id, idx: v } : void 0;
      };
      n.glue.push(() => {
        p.start = h(t.startBinding, a), p.end = h(t.endBinding, f);
      }), i.push(p);
    } else {
      const a = B(o.d), f = q(a);
      if (f) {
        const p = Math.max(f.maxX - f.minX, 0.01), h = Math.max(f.maxY - f.minY, 0.01);
        i.push({
          kind: "shape",
          id: n.nextId++,
          name: $(t),
          x: f.minX - n.ox,
          y: f.minY - n.oy,
          w: p,
          h,
          geom: { kind: "custom", paths: [{ cmds: X(a, -f.minX, -f.minY), fill: !1 }] },
          fill: { kind: "none" },
          line: s
        });
      }
    }
    n.report.native++;
  }
  return i.push(...vn(t, o.mid, n, e)), i;
}
function Sn(t, n) {
  const e = (t.opacity ?? 100) / 100, r = Wt(t.points), o = N(t, e, !0);
  if (r.length < 2 || !o) return [];
  o.cap = "rnd", o.join = "round";
  const i = r.map((p) => p.x), c = r.map((p) => p.y), d = Math.min(...i), l = Math.min(...c), s = Math.max(Math.max(...i) - d, 0.01), a = Math.max(Math.max(...c) - l, 0.01), f = r.map((p, h) => ({ op: h ? "L" : "M", x: p.x - d, y: p.y - l }));
  return n.report.native++, [{
    kind: "shape",
    id: n.nextId++,
    name: $(t),
    x: t.x + d - n.ox,
    y: t.y + l - n.oy,
    w: s,
    h: a,
    rot: t.angle ? t.angle * 180 / Math.PI : void 0,
    geom: { kind: "custom", paths: [{ cmds: f, fill: !1 }] },
    fill: { kind: "none" },
    line: o
  }];
}
function $n(t, n) {
  const e = (t.opacity ?? 100) / 100;
  if (!(Bt(t) || t.richText && t.richText.length > 0)) return [];
  n.report.native++;
  const o = S(t.backgroundColor, e);
  return [{
    kind: "shape",
    id: n.nextId++,
    name: $(t),
    ...F(t, n),
    textBox: !0,
    geom: { kind: "preset", prst: "rect" },
    fill: o ? { kind: "solid", color: o } : { kind: "none" },
    line: null,
    text: pn(t, e)
  }];
}
const In = (t) => {
  const n = t && /matrix\(([^)]+)\)/.exec(t), e = n ? n[1].split(/[\s,]+/).map(Number) : [];
  return e.length === 6 && e.every(Number.isFinite) ? e : [1, 0, 0, 1, 0, 0];
}, ot = (t, n, e) => ({ x: t[0] * n + t[2] * e + t[4], y: t[1] * n + t[3] * e + t[5] });
function Tn(t) {
  const n = on.generator(), e = (o) => {
    for (const i of n.toPaths(o))
      t.save(), i.fill && i.fill !== "none" && (!i.stroke || i.stroke === "none") ? (t.fillStyle = i.fill, t.fillPath(i.d)) : i.stroke && i.stroke !== "none" && i.strokeWidth > 0 && (t.strokeStyle = i.stroke, t.lineWidth = i.strokeWidth, t.strokePath(i.d)), t.restore();
    return o;
  }, r = { generator: n, draw: e, getDefaultOptions: () => n.defaultOptions };
  for (const o of ["line", "rectangle", "ellipse", "circle", "linearPath", "polygon", "arc", "curve", "path"])
    r[o] = (...i) => e(n[o](...i));
  return r;
}
function Rn(t) {
  const n = t.fillStyle, e = {
    ...t,
    renderStyle: "architectural",
    roughness: 0,
    angle: 0,
    flipX: !1,
    flipY: !1,
    opacity: 100,
    containerText: void 0,
    richContainerText: void 0,
    // Hatching is re-created as a pattern fill on the body; recording it would be hundreds of lines.
    fillStyle: V[n] ? "solid" : t.fillStyle
  }, r = new Jt();
  try {
    const s = document.createElement("canvas");
    Kt(Tn(r), s.getContext("2d"), e, !1, 1, r);
  } catch {
    return null;
  }
  if (r.failed) return null;
  const o = /* @__PURE__ */ new Map();
  for (const s of Array.from(r.defs.children)) s.id && o.set(s.id, s);
  const i = (s, a) => {
    const f = o.get(s.replace(/^url\(#|\)$/g, ""));
    if (!f) return null;
    const p = Array.from(f.children).map((h) => ({ pos: +(h.getAttribute("offset") || 0), color: S(h.getAttribute("stop-color")) ?? { hex: "#000000", alpha: 0 } }));
    if (!p.length) return null;
    if (f.tagName.toLowerCase() === "lineargradient") {
      const h = ot(a, +f.getAttribute("x1"), +f.getAttribute("y1")), u = ot(a, +f.getAttribute("x2"), +f.getAttribute("y2"));
      return { kind: "linear", x1: h.x, y1: h.y, x2: u.x, y2: u.y, stops: p };
    }
    return { kind: "radial", x1: 0, y1: 0, x2: 0, y2: 0, stops: p };
  }, c = [];
  let d = "ok";
  const l = (s) => {
    for (const a of Array.from(s.children)) {
      if (d !== "ok") return;
      const f = a.tagName.toLowerCase();
      if (f === "g") {
        if (a.getAttribute("clip-path")) {
          d = "picture";
          return;
        }
        l(a);
        continue;
      }
      if (f === "text" || f === "image") {
        d = "picture";
        return;
      }
      let p = null;
      if (f === "path") p = a.getAttribute("d");
      else if (f === "rect") {
        const M = +a.getAttribute("x"), C = +a.getAttribute("y"), R = +a.getAttribute("width"), I = +a.getAttribute("height");
        p = `M ${M} ${C} L ${M + R} ${C} L ${M + R} ${C + I} L ${M} ${C + I} Z`;
      } else {
        d = "fail";
        return;
      }
      const h = In(a.getAttribute("transform")), u = ln(B(p || ""), h);
      if (!u.length) continue;
      const x = a.getAttribute("fill"), y = a.getAttribute("stroke"), v = !!x && x.startsWith("url("), m = +(a.getAttribute("fill-opacity") ?? 1), w = +(a.getAttribute("stroke-opacity") ?? 1);
      c.push({
        cmds: u,
        fill: x && x !== "none" && !v ? x : null,
        grad: v ? i(x, h) : null,
        stroke: y && y !== "none" ? y : null,
        fillAlpha: Number.isFinite(m) ? m : 1,
        strokeAlpha: Number.isFinite(w) ? w : 1,
        width: +(a.getAttribute("stroke-width") || 1) * Math.sqrt(Math.abs(h[0] * h[3] - h[1] * h[2])),
        dash: !!a.getAttribute("stroke-dasharray"),
        evenOdd: a.getAttribute("fill-rule") === "evenodd"
      });
    }
  };
  return l(r.root), d === "ok" ? c : d === "picture" ? "picture" : null;
}
const it = (t, n) => {
  if (!t || !n) return !1;
  const e = O(t), r = O(n);
  return !!e && !!r && e[0] === r[0] && e[1] === r[1] && e[2] === r[2];
};
function zn(t, n, e) {
  const r = t.stops.map((u) => ({ pos: u.pos, color: e < 1 ? { ...u.color, alpha: (u.color.alpha ?? 1) * e } : u.color }));
  if (t.kind === "radial") return { kind: "radial", stops: r };
  const o = t.x2 - t.x1, i = t.y2 - t.y1, c = Math.hypot(o, i);
  if (!(c > 0)) return { kind: "solid", color: r[r.length - 1].color };
  const d = o / c, l = i / c, s = (n.minX + n.maxX) / 2, a = (n.minY + n.maxY) / 2, f = (Math.abs((n.maxX - n.minX) * d) + Math.abs((n.maxY - n.minY) * l)) / 2;
  if (!(f > 0)) return { kind: "solid", color: r[0].color };
  const p = (u) => ((t.x1 + o * u - s) * d + (t.y1 + i * u - a) * l + f) / (2 * f), h = [...r].sort((u, x) => u.pos - x.pos).map((u) => ({ pos: p(u.pos), color: u.color }));
  return { kind: "linear", angle: Math.atan2(i, o) * 180 / Math.PI, stops: yt(h) };
}
function yt(t) {
  if (t.length < 2) return t.map((e) => ({ ...e, pos: Math.max(0, Math.min(1, e.pos)) }));
  const n = (e) => {
    if (e <= t[0].pos) return t[0].color;
    for (let r = 1; r < t.length; r++) {
      const o = t[r - 1], i = t[r];
      if (e <= i.pos) return Yn(o.color, i.color, i.pos > o.pos ? (e - o.pos) / (i.pos - o.pos) : 0);
    }
    return t[t.length - 1].color;
  };
  return [{ pos: 0, color: n(0) }, ...t.filter((e) => e.pos > 0 && e.pos < 1), { pos: 1, color: n(1) }];
}
function _(t) {
  if (t.fill === !1) return [t];
  const n = [];
  for (const o of t.cmds)
    (o.op === "M" || !n.length) && n.push([]), n[n.length - 1].push(o);
  if (n.every((o) => o[o.length - 1].op === "Z")) return [t];
  const r = [{ cmds: n.flatMap((o) => o[o.length - 1].op === "Z" ? o : [...o, { op: "Z" }]), fill: t.fill, stroke: !1 }];
  return t.stroke !== !1 && r.push({ cmds: t.cmds, fill: !1, stroke: t.stroke }), r;
}
const U = (t) => JSON.stringify(t.cmds);
function Ln(t, n) {
  const e = (t.opacity ?? 100) / 100, r = F(t, n), o = xt(t, e);
  let i = gn(t);
  if (!i) {
    const d = Ut(t), l = d ? mn(d, t.width, t.height) : [], s = Rn(t);
    if (s === "picture") return null;
    if (s && s.length) {
      const a = Math.min(t.x, t.x + t.width), f = Math.min(t.y, t.y + t.height), p = l.length ? l.filter((m) => m.fill !== !1).map((m) => X(m.cmds, a, f)) : null, h = !!ht(t), u = ["linear", "radial", "conic"].includes(t.fillStyle);
      if (!s.every((m) => (!m.grad || u) && m.fillAlpha >= 1 && m.strokeAlpha >= 1 && (!m.fill || it(m.fill, t.backgroundColor)) && (!m.stroke || it(m.stroke, t.strokeColor) && Math.abs(m.width - t.strokeWidth) < 0.75 && m.dash === h))) {
        const m = Fn(t, s, r, o, n, e, p);
        return m ? [m] : null;
      }
      const y = [], v = (m) => X(m, -a, -f);
      for (let m = 0; m < s.length; m++) {
        const w = s[m], M = s[m + 1], C = !!((w.fill || w.grad) && !w.stroke && M && M.stroke && !M.fill && !M.grad && U(M) === U(w)), R = !!w.stroke || C;
        if (w.fill || w.grad) {
          const I = kt(w, p);
          if (!I) return null;
          I.length === 1 && I[0] === w.cmds ? y.push(..._({ cmds: v(w.cmds), stroke: R ? void 0 : !1 })) : (y.push(...I.map((P) => ({ cmds: v(P), stroke: !1 }))), R && y.push({ cmds: v(w.cmds), fill: !1 }));
        } else
          y.push({ cmds: v(w.cmds), fill: !1, stroke: R ? void 0 : !1 });
        C && m++;
      }
      i = { kind: "custom", paths: y };
    } else if (l.length)
      i = { kind: "custom", paths: l.flatMap(_) };
    else return null;
  }
  const c = {
    kind: "shape",
    id: n.nextId++,
    name: $(t),
    ...r,
    geom: i,
    fill: dn(t, e),
    line: N(t, e),
    text: o
  };
  return n.ids.set(t.id, { id: c.id, item: c }), n.report.native++, [c];
}
const Pn = (t) => t.map((n) => n.op === "Z" ? "Z" : n.op === "C" ? `C ${n.x1} ${n.y1} ${n.x2} ${n.y2} ${n.x} ${n.y}` : `${n.op} ${n.x} ${n.y}`).join(" ");
let j = null;
const D = 28;
function Z(t, n, e) {
  j ??= document.createElement("canvas").getContext("2d");
  const r = [];
  if (!j) return r;
  const o = t.map((i) => new Path2D(Pn(i)));
  for (let i = 0; i < D; i++) for (let c = 0; c < D; c++) {
    const d = e.minX + (c + 0.5) / D * (e.maxX - e.minX), l = e.minY + (i + 0.5) / D * (e.maxY - e.minY);
    r.push(o.some((s) => j.isPointInPath(s, d, l, n)));
  }
  return r;
}
const st = (t, n) => t.reduce((e, r, o) => e + (r !== n[o] ? 1 : 0), 0) / Math.max(1, t.length);
function kt(t, n) {
  if (t.evenOdd) return [t.cmds];
  const e = q(t.cmds);
  if (!e) return [t.cmds];
  const r = Z([t.cmds], "nonzero", e);
  return st(r, Z([t.cmds], "evenodd", e)) === 0 ? [t.cmds] : n && st(r, Z(n, "evenodd", e)) <= 0.03 ? n : null;
}
function Fn(t, n, e, r, o, i, c) {
  const d = [];
  for (let l = 0; l < n.length; l++) {
    const s = n[l], a = n[l + 1], f = !!((s.fill || s.grad) && !s.stroke && a && a.stroke && !a.fill && !a.grad && U(a) === U(s)), p = f ? a : s, h = q(s.cmds);
    if (!h) continue;
    const u = Math.max(h.maxX - h.minX, 0.01), x = Math.max(h.maxY - h.minY, 0.01), y = S(s.fill, i * s.fillAlpha), v = s.grad ? zn(s.grad, h, i) : y ? { kind: "solid", color: y } : { kind: "none" }, m = S(p.stroke, i * p.strokeAlpha), w = m ? { width: p.width, color: m, dash: p.dash ? "dash" : void 0, join: "round", cap: "rnd" } : null, M = !!(s.fill || s.grad), C = (I) => X(I, -h.minX, -h.minY);
    let R;
    if (M) {
      const I = kt(s, c);
      if (!I) return null;
      R = I.length === 1 && I[0] === s.cmds ? _({ cmds: C(s.cmds), stroke: m ? void 0 : !1 }) : [...I.map((P) => ({ cmds: C(P), stroke: !1 })), ...m ? [{ cmds: C(s.cmds), fill: !1 }] : []];
    } else R = [{ cmds: C(s.cmds), fill: !1, stroke: m ? void 0 : !1 }];
    d.push({
      kind: "shape",
      id: o.nextId++,
      name: `${$(t)} part`,
      x: h.minX - o.ox,
      y: h.minY - o.oy,
      w: u,
      h: x,
      geom: { kind: "custom", paths: R },
      fill: v,
      line: w
    }), f && l++;
  }
  return r && d.push({
    kind: "shape",
    id: o.nextId++,
    name: `${$(t)} label`,
    textBox: !0,
    x: e.x,
    y: e.y,
    w: e.w,
    h: e.h,
    geom: { kind: "preset", prst: "rect" },
    fill: { kind: "none" },
    line: null,
    text: r
  }), o.report.native++, { kind: "group", id: o.nextId++, name: $(t), ...e, children: d };
}
const at = 6;
function En(t, n) {
  if (t.angle || t.flipX || t.flipY) return null;
  const e = (t.opacity ?? 100) / 100, r = t.tableCols ?? 3, o = t.tableRows ?? 3, i = t.tableHeaders !== !1, c = i ? o + 1 : o, d = t.tableColWidths?.length === r ? t.tableColWidths : Et(r), l = t.tableRowHeights?.length === c ? t.tableRowHeights : Ot(c), s = t.tableColOrder?.length === r ? t.tableColOrder : Array.from({ length: r }, (g, b) => b), a = t.tableData ?? Xt(c, r), f = F(t, n), p = d.reduce((g, b) => g + b, 0) || 1, h = l.reduce((g, b) => g + b, 0) || 1, u = N(t, e), x = t.fontSize ?? 14, y = Q(t, e, x), v = S(t.tableHeaderTextColor, e) ?? y?.color, m = (g) => {
    const b = S(g, e);
    return b ? { kind: "solid", color: b } : { kind: "none" };
  }, w = (g) => {
    if (i && g === 0) return m(t.tableHeaderColor);
    const b = (i ? g - 1 : g) % 2 === 1;
    return m(b && t.tableAltRowColor ? t.tableAltRowColor : t.tableRowColor || t.tableAltRowColor);
  }, M = (g, b, T) => {
    const A = Qt(t.tableCellBorders, g, b)?.[T], z = A ? tn(A.style) : 0, k = A && z > 0 ? S(A.color, e) : null;
    return k ? { width: z, color: k } : void 0;
  }, C = (g, b, T) => {
    const [A, z, k] = T === "top" ? [g - 1, b, "bottom"] : T === "bottom" ? [g + 1, b, "top"] : T === "left" ? [g, b - 1, "right"] : [g, b + 1, "left"];
    return M(g, b, T) ?? M(A, z, k) ?? u;
  }, R = t.tableMergedCells ?? [], I = (g, b) => R.find((T) => g >= T.startRow && g <= T.endRow && b >= T.startCol && b <= T.endCol), P = [];
  for (let g = 0; g < c; g++) {
    const b = i && g === 0, T = [];
    for (let A = 0; A < r; A++) {
      const z = s[A], k = I(g, A), wt = k ? k.startRow : g, vt = k ? k.endRow : g, Mt = k ? k.startCol : A, Ct = k ? k.endCol : A, L = {
        fill: w(k ? k.startRow : g),
        borders: { t: C(wt, A, "top"), b: C(vt, A, "bottom"), l: C(g, Mt, "left"), r: C(g, Ct, "right") }
      };
      if (k && (g !== k.startRow || A !== k.startCol)) {
        A > k.startCol && (L.hMerge = !0), g > k.startRow && (L.vMerge = !0), T.push(L);
        continue;
      }
      k && (L.gridSpan = k.endCol - k.startCol + 1, L.rowSpan = k.endRow - k.startRow + 1);
      const At = b ? a[0]?.[z] ?? `Col ${z + 1}` : Ht(a[g]?.[z] ?? "", Dt(t.tableCellFormats, g, A)), tt = t.tableColAlignments?.[z] ?? "center";
      L.text = {
        paragraphs: K(String(At), tt === "left" ? "l" : tt === "right" ? "r" : "ctr"),
        anchor: t.tableVerticalAlign === "top" ? "t" : t.tableVerticalAlign === "bottom" ? "b" : "ctr",
        insets: { l: at, r: at, t: 4, b: 4 },
        wrap: !0,
        defaults: b ? { ...y, bold: !0, color: v } : y
      }, T.push(L);
    }
    P.push({ h: l[g] / h * f.h, cells: T });
  }
  return n.report.native++, {
    kind: "table",
    id: n.nextId++,
    name: $(t),
    x: f.x,
    y: f.y,
    w: f.w,
    h: f.h,
    cols: s.map((g) => d[g] / p * f.w),
    rows: P,
    firstRow: i || void 0,
    bandRow: !!t.tableAltRowColor || void 0
  };
}
function On(t, n) {
  const e = t.videoURL;
  if (!e) return null;
  const r = Nt(e);
  let o;
  if (/^data:/i.test(e)) {
    const c = G(e), d = c ? Rt(c.mime) : null;
    if (!c || !d) return null;
    o = { file: { bytes: c.bytes, ext: d } };
  } else if (t.videoProvider === "direct" && /^https?:\/\//i.test(e))
    o = { file: null, url: e };
  else {
    if (!/^https?:\/\//i.test(e)) return null;
    const c = W([t], n, $(t));
    return c[0] && !c[0].link && (c[0].link = { kind: "url", url: e }), c;
  }
  let i = H(t.videoPosterDataURL || t.videoPosterURL) ?? void 0;
  if (!i) {
    const c = n.hooks.rasterize([t]);
    i = c && H(c.dataURL) || void 0;
  }
  return n.report.native++, [{
    kind: "media",
    id: n.nextId++,
    name: $(t),
    ...F(t, n),
    audio: r,
    ...o,
    poster: i,
    autoplay: t.videoAutoplay || void 0,
    loop: t.videoLoop || void 0,
    muted: t.videoMuted || void 0
  }];
}
function Xn(t, n) {
  if (t.type === "video") {
    const e = On(t, n);
    if (e) return e;
  }
  if (bn(t)) return W([t], n, $(t));
  try {
    if (t.type === "chart")
      return n.report.native++, [{ kind: "chart", id: n.nextId++, name: $(t), ...F(t, n), chart: It(t.chart) }];
    if (t.type === "table") {
      const e = En(t, n);
      if (e) return [e];
    }
    if (t.type === "text" || t.type === "richtext") return $n(t, n);
    if (t.type === "image") return wn(t, n);
    if (t.type === "line" || t.type === "arrow") return An(t, n);
    if (yn.has(t.type)) return Sn(t, n);
    if (!kn.has(t.type)) {
      const e = Ln(t, n);
      if (e) return e;
    }
  } catch {
  }
  return W([t], n, $(t));
}
function bt(t, n, e) {
  const r = [];
  let o = 0;
  const i = (c) => {
    const d = c.groupIds ?? [];
    return d.length > n ? d[d.length - 1 - n] : void 0;
  };
  for (; o < t.length; ) {
    const c = i(t[o]);
    if (!c) {
      let s = Xn(t[o], e);
      const a = Wn(t[o].link);
      if (a) for (const h of s) h.link = a;
      const f = t[o].altText?.trim(), p = !!t[o].decorative;
      s.length > 1 && (e.animTargets && t[o].animations?.length || f || p) && (s = [{ kind: "group", id: e.nextId++, name: $(t[o]), ...lt(s), children: s }]), s.length === 1 && (f && (s[0].descr = f), p && (s[0].decorative = !0)), e.animTargets && s.length === 1 && e.animTargets.set(t[o].id, s[0].id), r.push(...s), o++;
      continue;
    }
    let d = o;
    for (; d < t.length && i(t[d]) === c; ) d++;
    const l = bt(t.slice(o, d), n + 1, e);
    if (l.length > 1) {
      const s = lt(l), a = { kind: "group", id: e.nextId++, name: t[o].groupNames?.[c] || "Group", ...s, children: l };
      if (r.push(a), e.animTargets) for (const f of t.slice(o, d)) e.animTargets.set(f.id, a.id);
    } else r.push(...l);
    o = d;
  }
  return r;
}
function lt(t) {
  let n = 1 / 0, e = 1 / 0, r = -1 / 0, o = -1 / 0;
  for (const i of t)
    n = Math.min(n, i.x), e = Math.min(e, i.y), r = Math.max(r, i.x + i.w), o = Math.max(o, i.y + i.h);
  return { x: n, y: e, w: Math.max(0, r - n), h: Math.max(0, o - e) };
}
function Hn(t) {
  if (!t || t.type === "none") return;
  const n = t.duration ?? 500;
  switch (t.type) {
    case "fade":
      return { kind: "fade", durationMs: n };
    case "slide-left":
      return { kind: "push", dir: "l", durationMs: n };
    case "slide-right":
      return { kind: "push", dir: "r", durationMs: n };
    case "slide-up":
      return { kind: "push", dir: "u", durationMs: n };
    case "slide-down":
      return { kind: "push", dir: "d", durationMs: n };
    case "zoom-in":
      return { kind: "zoom", zoomIn: !0, durationMs: n };
    case "zoom-out":
      return { kind: "zoom", zoomIn: !1, durationMs: n };
    case "morph":
      return { kind: "morph", durationMs: n };
    default: {
      const e = /^(wipe|cover|uncover)-(left|right|up|down)$/.exec(t.type);
      if (e) return { kind: e[1] === "uncover" ? "pull" : e[1], dir: e[2][0], durationMs: n };
      const r = /^split-(horizontal|vertical)-(out|in)$/.exec(t.type);
      return r ? { kind: "split", orient: r[1] === "vertical" ? "vert" : "horz", inward: r[2] === "in" || void 0, durationMs: n } : void 0;
    }
  }
}
function Dn(t, n) {
  const e = t.slide;
  if (!e) {
    const d = S(t.background);
    return d ? { kind: "solid", color: d } : void 0;
  }
  const r = e.fillStyle || "solid", o = !e.backgroundImage && (!e.canvasTexture || e.canvasTexture === "none");
  if (o && r === "solid")
    return { kind: "solid", color: S(e.backgroundColor === "transparent" ? "#ffffff" : e.backgroundColor || "#ffffff") ?? { hex: "#ffffff" } };
  if (o && (r === "linear" || r === "radial") && (e.gradientStops?.length ?? 0) > 0) {
    const d = e.gradientDirection || 0, l = e.gradientStops.map((s) => ({ pos: s.offset, color: S(s.color) ?? { hex: "#ffffff" } }));
    return r === "radial" ? { kind: "radial", stops: l } : { kind: "linear", stops: Bn(l, d, t.w, t.h), angle: d };
  }
  const i = n.rasterizeBackground?.(e), c = i ? H(i) : null;
  return c ? { kind: "image", media: c } : { kind: "solid", color: S(e.backgroundColor) ?? { hex: "#ffffff" } };
}
function Bn(t, n, e, r) {
  const o = n * Math.PI / 180, i = Math.hypot(e, r) / 2, c = (Math.abs(e * Math.cos(o)) + Math.abs(r * Math.sin(o))) / 2;
  if (!(c > 0) || t.length < 2) return t;
  const d = [...t].sort((l, s) => l.pos - s.pos).map((l) => ({ pos: (-i + 2 * i * l.pos + c) / (2 * c), color: l.color }));
  return yt(d);
}
function Yn(t, n, e) {
  const r = O(t.hex), o = O(n.hex), i = [0, 1, 2].map((s) => Math.round(r[s] + (o[s] - r[s]) * e)), c = t.alpha ?? 1, d = n.alpha ?? 1, l = c + (d - c) * e;
  return l < 0.999 ? { hex: Y(i), alpha: l } : { hex: Y(i) };
}
function Wn(t) {
  const n = Tt(t);
  if (n.kind === "url") return { kind: "url", url: n.url };
  if (n.kind === "slide") return { kind: "slide", key: n.slideId };
  if (n.kind === "action") return { kind: "action", action: n.action };
}
function Un(t) {
  return {
    ...t?.hidden && { hidden: !0 },
    ...t?.advanceAfter && t.advanceAfter > 0 && { advanceAfterMs: t.advanceAfter },
    ...t?.section && { section: t.section }
  };
}
function Gn(t, n, e) {
  const r = { ox: t.x, oy: t.y, nextId: 2, ids: /* @__PURE__ */ new Map(), glue: [], hooks: n, report: e, ...t.layers && { animTargets: /* @__PURE__ */ new Map() } }, o = bt(t.elements, 0, r);
  r.glue.forEach((c) => c());
  const i = t.layers && r.animTargets ? Nn(t.elements, t.layers, r.animTargets, e) : [];
  return {
    name: t.name,
    items: o,
    background: Dn(t, n),
    transition: Hn(t.slide?.transition),
    notes: t.slide?.notes?.trim() ? t.slide.notes : void 0,
    key: t.slide?.id,
    ...Un(t.slide),
    ...i.length && { anims: i }
  };
}
function Nn(t, n, e, r) {
  const o = $t(t.filter((l) => !l.id.includes("@page")), n), i = [];
  let c = 0;
  for (const l of o) {
    const s = l.animation.trigger;
    if (s === "with-prev" || s === "after-prev") {
      const a = i[i.length - 1];
      !a || a.skip ? c++ : a.steps.push(l);
    } else s === "on-load" || s === "on-click" ? i.push({ load: s === "on-load", skip: !1, steps: [l] }) : (i.push({ load: !1, skip: !0, steps: [] }), c++);
  }
  const d = [];
  for (const l of [...i.filter((s) => s.load && !s.skip), ...i.filter((s) => !s.load && !s.skip)]) {
    const s = /* @__PURE__ */ new Set();
    l.steps.forEach((a, f) => {
      const p = e.get(a.elementId), h = f === 0 ? l.load ? "with" : "click" : a.animation.trigger === "after-prev" ? "after" : "with", u = p !== void 0 ? an(a.animation, p, h) : null;
      if (!u) {
        c++;
        return;
      }
      const x = `${p}|${u.cls}|${u.effect}`;
      s.has(x) || (s.add(x), d.push(u));
    });
  }
  return c && (r.animsSkipped = (r.animsSkipped ?? 0) + c), d;
}
function _n(t, n, e, r) {
  const o = Math.min(e / Math.max(t, 1), r / Math.max(n, 1));
  return { scale: o, dx: (e - t * o) / 2, dy: (r - n * o) / 2 };
}
export {
  _n as fitInto,
  H as mediaOf,
  Gn as pageToSlide,
  Bn as remapPageStops,
  Un as showFields,
  S as toColor,
  Hn as transitionOf,
  ut as typefaceOf
};
