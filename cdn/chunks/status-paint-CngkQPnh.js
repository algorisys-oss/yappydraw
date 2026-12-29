import { aF as a, ax as m, aI as d, aQ as o, aO as r, aK as v, aL as u, aS as C, aT as L, aU as S, s as n, aV as I, aW as N, aX as P, aR as U } from "./index-9Ko2yRMJ.js";
var E = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), M = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), O = /* @__PURE__ */ u("<span class=pv-status-item>O: "), R = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), T = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const F = () => {
  const k = (s) => {
    const t = () => N(s), l = () => P(s), c = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var p = E(), w = p.firstChild, i = w.nextSibling;
      return a(w, c), o(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), d((e) => {
        var $ = `${c}: ${t() ? r("workspace.status.mixed") : l()}`, y = t() ? "mixed" : l(), b = !!(!t() && C(l())), _ = !!t(), W = t() || C(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return $ !== e.e && o(p, "title", e.e = $), y !== e.t && o(i, "data-color", e.t = y), b !== e.a && i.classList.toggle("is-none", e.a = b), _ !== e.o && i.classList.toggle("is-mixed", e.o = _), e.i = L(i, W, e.i), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), p;
    })();
  }, f = () => n.elements.filter((s) => n.selection.includes(s.id)), g = () => {
    const s = S(f().map((t) => t.opacity), 100);
    return s === null ? null : s === "mixed" ? r("workspace.status.mixed") : `${Math.round(s)}%`;
  }, h = () => {
    const s = f(), t = s.length ? S(s.map((c) => c.strokeWidth), 1) : n.defaultElementStyles.strokeWidth ?? 1;
    if (t === null) return null;
    if (t === "mixed") return r("workspace.status.mixed");
    const l = n.globalSettings.measurementUnit ?? "px";
    return `${I(U(t, l))} ${l}`;
  }, x = () => n.layers.find((s) => s.id === n.activeLayerId)?.name ?? "";
  return (() => {
    var s = T();
    return a(s, () => k("fill"), null), a(s, () => k("stroke"), null), a(s, m(v, {
      get when() {
        return h();
      },
      get children() {
        var t = M();
        return a(t, h), d(() => o(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return g();
      },
      get children() {
        var t = O();
        return t.firstChild, a(t, g, null), d(() => o(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return x();
      },
      get children() {
        var t = R();
        return t.firstChild, a(t, x, null), d(() => o(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  F as StatusPaint,
  F as default
};
