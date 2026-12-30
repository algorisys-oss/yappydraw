import { ad as Y, am as s, an as i, aq as y, ar as o, bH as Q, al as p, s as r, bI as k, aK as H, aB as $, bJ as U, bK as D, b0 as W, aD as X } from "./index-PnkwBRZZ.js";
import { M as Z } from "./math-number-input-C2dTRWqF.js";
import { a as tt, b as et, c as at, d as it, e as st, f as nt, g as lt, h as ot } from "./align-vertical-space-around-BAmX97nB.js";
const S = "yappy.pv.spacingGap", L = 10, rt = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : L;
  } catch {
    return L;
  }
}, [w, ct] = Y(rt());
function dt(n) {
  if (typeof n != "number" || !Number.isFinite(n) || n < 0) return !1;
  ct(n);
  try {
    localStorage.setItem(S, String(n));
  } catch {
  }
  return !0;
}
var gt = /* @__PURE__ */ $('<div class=pv-spacing data-testid=pv-spacing><div class=pv-spacing-title></div><div class=pv-seg role=radiogroup></div><div class=pv-spacing-title></div><div class=pv-spacing-row></div><div class=pv-spacing-title></div><div class=pv-spacing-row><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-v></button><span class=pv-sep></span><label class=pv-field><span class=pv-field-label></span><span class=pv-field-input data-testid=pv-space-gap></span><span class=pv-spacing-unit></span></label><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-v></button></div><div class=pv-spacing-hint data-testid=pv-spacing-hint>'), pt = /* @__PURE__ */ $("<button class=pv-seg-btn role=radio>"), vt = /* @__PURE__ */ $('<button class="pv-icon pv-spacing-btn">');
const bt = ["px", "mm", "in"], mt = () => {
  const n = () => {
    const l = r.globalSettings.measurementUnit;
    return l && bt.includes(l) ? l : "px";
  }, T = () => W(1, n()), M = () => Math.round(w() * T() * 1e3) / 1e3, P = (l) => {
    Number.isFinite(l) && l >= 0 && dt(l / T());
  }, x = () => r.alignToArtboard ? "artboard" : r.alignToKeyObject ? "key" : "selection", j = (l) => {
    l === "key" ? U(!0) : l === "artboard" ? D(!0) : (U(!1), D(!1));
  }, _ = () => r.alignToArtboard ? 2 : 3, B = [{
    id: "selection",
    key: "workspace.alignTo.selection"
  }, {
    id: "key",
    key: "workspace.alignTo.key"
  }, {
    id: "artboard",
    key: "workspace.alignTo.artboard"
  }], O = [{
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
    var l = gt(), z = l.firstChild, m = z.nextSibling, A = m.nextSibling, F = A.nextSibling, I = F.nextSibling, K = I.nextSibling, v = K.firstChild, b = v.nextSibling, R = b.nextSibling, f = R.nextSibling, N = f.firstChild, C = N.nextSibling, V = C.nextSibling, u = f.nextSibling, h = u.nextSibling, J = K.nextSibling;
    return s(z, () => i("workspace.alignTo.title")), s(m, () => B.map((t) => (() => {
      var a = pt();
      return a.$$click = () => j(t.id), s(a, () => i(t.key)), y((e) => {
        var c = x() === t.id, d = x() === t.id, g = `pv-align-to-${t.id}`;
        return c !== e.e && a.classList.toggle("is-on", e.e = c), d !== e.t && o(a, "aria-checked", e.t = d), g !== e.a && o(a, "data-testid", e.a = g), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(F, () => O.map((t) => (() => {
      var a = vt();
      return a.$$click = () => Q(t.type, t.edge), s(a, p(t.icon, {
        size: 15
      })), y((e) => {
        var c = `pv-dist-${t.id}`, d = i(t.key), g = r.selection.length < _();
        return c !== e.e && o(a, "data-testid", e.e = c), d !== e.t && o(a, "title", e.t = d), g !== e.a && (a.disabled = e.a = g), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(I, () => i("workspace.spacing.title")), v.$$click = () => k("horizontal"), s(v, p(st, {
      size: 15
    })), b.$$click = () => k("vertical"), s(b, p(nt, {
      size: 15
    })), s(N, () => i("workspace.spacing.gap")), s(C, p(Z, {
      get value() {
        return M();
      },
      onCommit: P,
      min: 0,
      step: 1,
      get title() {
        return i("workspace.spacing.gapField");
      },
      live: !1,
      get unit() {
        return n();
      }
    })), s(V, n), u.$$click = () => k("horizontal", w()), s(u, p(lt, {
      size: 15
    })), h.$$click = () => k("vertical", w()), s(h, p(ot, {
      size: 15
    })), s(J, (() => {
      var t = H(() => !!r.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : H(() => !!r.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), y((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), c = r.selection.length < _(), d = i("workspace.spacing.equalV"), g = r.selection.length < _(), G = i("workspace.spacing.gapField"), q = i("workspace.spacing.gapH"), E = i("workspace.spacing.gapV");
      return a !== t.e && o(m, "aria-label", t.e = a), e !== t.t && o(v, "title", t.t = e), c !== t.a && (v.disabled = t.a = c), d !== t.o && o(b, "title", t.o = d), g !== t.i && (b.disabled = t.i = g), G !== t.n && o(f, "title", t.n = G), q !== t.s && o(u, "title", t.s = q), E !== t.h && o(h, "title", t.h = E), t;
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
