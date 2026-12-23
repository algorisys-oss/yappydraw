import { ae as p, bf as S, bg as E, bh as N, bi as C, bj as v } from "./index-FnKVgooj.js";
const U = "https://yappydraw.com/ns/scene", x = /<metadata>\s*<yappy:scene\b[^>]*>([\s\S]*?)<\/yappy:scene>\s*<\/metadata>/, D = /<yappy:scene\b[^>]*>([\s\S]*?)<\/yappy:scene>/, s = "yappy-scene", A = [137, 80, 78, 71, 13, 10, 26, 10];
function g(e) {
  let n = "";
  for (let r = 0; r < e.length; r += 32768)
    n += String.fromCharCode.apply(null, e.subarray(r, r + 32768));
  return btoa(n);
}
function y(e) {
  try {
    const n = atob(e.replace(/\s+/g, "")), t = new Uint8Array(n.length);
    for (let r = 0; r < n.length; r++) t[r] = n.charCodeAt(r);
    return t;
  } catch {
    return null;
  }
}
function I(e, n) {
  const t = e.replace(x, ""), r = t.lastIndexOf("</svg>");
  if (r < 0) throw new Error("Not an SVG document (no closing </svg>).");
  const a = `<metadata><yappy:scene xmlns:yappy="${U}" encoding="gzip+base64">` + g(n) + "</yappy:scene></metadata>";
  return t.slice(0, r) + a + t.slice(r);
}
function P(e) {
  const n = D.exec(e);
  return n ? y(n[1]) : null;
}
let i;
function G(e) {
  if (!i) {
    i = new Uint32Array(256);
    for (let t = 0; t < 256; t++) {
      let r = t;
      for (let a = 0; a < 8; a++) r = r & 1 ? 3988292384 ^ r >>> 1 : r >>> 1;
      i[t] = r >>> 0;
    }
  }
  let n = 4294967295;
  for (let t = 0; t < e.length; t++) n = i[(n ^ e[t]) & 255] ^ n >>> 8;
  return (n ^ 4294967295) >>> 0;
}
function l(e) {
  return e.length >= 8 && A.every((n, t) => e[t] === n);
}
function* w(e) {
  const n = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let t = 8;
  for (; t + 12 <= e.length; ) {
    const r = n.getUint32(t), a = t + 12 + r;
    if (a > e.length) return;
    const o = String.fromCharCode(e[t + 4], e[t + 5], e[t + 6], e[t + 7]);
    if (yield { type: o, start: t, end: a, data: e.subarray(t + 8, t + 8 + r) }, o === "IEND") return;
    t = a;
  }
}
const h = (e) => Uint8Array.from(e, (n) => n.charCodeAt(0) & 255), m = (e) => {
  if (e.type !== "tEXt" || e.data.length <= s.length) return !1;
  for (let n = 0; n < s.length; n++) if (e.data[n] !== s.charCodeAt(n)) return !1;
  return e.data[s.length] === 0;
};
function _(e, n) {
  if (!l(e)) throw new Error("Not a PNG image.");
  const t = [e.subarray(0, 8)];
  let r;
  for (const c of w(e)) {
    if (c.type === "IEND") {
      r = c;
      break;
    }
    m(c) || t.push(e.subarray(c.start, c.end));
  }
  if (!r) throw new Error("PNG has no IEND chunk.");
  const a = h(`${s}\0${g(n)}`), o = new Uint8Array(12 + a.length), u = new DataView(o.buffer);
  u.setUint32(0, a.length), o.set(h("tEXt"), 4), o.set(a, 8), u.setUint32(8 + a.length, G(o.subarray(4, 8 + a.length))), t.push(o, e.subarray(r.start, r.end));
  const f = new Uint8Array(t.reduce((c, b) => c + b.length, 0));
  let d = 0;
  for (const c of t)
    f.set(c, d), d += c.length;
  return f;
}
function k(e) {
  if (!l(e)) return null;
  for (const n of w(e))
    if (m(n)) {
      let t = "";
      for (let r = s.length + 1; r < n.data.length; r++) t += String.fromCharCode(n.data[r]);
      return y(t);
    }
  return null;
}
function B(e) {
  return l(e) ? k(e) : e.length === 0 ? null : P(new TextDecoder().decode(e));
}
async function R(e = "Untitled") {
  return C(JSON.stringify(v(e)));
}
async function K(e, n = "Untitled") {
  const t = await R(n);
  if (e === "svg") {
    const o = E(!1) ?? '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';
    return new TextEncoder().encode(I(o, t));
  }
  let r = await N(2, !0, !1);
  r || (r = document.createElement("canvas"), r.width = r.height = 1);
  const a = await new Promise((o) => r.toBlob(o, "image/png"));
  if (!a) throw new Error("Could not render the PNG.");
  return _(new Uint8Array(await a.arrayBuffer()), t);
}
async function O(e) {
  const n = B(e);
  return n ? (p(await S(n)), !0) : !1;
}
export {
  R as currentDrawingBytes,
  O as openEditableImage,
  K as renderEditableImage
};
