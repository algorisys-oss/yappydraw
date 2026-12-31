import { am as a, al as p, aq as c, ar as o, an as r, at as m, aB as u, aX as C, as as L, aY as P, s as n, aZ as S, a_ as N, a$ as E, b0 as I, b1 as M } from "./index-D-XaAla4.js";
var q = /* @__PURE__ */ u("<span class=pv-paint><span class=pv-paint-label></span><span class=pv-chip>"), A = /* @__PURE__ */ u("<span class=pv-status-item data-testid=pv-status-stroke-width>"), B = /* @__PURE__ */ u("<span class=pv-status-item>O: "), O = /* @__PURE__ */ u("<span class=pv-status-item>▤ "), R = /* @__PURE__ */ u('<div class="status-section pv-status"data-testid=pv-status>');
const X = () => {
  const v = (s) => {
    const t = () => I(s), l = () => M(s), $ = s === "fill" ? r("workspace.status.fill") : r("workspace.status.stroke");
    return (() => {
      var d = q(), w = d.firstChild, i = w.nextSibling;
      return a(w, $), o(i, "data-testid", `pv-status-${s}`), i.classList.toggle("is-stroke", s === "stroke"), c((e) => {
        var x = `${$}: ${t() ? r("workspace.status.mixed") : l()}`, b = t() ? "mixed" : l(), y = !!(!t() && C(l())), _ = !!t(), W = t() || C(l()) ? void 0 : {
          [s === "fill" ? "background" : "border-color"]: l()
        };
        return x !== e.e && o(d, "title", e.e = x), b !== e.t && o(i, "data-color", e.t = b), y !== e.a && i.classList.toggle("is-none", e.a = y), _ !== e.o && i.classList.toggle("is-mixed", e.o = _), e.i = L(i, W, e.i), e;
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
    return t === null ? null : t === "mixed" ? r("workspace.status.mixed") : `${S(t * N())} ${E()}`;
  }, h = () => n.layers.find((s) => s.id === n.activeLayerId)?.name ?? "";
  return (() => {
    var s = R();
    return a(s, () => v("fill"), null), a(s, () => v("stroke"), null), a(s, p(m, {
      get when() {
        return g();
      },
      get children() {
        var t = A();
        return a(t, g), c(() => o(t, "title", r("workspace.status.strokeWidth"))), t;
      }
    }), null), a(s, p(m, {
      get when() {
        return f();
      },
      get children() {
        var t = B();
        return t.firstChild, a(t, f, null), c(() => o(t, "title", r("workspace.status.opacity"))), t;
      }
    }), null), a(s, p(m, {
      get when() {
        return h();
      },
      get children() {
        var t = O();
        return t.firstChild, a(t, h, null), c(() => o(t, "title", r("workspace.status.layer"))), t;
      }
    }), null), s;
  })();
};
export {
  X as StatusPaint,
  X as default
};
