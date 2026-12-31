import { l as C, m as L, n as j, P as x, o as A, q as I, v as P } from "./index-mbnkNSbE.js";
function Q(u, w) {
  const h = x[w || "minimalist"] || x.minimalist, c = u.split(`
`), m = [];
  let t = null, f = [], p = !1;
  const g = (e) => {
    t || s(""), (t.notes ??= []).push(e);
  }, d = () => {
    p = !1, t && (f.length > 0 && !t.bullets?.length && !t.body && !t.quoteText && (t.body = f.join(`
`).trim()), f = [], m.push(t), t = null);
  }, s = (e, o = "content") => {
    d(), t = { title: e, type: o };
  };
  for (let e = 0; e < c.length; e++) {
    const o = c[e], n = o.trim();
    if (n.startsWith("<!--")) {
      const i = [n.slice(4)];
      for (; !i[i.length - 1].includes("-->") && e + 1 < c.length; ) i.push(c[++e].trim());
      const a = i.length - 1;
      i[a] = i[a].slice(0, i[a].includes("-->") ? i[a].indexOf("-->") : void 0);
      const r = i.join(`
`).trim();
      r && g(r);
      continue;
    }
    if (/^---+\s*$/.test(n)) {
      d();
      continue;
    }
    const l = n.match(/^#\s+(.+)$/);
    if (l) {
      m.length === 0 && !t ? s(l[1], "title") : s(l[1]);
      continue;
    }
    const b = n.match(/^##\s+(.+)$/);
    if (b) {
      s(b[1]);
      continue;
    }
    const y = n.match(/^notes?:\s*(.*)$/i);
    if (y) {
      y[1] ? g(y[1]) : t || s(""), p = !0;
      continue;
    }
    if (p) {
      g(o.trimEnd());
      continue;
    }
    const $ = n.match(/^###\s+(.+)$/);
    if ($) {
      t ? f.push($[1]) : s($[1]);
      continue;
    }
    const k = n.match(/^>\s*(.+)$/);
    if (k) {
      const i = [k[1]];
      for (; e + 1 < c.length && /^>\s*/.test(c[e + 1].trim()); )
        e++, i.push(c[e].trim().replace(/^>\s*/, ""));
      const a = i.join(" ").trim(), r = a.match(/^(.+?)\s*[—–-]{1,2}\s*(.+)$/);
      t && t.type !== "title" && d(), t || (t = { title: "", type: "quote" }), r ? (t.type = "quote", t.quoteText = r[1].trim(), t.quoteAttribution = r[2].trim()) : (t.type = "quote", t.quoteText = a);
      continue;
    }
    const T = n.match(/^[-*]\s+(.+)$/);
    if (T) {
      t || s(""), t.bullets || (t.bullets = []), t.bullets.push(q(T[1]));
      continue;
    }
    const S = n.match(/^\d+\.\s+(.+)$/);
    if (S) {
      t || s(""), t.bullets || (t.bullets = []), t.bullets.push(q(S[1]));
      continue;
    }
    n !== "" && (t || s(""), f.push(q(n)));
  }
  d(), m.length === 0 && m.push({ title: "Untitled", type: "content", body: u.trim() });
  const v = 2e3, E = [], M = [];
  return m.forEach((e, o) => {
    const n = o * v;
    let l;
    switch (e.type) {
      case "title":
        l = A(e.title, e.body || e.bullets?.[0], h);
        break;
      case "quote":
        l = j(e.quoteText || "", e.quoteAttribution, h);
        break;
      case "closing":
        l = L(e.title, e.body, h);
        break;
      default:
        l = C(e.title, e.bullets, e.body, h);
        break;
    }
    const b = I(l, n, 0);
    E.push(...b), M.push({
      id: P("slide"),
      name: e.title || `Slide ${o + 1}`,
      spatialPosition: { x: n, y: 0 },
      dimensions: { width: 1920, height: 1080 },
      order: o,
      backgroundColor: h.background,
      ..._(e.notes) && { notes: _(e.notes) }
    });
  }), {
    version: 4,
    metadata: { name: "Markdown Import", docType: "slides" },
    elements: E,
    layers: [{ id: "default-layer", name: "Layer 1", visible: !0, locked: !1, opacity: 1, order: 0, backgroundColor: "transparent" }],
    slides: M,
    globalSettings: {}
  };
}
function _(u) {
  return (u ?? []).join(`
`).replace(/^\s*\n/, "").trimEnd();
}
function q(u) {
  return u.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/_(.+?)_/g, "$1").replace(/`(.+?)`/g, "$1").replace(/\[(.+?)\]\(.+?\)/g, "$1").trim();
}
export {
  Q as parseMarkdownToSlides
};
