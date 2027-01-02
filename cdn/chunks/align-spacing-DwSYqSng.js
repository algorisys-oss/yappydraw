import { al as Y, au as s, av as i, ay as y, az as l, c8 as Q, at as p, s as g, c9 as k, b7 as W, aS as q, aJ as $, ca as L, cb as H, ba as X, aL as Z } from "./index-BwPsgkH3.js";
import { M as tt } from "./math-number-input-YauKF75Z.js";
import { a as et, b as at, c as it, d as st, e as nt, f as lt, g as ot, h as rt } from "./align-vertical-space-around-BtPeRJLx.js";
const S = "yappy.pv.spacingGap", M = 10, ct = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : M;
  } catch {
    return M;
  }
}, [w, dt] = Y(ct());
function gt(n) {
  if (typeof n != "number" || !Number.isFinite(n) || n < 0) return !1;
  dt(n);
  try {
    localStorage.setItem(S, String(n));
  } catch {
  }
  return !0;
}
var pt = /* @__PURE__ */ $('<div class=pv-spacing data-testid=pv-spacing><div class=pv-spacing-title></div><div class=pv-seg role=radiogroup></div><div class=pv-spacing-title></div><div class=pv-spacing-row></div><div class=pv-spacing-title></div><div class=pv-spacing-row><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-v></button><span class=pv-sep></span><label class=pv-field><span class=pv-field-label></span><span class=pv-field-input data-testid=pv-space-gap></span><span class=pv-spacing-unit></span></label><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-v></button></div><div class=pv-spacing-hint data-testid=pv-spacing-hint>'), vt = /* @__PURE__ */ $("<button class=pv-seg-btn role=radio>"), ut = /* @__PURE__ */ $('<button class="pv-icon pv-spacing-btn">');
const mt = () => {
  const n = W, T = X, j = () => Math.round(w() * T() * 1e3) / 1e3, D = (o) => {
    Number.isFinite(o) && o >= 0 && gt(o / T());
  }, z = () => g.alignToArtboard ? "artboard" : g.alignToKeyObject ? "key" : "selection", O = (o) => {
    o === "key" ? L(!0) : o === "artboard" ? H(!0) : (L(!1), H(!1));
  }, _ = () => g.alignToArtboard ? 2 : 3, R = [{
    id: "selection",
    key: "workspace.alignTo.selection"
  }, {
    id: "key",
    key: "workspace.alignTo.key"
  }, {
    id: "artboard",
    key: "workspace.alignTo.artboard"
  }], U = [{
    type: "horizontal",
    edge: "start",
    icon: et,
    key: "workspace.alignTo.distLeft",
    id: "left"
  }, {
    type: "horizontal",
    edge: "end",
    icon: at,
    key: "workspace.alignTo.distRight",
    id: "right"
  }, {
    type: "vertical",
    edge: "start",
    icon: it,
    key: "workspace.alignTo.distTop",
    id: "top"
  }, {
    type: "vertical",
    edge: "end",
    icon: st,
    key: "workspace.alignTo.distBottom",
    id: "bottom"
  }];
  return (() => {
    var o = pt(), x = o.firstChild, m = x.nextSibling, A = m.nextSibling, F = A.nextSibling, C = F.nextSibling, G = C.nextSibling, v = G.firstChild, u = v.nextSibling, V = u.nextSibling, f = V.nextSibling, N = f.firstChild, E = N.nextSibling, B = E.nextSibling, b = f.nextSibling, h = b.nextSibling, J = G.nextSibling;
    return s(x, () => i("workspace.alignTo.title")), s(m, () => R.map((t) => (() => {
      var a = vt();
      return a.$$click = () => O(t.id), s(a, () => i(t.key)), y((e) => {
        var r = z() === t.id, c = z() === t.id, d = `pv-align-to-${t.id}`;
        return r !== e.e && a.classList.toggle("is-on", e.e = r), c !== e.t && l(a, "aria-checked", e.t = c), d !== e.a && l(a, "data-testid", e.a = d), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(F, () => U.map((t) => (() => {
      var a = ut();
      return a.$$click = () => Q(t.type, t.edge), s(a, p(t.icon, {
        size: 15
      })), y((e) => {
        var r = `pv-dist-${t.id}`, c = i(t.key), d = g.selection.length < _();
        return r !== e.e && l(a, "data-testid", e.e = r), c !== e.t && l(a, "title", e.t = c), d !== e.a && (a.disabled = e.a = d), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(C, () => i("workspace.spacing.title")), v.$$click = () => k("horizontal"), s(v, p(nt, {
      size: 15
    })), u.$$click = () => k("vertical"), s(u, p(lt, {
      size: 15
    })), s(N, () => i("workspace.spacing.gap")), s(E, p(tt, {
      get value() {
        return j();
      },
      onCommit: D,
      min: 0,
      step: 1,
      get title() {
        return i("workspace.spacing.gapField");
      },
      live: !1,
      get unit() {
        return n();
      }
    })), s(B, n), b.$$click = () => k("horizontal", w()), s(b, p(ot, {
      size: 15
    })), h.$$click = () => k("vertical", w()), s(h, p(rt, {
      size: 15
    })), s(J, (() => {
      var t = q(() => !!g.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : q(() => !!g.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), y((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), r = g.selection.length < _(), c = i("workspace.spacing.equalV"), d = g.selection.length < _(), I = i("workspace.spacing.gapField"), K = i("workspace.spacing.gapH"), P = i("workspace.spacing.gapV");
      return a !== t.e && l(m, "aria-label", t.e = a), e !== t.t && l(v, "title", t.t = e), r !== t.a && (v.disabled = t.a = r), c !== t.o && l(u, "title", t.o = c), d !== t.i && (u.disabled = t.i = d), I !== t.n && l(f, "title", t.n = I), K !== t.s && l(b, "title", t.s = K), P !== t.h && l(h, "title", t.h = P), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0,
      h: void 0
    }), o;
  })();
};
Z(["click"]);
export {
  mt as AlignSpacing,
  mt as default
};
