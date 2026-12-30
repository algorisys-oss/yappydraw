import { ah as J, aq as s, az as i, at as y, aB as o, c5 as Q, ai as p, s as c, c6 as k, aA as U, aw as $, c7 as H, c8 as L, aC as W, ay as X } from "./index-BfaWHEdm.js";
import { M as Z } from "./math-number-input-Dw-ZaRKT.js";
import { a as tt, b as et, c as at, d as it, e as st, f as nt, g as lt, h as ot } from "./align-vertical-space-around-pJYXH8G1.js";
const S = "yappy.pv.spacingGap", M = 10, ct = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : M;
  } catch {
    return M;
  }
}, [w, rt] = J(ct());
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
  }, T = () => W(1, n()), P = () => Math.round(w() * T() * 1e3) / 1e3, j = (l) => {
    Number.isFinite(l) && l >= 0 && dt(l / T());
  }, x = () => c.alignToArtboard ? "artboard" : c.alignToKeyObject ? "key" : "selection", B = (l) => {
    l === "key" ? H(!0) : l === "artboard" ? L(!0) : (H(!1), L(!1));
  }, _ = () => c.alignToArtboard ? 2 : 3, D = [{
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
    var l = gt(), z = l.firstChild, m = z.nextSibling, A = m.nextSibling, C = A.nextSibling, F = C.nextSibling, N = F.nextSibling, v = N.firstChild, u = v.nextSibling, R = u.nextSibling, f = R.nextSibling, G = f.firstChild, I = G.nextSibling, V = I.nextSibling, b = f.nextSibling, h = b.nextSibling, Y = N.nextSibling;
    return s(z, () => i("workspace.alignTo.title")), s(m, () => D.map((t) => (() => {
      var a = pt();
      return a.$$click = () => B(t.id), s(a, () => i(t.key)), y((e) => {
        var r = x() === t.id, d = x() === t.id, g = `pv-align-to-${t.id}`;
        return r !== e.e && a.classList.toggle("is-on", e.e = r), d !== e.t && o(a, "aria-checked", e.t = d), g !== e.a && o(a, "data-testid", e.a = g), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(C, () => O.map((t) => (() => {
      var a = vt();
      return a.$$click = () => Q(t.type, t.edge), s(a, p(t.icon, {
        size: 15
      })), y((e) => {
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
    })), s(G, () => i("workspace.spacing.gap")), s(I, p(Z, {
      get value() {
        return P();
      },
      onCommit: j,
      min: 0,
      step: 1,
      get title() {
        return i("workspace.spacing.gapField");
      },
      live: !1,
      get unit() {
        return n();
      }
    })), s(V, n), b.$$click = () => k("horizontal", w()), s(b, p(lt, {
      size: 15
    })), h.$$click = () => k("vertical", w()), s(h, p(ot, {
      size: 15
    })), s(Y, (() => {
      var t = U(() => !!c.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : U(() => !!c.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), y((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), r = c.selection.length < _(), d = i("workspace.spacing.equalV"), g = c.selection.length < _(), q = i("workspace.spacing.gapField"), E = i("workspace.spacing.gapH"), K = i("workspace.spacing.gapV");
      return a !== t.e && o(m, "aria-label", t.e = a), e !== t.t && o(v, "title", t.t = e), r !== t.a && (v.disabled = t.a = r), d !== t.o && o(u, "title", t.o = d), g !== t.i && (u.disabled = t.i = g), q !== t.n && o(f, "title", t.n = q), E !== t.s && o(b, "title", t.s = E), K !== t.h && o(h, "title", t.h = K), t;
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
