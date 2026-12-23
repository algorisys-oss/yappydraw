import { bE as w } from "./index-FnKVgooj.js";
const f = (i) => i && (i.version === 3 || i.version === 4) && Array.isArray(i.slides);
class u {
  baseUrl = "/api/drawings";
  async saveDrawing(o, t) {
    let e;
    f(t) ? e = {
      ...t,
      metadata: {
        ...t.metadata,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    } : e = w(t), e.version === 4 && e.elements && (e.elements = e.elements.map((s) => {
      if ((s.type === "fineliner" || s.type === "inkbrush" || s.type === "marker") && s.points && typeof s.points[0] != "number") {
        const r = [];
        return s.points.forEach((n) => {
          r.push(n.x, n.y);
        }), { ...s, points: r, pointsEncoding: "flat" };
      }
      return s;
    })), e.slides && (e.slides = e.slides.map((s) => {
      const r = { ...s };
      return r.elements && (r.elements = r.elements.map((n) => {
        if ((n.type === "fineliner" || n.type === "inkbrush" || n.type === "marker") && n.points && typeof n.points[0] != "number") {
          const d = [];
          return n.points.forEach((h) => {
            d.push(h.x, h.y);
          }), { ...n, points: d, pointsEncoding: "flat" };
        }
        return n;
      })), r;
    }));
    const a = JSON.stringify(e), c = new Blob([a]).stream().pipeThrough(new CompressionStream("gzip")), m = await new Response(c).blob(), p = await fetch(`${this.baseUrl}/${o}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/gzip"
      },
      body: m
    });
    if (!p.ok) {
      const s = await p.json().catch(() => ({ error: "Unknown server error" }));
      throw new Error(s.error || `Failed to save: ${p.statusText}`);
    }
  }
  async loadDrawing(o) {
    const t = await fetch(`${this.baseUrl}/${o}?t=${Date.now()}`, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache"
      }
    });
    if (!t.ok) return null;
    const e = t.headers.get("content-type");
    let a;
    if (e && (e.includes("application/gzip") || e.includes("application/x-gzip") || e.includes("application/octet-stream")))
      try {
        const c = new DecompressionStream("gzip"), l = t.body.pipeThrough(c);
        a = await new Response(l).text();
      } catch (c) {
        console.warn("Decompression failed, falling back to text", c), a = await t.text();
      }
    else
      a = await t.text();
    return JSON.parse(a);
  }
  async listDrawings() {
    const o = await fetch(`${this.baseUrl}?t=${Date.now()}`, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache"
      }
    });
    return o.ok ? await o.json() : [];
  }
  async deleteDrawing(o) {
    const t = await fetch(`${this.baseUrl}/${o}`, {
      method: "DELETE"
    });
    if (!t.ok) {
      const e = await t.json().catch(() => ({ error: "Unknown server error" }));
      throw new Error(e.error || `Failed to delete: ${t.statusText}`);
    }
  }
}
const y = new u();
export {
  y as s
};
