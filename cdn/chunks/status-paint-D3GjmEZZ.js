import { au as a, at as p, ay as c, az as o, av as r, aB as v, aJ as u, b3 as C, aA as L, b4 as P, s as n, b5 as S, b6 as N, b7 as A, b8 as E, b9 as I } from "./index-lNONXWNm.js";
var M = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), z = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), B = /* @__PURE__ */ u("<span class=pv-status-item>O: "), J = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), O = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const U = () => {
  const m = (s) => {
    const t = () => E(s), l = () => I(s), b = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var d = M(), w = d.firstChild, i = w.nextSibling;
      return a(w, b), o(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), c((e) => {
        var $ = `${b}: ${t() ? r("workspace.status.mixed") : l()}`, x = t() ? "mixed" : l(), y = !!(!t() && C(l())), _ = !!t(), W = t() || C(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return $ !== e.e && o(d, "title", e.e = $), x !== e.t && o(i, "data-color", e.t = x), y !== e.a && i.classList.toggle("is-none", e.a = y), _ !== e.o && i.classList.toggle("is-mixed", e.o = _), e.i = L(i, W, e.i), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), d;
    })();
  }, k = () => n.elements.filter((s) => n.selection.includes(s.id)), f = () => {
    const s = P(k().map((t) => t.opacity), 100);
    return s === null ? null : s === "mixed" ? r("workspace.status.mixed") : `${Math.round(s)}%`;
  }, g = () => {
    const s = k(), t = s.length ? P(s.map((l) => l.strokeWidth), 1) : n.defaultElementStyles.strokeWidth ?? 1;
    return t === null ? null : t === "mixed" ? r("workspace.status.mixed") : `${S(t * N())} ${A()}`;
  }, h = () => n.layers.find((s) => s.id === n.activeLayerId)?.name ?? "";
  return (() => {
    var s = O();
    return a(s, () => m("fill"), null), a(s, () => m("stroke"), null), a(s, p(v, {
      get when() {
        return g();
      },
      get children() {
        var t = z();
        return a(t, g), c(() => o(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, p(v, {
      get when() {
        return f();
      },
      get children() {
        var t = B();
        return t.firstChild, a(t, f, null), c(() => o(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, p(v, {
      get when() {
        return h();
      },
      get children() {
        var t = J();
        return t.firstChild, a(t, h, null), c(() => o(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  U as StatusPaint,
  U as default
};
