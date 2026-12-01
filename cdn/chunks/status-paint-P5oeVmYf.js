import { aB as a, at as m, aE as d, aK as o, aL as r, aG as v, aH as u, aM as C, aN as W, aO as S, s as n, aP as N, aQ as P, aR as E, aS as M } from "./index-CP_YNGrL.js";
var I = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), O = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), R = /* @__PURE__ */ u("<span class=pv-status-item>O: "), U = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), A = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const G = () => {
  const k = (s) => {
    const t = () => P(s), l = () => E(s), c = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var p = I(), x = p.firstChild, i = x.nextSibling;
      return a(x, c), o(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), d((e) => {
        var $ = `${c}: ${t() ? r("workspace.status.mixed") : l()}`, y = t() ? "mixed" : l(), b = !!(!t() && C(l())), _ = !!t(), L = t() || C(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return $ !== e.e && o(p, "title", e.e = $), y !== e.t && o(i, "data-color", e.t = y), b !== e.a && i.classList.toggle("is-none", e.a = b), _ !== e.o && i.classList.toggle("is-mixed", e.o = _), e.i = W(i, L, e.i), e;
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
    return `${N(M(t, l))} ${l}`;
  }, w = () => n.layers.find((s) => s.id === n.activeLayerId)?.name ?? "";
  return (() => {
    var s = A();
    return a(s, () => k("fill"), null), a(s, () => k("stroke"), null), a(s, m(v, {
      get when() {
        return h();
      },
      get children() {
        var t = O();
        return a(t, h), d(() => o(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return g();
      },
      get children() {
        var t = R();
        return t.firstChild, a(t, g, null), d(() => o(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, m(v, {
      get when() {
        return w();
      },
      get children() {
        var t = U();
        return t.firstChild, a(t, w, null), d(() => o(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  G as StatusPaint,
  G as default
};
