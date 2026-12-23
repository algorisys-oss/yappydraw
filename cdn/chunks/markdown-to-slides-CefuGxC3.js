import { an as L, ao as j, ap as v, aq as x, ar as A, as as I, at as P } from "./index-5VQOf4SR.js";
function Q(o) {
  const d = o.trim();
  return !!(/^#{1,3}\s+/m.test(d) || /^---+\s*$/m.test(d));
}
function D(o, d) {
  const m = x[d || "minimalist"] || x.minimalist, a = o.split(`
`), f = [];
  let t = null, h = [], g = !1;
  const y = (e) => {
    t || s(""), (t.notes ??= []).push(e);
  }, b = () => {
    g = !1, t && (h.length > 0 && !t.bullets?.length && !t.body && !t.quoteText && (t.body = h.join(`
`).trim()), h = [], f.push(t), t = null);
  }, s = (e, c = "content") => {
    b(), t = { title: e, type: c };
  };
  for (let e = 0; e < a.length; e++) {
    const c = a[e], n = c.trim();
    if (n.startsWith("<!--")) {
      const i = [n.slice(4)];
      for (; !i[i.length - 1].includes("-->") && e + 1 < a.length; ) i.push(a[++e].trim());
      const r = i.length - 1;
      i[r] = i[r].slice(0, i[r].includes("-->") ? i[r].indexOf("-->") : void 0);
      const u = i.join(`
`).trim();
      u && y(u);
      continue;
    }
    if (/^---+\s*$/.test(n)) {
      b();
      continue;
    }
    const l = n.match(/^#\s+(.+)$/);
    if (l) {
      f.length === 0 && !t ? s(l[1], "title") : s(l[1]);
      continue;
    }
    const p = n.match(/^##\s+(.+)$/);
    if (p) {
      s(p[1]);
      continue;
    }
    const $ = n.match(/^notes?:\s*(.*)$/i);
    if ($) {
      $[1] ? y($[1]) : t || s(""), g = !0;
      continue;
    }
    if (g) {
      y(c.trimEnd());
      continue;
    }
    const q = n.match(/^###\s+(.+)$/);
    if (q) {
      t ? h.push(q[1]) : s(q[1]);
      continue;
    }
    const T = n.match(/^>\s*(.+)$/);
    if (T) {
      const i = [T[1]];
      for (; e + 1 < a.length && /^>\s*/.test(a[e + 1].trim()); )
        e++, i.push(a[e].trim().replace(/^>\s*/, ""));
      const r = i.join(" ").trim(), u = r.match(/^(.+?)\s*[—–-]{1,2}\s*(.+)$/);
      t && t.type !== "title" && b(), t || (t = { title: "", type: "quote" }), u ? (t.type = "quote", t.quoteText = u[1].trim(), t.quoteAttribution = u[2].trim()) : (t.type = "quote", t.quoteText = r);
      continue;
    }
    const S = n.match(/^[-*]\s+(.+)$/);
    if (S) {
      t || s(""), t.bullets || (t.bullets = []), t.bullets.push(E(S[1]));
      continue;
    }
    const w = n.match(/^\d+\.\s+(.+)$/);
    if (w) {
      t || s(""), t.bullets || (t.bullets = []), t.bullets.push(E(w[1]));
      continue;
    }
    n !== "" && (t || s(""), h.push(E(n)));
  }
  b(), f.length === 0 && f.push({ title: "Untitled", type: "content", body: o.trim() });
  const C = 2e3, M = [], k = [];
  return f.forEach((e, c) => {
    const n = c * C;
    let l;
    switch (e.type) {
      case "title":
        l = A(e.title, e.body || e.bullets?.[0], m);
        break;
      case "quote":
        l = v(e.quoteText || "", e.quoteAttribution, m);
        break;
      case "closing":
        l = j(e.title, e.body, m);
        break;
      default:
        l = L(e.title, e.bullets, e.body, m);
        break;
    }
    const p = I(l, n, 0);
    M.push(...p), k.push({
      id: P("slide"),
      name: e.title || `Slide ${c + 1}`,
      spatialPosition: { x: n, y: 0 },
      dimensions: { width: 1920, height: 1080 },
      order: c,
      backgroundColor: m.background,
      ..._(e.notes) && { notes: _(e.notes) }
    });
  }), {
    version: 4,
    metadata: { name: "Markdown Import", docType: "slides" },
    elements: M,
    layers: [{ id: "default-layer", name: "Layer 1", visible: !0, locked: !1, opacity: 1, order: 0, backgroundColor: "transparent" }],
    slides: k,
    globalSettings: {}
  };
}
function _(o) {
  return (o ?? []).join(`
`).replace(/^\s*\n/, "").trimEnd();
}
function E(o) {
  return o.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/_(.+?)_/g, "$1").replace(/`(.+?)`/g, "$1").replace(/\[(.+?)\]\(.+?\)/g, "$1").trim();
}
export {
  Q as isMarkdownSlideContent,
  D as parseMarkdownToSlides
};
