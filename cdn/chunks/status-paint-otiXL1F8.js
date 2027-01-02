import { aw as a, av as p, aA as c, aB as o, ax as r, aD as v, aL as u, b5 as _, aC as W, b6 as L, s as n, b7 as S, b8 as N, b9 as A, ba as E, bb as I } from "./index-DWLrgdNT.js";
var M = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), B = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), D = /* @__PURE__ */ u("<span class=pv-status-item>O: "), O = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), R = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const j = () => {
  const m = (s) => {
    const t = () => E(s), l = () => I(s), h = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var d = M(), w = d.firstChild, i = w.nextSibling;
      return a(w, h), o(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), c((e) => {
        var x = `${h}: ${t() ? r("workspace.status.mixed") : l()}`, $ = t() ? "mixed" : l(), y = !!(!t() && _(l())), C = !!t(), P = t() || _(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return x !== e.e && o(d, "title", e.e = x), $ !== e.t && o(i, "data-color", e.t = $), y !== e.a && i.classList.toggle("is-none", e.a = y), C !== e.o && i.classList.toggle("is-mixed", e.o = C), e.i = W(i, P, e.i), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), d;
    })();
  }, k = () => n.elements.filter((s) => n.selection.includes(s.id)), f = () => {
    const s = L(k().map((t) => t.opacity), 100);
    return s === null ? null : s === "mixed" ? r("workspace.status.mixed") : `${Math.round(s)}%`;
  }, g = () => {
    const s = k(), t = s.length ? L(s.map((l) => l.strokeWidth), 1) : n.defaultElementStyles.strokeWidth ?? 1;
    return t === null ? null : t === "mixed" ? r("workspace.status.mixed") : `${S(t * N())} ${A()}`;
  }, b = () => n.layers.find((s) => s.id === n.activeLayerId)?.name ?? "";
  return (() => {
    var s = R();
    return a(s, () => m("fill"), null), a(s, () => m("stroke"), null), a(s, p(v, {
      get when() {
        return g();
      },
      get children() {
        var t = B();
        return a(t, g), c(() => o(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, p(v, {
      get when() {
        return f();
      },
      get children() {
        var t = D();
        return t.firstChild, a(t, f, null), c(() => o(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, p(v, {
      get when() {
        return b();
      },
      get children() {
        var t = O();
        return t.firstChild, a(t, b, null), c(() => o(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  j as StatusPaint,
  j as default
};
