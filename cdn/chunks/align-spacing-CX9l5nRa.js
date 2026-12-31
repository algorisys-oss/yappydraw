import { ad as J, am as s, an as i, aq as y, ar as l, c1 as Q, al as p, s as g, c2 as k, a$ as W, aK as P, aB as $, c3 as D, c4 as H, b2 as X, aD as Z } from "./index-CR5psdGO.js";
import { M as tt } from "./math-number-input-BHj75RVP.js";
import { a as et, b as at, c as it, d as st, e as nt, f as lt, g as ot, h as rt } from "./align-vertical-space-around-6pJ1yGw3.js";
const S = "yappy.pv.spacingGap", L = 10, ct = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : L;
  } catch {
    return L;
  }
}, [w, dt] = J(ct());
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
  const n = W, T = X, M = () => Math.round(w() * T() * 1e3) / 1e3, j = (o) => {
    Number.isFinite(o) && o >= 0 && gt(o / T());
  }, z = () => g.alignToArtboard ? "artboard" : g.alignToKeyObject ? "key" : "selection", B = (o) => {
    o === "key" ? D(!0) : o === "artboard" ? H(!0) : (D(!1), H(!1));
  }, _ = () => g.alignToArtboard ? 2 : 3, O = [{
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
    var o = pt(), x = o.firstChild, m = x.nextSibling, A = m.nextSibling, F = A.nextSibling, C = F.nextSibling, G = C.nextSibling, v = G.firstChild, u = v.nextSibling, U = u.nextSibling, f = U.nextSibling, K = f.firstChild, N = K.nextSibling, V = N.nextSibling, b = f.nextSibling, h = b.nextSibling, Y = G.nextSibling;
    return s(x, () => i("workspace.alignTo.title")), s(m, () => O.map((t) => (() => {
      var a = vt();
      return a.$$click = () => B(t.id), s(a, () => i(t.key)), y((e) => {
        var r = z() === t.id, c = z() === t.id, d = `pv-align-to-${t.id}`;
        return r !== e.e && a.classList.toggle("is-on", e.e = r), c !== e.t && l(a, "aria-checked", e.t = c), d !== e.a && l(a, "data-testid", e.a = d), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(F, () => R.map((t) => (() => {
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
    })), s(K, () => i("workspace.spacing.gap")), s(N, p(tt, {
      get value() {
        return M();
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
    })), s(V, n), b.$$click = () => k("horizontal", w()), s(b, p(ot, {
      size: 15
    })), h.$$click = () => k("vertical", w()), s(h, p(rt, {
      size: 15
    })), s(Y, (() => {
      var t = P(() => !!g.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : P(() => !!g.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), y((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), r = g.selection.length < _(), c = i("workspace.spacing.equalV"), d = g.selection.length < _(), q = i("workspace.spacing.gapField"), E = i("workspace.spacing.gapH"), I = i("workspace.spacing.gapV");
      return a !== t.e && l(m, "aria-label", t.e = a), e !== t.t && l(v, "title", t.t = e), r !== t.a && (v.disabled = t.a = r), c !== t.o && l(u, "title", t.o = c), d !== t.i && (u.disabled = t.i = d), q !== t.n && l(f, "title", t.n = q), E !== t.s && l(b, "title", t.s = E), I !== t.h && l(h, "title", t.h = I), t;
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
