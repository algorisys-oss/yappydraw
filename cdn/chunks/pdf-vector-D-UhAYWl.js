import { pdfFontFile as S } from "./text-to-outlines-BBqlpFQ0.js";
import { w as C, m as $, n as E } from "./index-CxoPk_iD.js";
import { p as P, i as D, a as T, c as B } from "./pdf-cmyk-CqVZV2FF.js";
const b = (t, i) => {
  for (let n = t; n; n = n.parentElement) {
    const r = n.getAttribute(i);
    if (r !== null && r !== "" && r !== "inherit") return r;
  }
  return null;
}, I = (t) => {
  if (!t || t === "normal") return 400;
  if (t === "bold" || t === "bolder") return 700;
  if (t === "lighter") return 300;
  const i = parseInt(t, 10);
  return Number.isFinite(i) ? i : 400;
}, L = (t) => ({
  family: b(t, "font-family") ?? "sans-serif",
  weight: I(b(t, "font-weight")),
  italic: /italic|oblique/.test(b(t, "font-style") ?? "")
}), F = (t) => {
  const i = t.family.toLowerCase(), n = /monospace|mono\b|courier|code/.test(i) ? "courier" : /(^|,)\s*serif|merriweather|georgia|times/.test(i) ? "times" : "helvetica", r = t.weight >= 600, e = r && t.italic ? "bolditalic" : r ? "bold" : t.italic ? "italic" : "normal";
  return { family: n, style: e };
}, A = (t) => t.split(",")[0].trim().replace(/^['"]|['"]$/g, ""), q = async (t) => {
  const i = await fetch(t);
  if (!i.ok) throw new Error(`Font fetch failed: ${t} (${i.status})`);
  return i.arrayBuffer();
}, N = async (t) => {
  const i = new Blob([t]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(i).arrayBuffer());
}, k = async (t, i = N) => {
  const n = new DataView(t);
  if (t.byteLength < 44 || n.getUint32(0) !== 2001684038) return t;
  const r = n.getUint32(4), e = n.getUint16(12), o = [];
  for (let s = 0; s < e; s++) {
    const g = 44 + s * 20, m = n.getUint32(g), p = n.getUint32(g + 4), u = n.getUint32(g + 8), y = n.getUint32(g + 12), w = n.getUint32(g + 16), v = new Uint8Array(t, p, u), x = u < y ? await i(v) : v;
    if (x.length !== y) throw new Error("WOFF table decompressed to the wrong length");
    o.push({ tag: m, checksum: w, data: x });
  }
  o.sort((s, g) => s.tag - g.tag);
  let h = 12 + e * 16;
  for (const s of o) h += s.data.length + 3 & -4;
  const f = new Uint8Array(h), a = new DataView(f.buffer);
  let d = 1, l = 0;
  for (; d * 2 <= e; )
    d *= 2, l++;
  a.setUint32(0, r), a.setUint16(4, e), a.setUint16(6, d * 16), a.setUint16(8, l), a.setUint16(10, e * 16 - d * 16);
  let c = 12 + e * 16;
  return o.forEach((s, g) => {
    const m = 12 + g * 16;
    a.setUint32(m, s.tag), a.setUint32(m + 4, s.checksum), a.setUint32(m + 8, c), a.setUint32(m + 12, s.data.length), f.set(s.data, c), c += s.data.length + 3 & -4;
  }), f.buffer;
}, M = (t) => {
  if (t.byteLength < 4) return !1;
  const i = new DataView(t).getUint32(0);
  return i === 65536 || i === 1953658213;
}, V = (t) => {
  const i = t.slice(t.indexOf(",") + 1), n = atob(i), r = new Uint8Array(n.length);
  for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
  return r.buffer;
}, U = (t) => {
  const i = A(t.family), n = $().find((h) => h.family === i);
  if (n)
    return n.kind === "google" || !n.dataUrl ? null : { id: `yd-${n.key}`, load: async () => V(n.dataUrl) };
  const r = E(t.family);
  if (!r) return null;
  const e = S(r, t.weight, t.italic);
  if (!e) return null;
  const o = "/";
  return { id: `yd-${e.file.replace(/\.(ttf|woff)$/, "")}`, load: () => q(`${o}fonts/outline/${e.file}`) };
}, W = (t) => {
  const i = new Uint8Array(t);
  let n = "";
  for (let r = 0; r < i.length; r += 32768) n += String.fromCharCode(...i.subarray(r, r + 32768));
  return btoa(n);
}, j = {
  helvetica: "Inter, sans-serif",
  times: "Merriweather, serif",
  courier: "Source Code Pro, monospace"
}, O = async (t, i, n = !1) => {
  const r = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Set(), o = [...i.querySelectorAll("text, tspan")], h = o.map(L), f = (a) => {
    let d = r.get(a.id);
    return d || (d = a.load().then(k).then((l) => {
      if (!M(l)) return !1;
      const c = `${a.id}.ttf`;
      return t.addFileToVFS(c, W(l)), t.addFont(c, a.id, "normal"), !!t.getFontList()[a.id];
    }).catch(() => !1), r.set(a.id, d)), d;
  };
  return await Promise.all(o.map(async (a, d) => {
    const l = h[d];
    let c = U(l);
    if ((!c || !await f(c)) && n) {
      if (c = U({ ...l, family: j[F(l).family] }), !c || !await f(c)) throw new Error(`PDF/X: could not embed a font for “${l.family}”`);
      e.add(A(l.family));
    }
    if (c && await f(c))
      a.setAttribute("font-family", c.id), a.setAttribute("font-weight", "400"), a.setAttribute("font-style", "normal");
    else {
      const s = F(l);
      a.setAttribute("font-family", s.family), a.setAttribute("font-weight", s.style.includes("bold") ? "700" : "400"), a.setAttribute("font-style", s.style.includes("italic") ? "italic" : "normal"), e.add(A(l.family));
    }
    a.removeAttribute("font-stretch");
  })), [...e];
}, X = async (t) => {
  const i = [...t.querySelectorAll("image")].filter((n) => /filter\s*:/.test(n.getAttribute("style") ?? ""));
  await Promise.all(i.map(async (n) => {
    const r = (n.getAttribute("style") ?? "").match(/filter\s*:\s*([^;]+)/)?.[1]?.trim(), e = n.getAttribute("href") ?? n.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    if (!(!r || !e))
      try {
        const o = new Image();
        o.src = e, await o.decode();
        const h = document.createElement("canvas");
        h.width = o.naturalWidth, h.height = o.naturalHeight;
        const f = h.getContext("2d");
        if (!f) return;
        f.filter = r, f.drawImage(o, 0, 0), n.setAttribute("href", h.toDataURL("image/png")), n.removeAttribute("style");
      } catch {
      }
  }));
}, _ = (t, i, n, r) => {
  const e = t.cloneNode(!0);
  return e.setAttribute("width", `${r.width}`), e.setAttribute("height", `${r.height}`), e.setAttribute("viewBox", `${r.x - i} ${r.y - n} ${r.width} ${r.height}`), e.style.backgroundColor = "", r.keep && e.querySelectorAll("[data-yappy-id]").forEach((o) => {
    r.keep.has(o.getAttribute("data-yappy-id")) || o.remove();
  }), e.querySelectorAll("[data-yappy-page-bg]").forEach((o) => o.remove()), e.querySelectorAll("style").forEach((o) => {
    o.textContent?.includes("@import") && o.remove();
  }), e;
}, H = (t) => {
  if (/^#[0-9a-f]{6}$/i.test(t)) return t;
  const i = document.createElement("canvas").getContext("2d");
  if (!i) return null;
  i.fillStyle = "#000001", i.fillStyle = t;
  const n = String(i.fillStyle);
  if (n === "#000001") return null;
  if (n.startsWith("#")) return n;
  const r = n.match(/rgba?\(([^)]+)\)/);
  if (!r) return null;
  const [e, o, h, f = "1"] = r[1].split(",").map((a) => a.trim());
  return parseFloat(f) === 0 ? null : "#" + [e, o, h].map((a) => (+a).toString(16).padStart(2, "0")).join("");
}, Y = async (t, i, n, r, e) => {
  const [{ jsPDF: o }, { svg2pdf: h }] = await Promise.all([import("./jspdf.es.min-Ljo-BPNe.js").then((c) => c.j), import("./svg2pdf.es.min-DLQYtnf3.js")]), f = r[0], a = new o({
    orientation: f.width >= f.height ? "landscape" : "portrait",
    unit: "px",
    format: [f.width, f.height],
    hotfixes: ["px_scaling"],
    // Flate-compress streams. Without it every embedded bitmap is stored raw — a 460×360
    // shadow halo was 650 kB — and content streams and fonts go uncompressed too.
    compress: !0
  }), d = t.cloneNode(!0), l = document.createElement("div");
  l.style.cssText = "position:fixed;left:-100000px;top:0;visibility:hidden;pointer-events:none", document.body.appendChild(l);
  try {
    l.appendChild(d);
    const c = await O(a, d, !!e?.pdfx);
    await X(d), d.remove();
    let s = 0;
    const g = /* @__PURE__ */ new Set();
    if (e) {
      const p = await P(d, e.engine);
      D(a, e.engine, e.exact, e.spots, g), T(a, o.API, p, () => {
        s++;
      });
    }
    for (let p = 0; p < r.length; p++) {
      const u = r[p];
      p > 0 && a.addPage([u.width, u.height], u.width >= u.height ? "landscape" : "portrait");
      const y = u.background ? H(u.background) : null;
      y && (a.setFillColor(y), a.rect(0, 0, u.width, u.height, "F"));
      const w = _(d, i, n, u);
      l.appendChild(w);
      try {
        await h(w, a, { x: 0, y: 0, width: u.width, height: u.height });
      } finally {
        w.remove();
      }
      C(a, u.alt, u.x, u.y);
    }
    let m = new Uint8Array(a.output("arraybuffer"));
    if (e && (m = await B(m, e.engine, e.exact, g)), e?.pdfx) {
      if (s > 0) throw new Error("PDF/X: an image could not be converted to CMYK");
      const { applyPdfX4: p } = await import("./pdf-x-DBYFVbAz.js");
      m = await p(m, {
        profile: e.engine.profile,
        profileBytes: e.engine.profileBytes,
        title: e.pdfx.title,
        bleedPt: e.pdfx.bleedPt
      });
    }
    return { bytes: m, substitutedFonts: c, rgbImages: s };
  } finally {
    l.remove();
  }
};
export {
  X as bakeImageFilters,
  H as cssColorToHex,
  O as embedSvgFonts,
  U as embeddableFontFor,
  M as isTrueType,
  _ as pageSvg,
  Y as renderSvgPagesToPdf,
  F as standardPdfFont,
  L as textFaceOf,
  k as woffToSfnt
};
