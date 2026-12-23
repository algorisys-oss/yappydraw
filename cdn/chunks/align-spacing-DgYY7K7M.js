import { av as Y, aE as s, aN as i, aH as w, aP as o, c2 as J, aw as p, s as c, c3 as k, aO as H, aK as $, c4 as M, c5 as P, aQ as W, aM as X } from "./index-BA95qIWk.js";
import { M as Z } from "./math-number-input-DLJfy2QY.js";
import { a as tt, b as et, c as at, d as it, e as st, f as nt, g as lt, h as ot } from "./align-vertical-space-around-DDOrbqQ7.js";
const S = "yappy.pv.spacingGap", U = 10, ct = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : U;
  } catch {
    return U;
  }
}, [y, rt] = Y(ct());
function dt(n) {
  if (typeof n != "number" || !Number.isFinite(n) || n < 0) return !1;
  rt(n);
  try {
    localStorage.setItem(S, String(n));
  } catch {
  }
  return !0;
}
var gt = /* @__PURE__ */ $('<div class=pv-spacing data-testid=pv-spacing><div class=pv-spacing-title></div><div class=pv-seg role=radiogroup></div><div class=pv-spacing-title></div><div class=pv-spacing-row></div><div class=pv-spacing-title></div><div class=pv-spacing-row><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-v></button><span class=pv-sep></span><label class=pv-field><span class=pv-field-label></span><span class=pv-field-input data-testid=pv-space-gap></span><span class=pv-spacing-unit></span></label><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-v></button></div><div class=pv-spacing-hint data-testid=pv-spacing-hint>'), pt = /* @__PURE__ */ $("<button class=pv-seg-btn role=radio>"), vt = /* @__PURE__ */ $('<button class="pv-icon pv-spacing-btn">');
const ut = ["px", "mm", "in"], mt = () => {
  const n = () => {
    const l = c.globalSettings.measurementUnit;
    return l && ut.includes(l) ? l : "px";
  }, T = () => W(1, n()), L = () => Math.round(y() * T() * 1e3) / 1e3, O = (l) => {
    Number.isFinite(l) && l >= 0 && dt(l / T());
  }, x = () => c.alignToArtboard ? "artboard" : c.alignToKeyObject ? "key" : "selection", j = (l) => {
    l === "key" ? M(!0) : l === "artboard" ? P(!0) : (M(!1), P(!1));
  }, _ = () => c.alignToArtboard ? 2 : 3, D = [{
    id: "selection",
    key: "workspace.alignTo.selection"
  }, {
    id: "key",
    key: "workspace.alignTo.key"
  }, {
    id: "artboard",
    key: "workspace.alignTo.artboard"
  }], R = [{
    type: "horizontal",
    edge: "start",
    icon: tt,
    key: "workspace.alignTo.distLeft",
    id: "left"
  }, {
    type: "horizontal",
    edge: "end",
    icon: et,
    key: "workspace.alignTo.distRight",
    id: "right"
  }, {
    type: "vertical",
    edge: "start",
    icon: at,
    key: "workspace.alignTo.distTop",
    id: "top"
  }, {
    type: "vertical",
    edge: "end",
    icon: it,
    key: "workspace.alignTo.distBottom",
    id: "bottom"
  }];
  return (() => {
    var l = gt(), z = l.firstChild, m = z.nextSibling, A = m.nextSibling, N = A.nextSibling, F = N.nextSibling, C = F.nextSibling, v = C.firstChild, u = v.nextSibling, V = u.nextSibling, f = V.nextSibling, E = f.firstChild, G = E.nextSibling, B = G.nextSibling, b = f.nextSibling, h = b.nextSibling, Q = C.nextSibling;
    return s(z, () => i("workspace.alignTo.title")), s(m, () => D.map((t) => (() => {
      var a = pt();
      return a.$$click = () => j(t.id), s(a, () => i(t.key)), w((e) => {
        var r = x() === t.id, d = x() === t.id, g = `pv-align-to-${t.id}`;
        return r !== e.e && a.classList.toggle("is-on", e.e = r), d !== e.t && o(a, "aria-checked", e.t = d), g !== e.a && o(a, "data-testid", e.a = g), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(N, () => R.map((t) => (() => {
      var a = vt();
      return a.$$click = () => J(t.type, t.edge), s(a, p(t.icon, {
        size: 15
      })), w((e) => {
        var r = `pv-dist-${t.id}`, d = i(t.key), g = c.selection.length < _();
        return r !== e.e && o(a, "data-testid", e.e = r), d !== e.t && o(a, "title", e.t = d), g !== e.a && (a.disabled = e.a = g), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(F, () => i("workspace.spacing.title")), v.$$click = () => k("horizontal"), s(v, p(st, {
      size: 15
    })), u.$$click = () => k("vertical"), s(u, p(nt, {
      size: 15
    })), s(E, () => i("workspace.spacing.gap")), s(G, p(Z, {
      get value() {
        return L();
      },
      onCommit: O,
      min: 0,
      step: 1,
      get title() {
        return i("workspace.spacing.gapField");
      },
      live: !1,
      get unit() {
        return n();
      }
    })), s(B, n), b.$$click = () => k("horizontal", y()), s(b, p(lt, {
      size: 15
    })), h.$$click = () => k("vertical", y()), s(h, p(ot, {
      size: 15
    })), s(Q, (() => {
      var t = H(() => !!c.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : H(() => !!c.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), w((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), r = c.selection.length < _(), d = i("workspace.spacing.equalV"), g = c.selection.length < _(), I = i("workspace.spacing.gapField"), K = i("workspace.spacing.gapH"), q = i("workspace.spacing.gapV");
      return a !== t.e && o(m, "aria-label", t.e = a), e !== t.t && o(v, "title", t.t = e), r !== t.a && (v.disabled = t.a = r), d !== t.o && o(u, "title", t.o = d), g !== t.i && (u.disabled = t.i = g), I !== t.n && o(f, "title", t.n = I), K !== t.s && o(b, "title", t.s = K), q !== t.h && o(h, "title", t.h = q), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0,
      h: void 0
    }), l;
  })();
};
X(["click"]);
export {
  mt as AlignSpacing,
  mt as default
};
