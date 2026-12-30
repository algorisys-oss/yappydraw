import { am as a, al as m, aq as d, ar as n, an as r, at as v, aB as u, aX as C, as as L, aY as S, s as o, aZ as N, a_ as P, a$ as E, b0 as I } from "./index-PnkwBRZZ.js";
var M = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), U = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), q = /* @__PURE__ */ u("<span class=pv-status-item>O: "), A = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), B = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const R = () => {
  const k = (s) => {
    const t = () => P(s), l = () => E(s), c = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var p = M(), w = p.firstChild, i = w.nextSibling;
      return a(w, c), n(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), d((e) => {
        var x = `${c}: ${t() ? r("workspace.status.mixed") : l()}`, b = t() ? "mixed" : l(), y = !!(!t() && C(l())), _ = !!t(), W = t() || C(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return x !== e.e && n(p, "title", e.e = x), b !== e.t && n(i, "data-color", e.t = b), y !== e.a && i.classList.toggle("is-none", e.a = y), _ !== e.o && i.classList.toggle("is-mixed", e.o = _), e.i = L(i, W, e.i), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), p;
    })();
  }, f = () => o.elements.filter((s) => o.selection.includes(s.id)), g = () => {
    const s = S(f().map((t) => t.opacity), 100);
    return s === null ? null : s === "mixed" ? r("workspace.status.mixed") : `${Math.round(s)}%`;
  }, h = () => {
    const s = f(), t = s.length ? S(s.map((c) => c.strokeWidth), 1) : o.defaultElementStyles.strokeWidth ?? 1;
    if (t === null) return null;
    if (t === "mixed") return r("workspace.status.mixed");
    const l = o.globalSettings.measurementUnit ?? "px";
    return `${N(I(t, l))} ${l}`;
  }, $ = () => o.layers.find((s) => s.id === o.activeLayerId)?.name ?? "";
  return (() => {
    var s = B();
    return a(s, () => k("fill"), null), a(s, () => k("stroke"), null), a(s, m(v, {
      get when() {
        return h();
      },
      get children() {
        var t = U();
        return a(t, h), d(() => n(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return g();
      },
      get children() {
        var t = q();
        return t.firstChild, a(t, g, null), d(() => n(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return $();
      },
      get children() {
        var t = A();
        return t.firstChild, a(t, $, null), d(() => n(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  R as StatusPaint,
  R as default
};
