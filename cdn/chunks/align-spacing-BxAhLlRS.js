import { as as Y, aB as s, aL as i, aE as y, aK as o, c2 as Q, at as p, s as c, c3 as k, aT as H, aH as T, c4 as L, c5 as U, aS as W, aJ as X } from "./index-CP_YNGrL.js";
import { M as Z } from "./math-number-input-CoSPnev0.js";
import { a as tt, b as et, c as at, d as it, e as st, f as nt, g as lt, h as ot } from "./align-vertical-space-around-DbJLJPWy.js";
const w = "yappy.pv.spacingGap", M = 10, ct = () => {
  try {
    const l = Number(localStorage.getItem(w));
    return localStorage.getItem(w) !== null && Number.isFinite(l) && l >= 0 ? l : M;
  } catch {
    return M;
  }
}, [S, rt] = Y(ct());
function dt(l) {
  if (typeof l != "number" || !Number.isFinite(l) || l < 0) return !1;
  rt(l);
  try {
    localStorage.setItem(w, String(l));
  } catch {
  }
  return !0;
}
var gt = /* @__PURE__ */ T('<div class=pv-spacing data-testid=pv-spacing><div class=pv-spacing-title></div><div class=pv-seg role=radiogroup></div><div class=pv-spacing-title></div><div class=pv-spacing-row></div><div class=pv-spacing-title></div><div class=pv-spacing-row><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-v></button><span class=pv-sep></span><label class=pv-field><span class=pv-field-label></span><span class=pv-field-input data-testid=pv-space-gap></span><span class=pv-spacing-unit></span></label><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-v></button></div><div class=pv-spacing-hint data-testid=pv-spacing-hint>'), pt = /* @__PURE__ */ T("<button class=pv-seg-btn role=radio>"), vt = /* @__PURE__ */ T('<button class="pv-icon pv-spacing-btn">');
const ut = ["px", "mm", "in"], mt = () => {
  const l = () => {
    const n = c.globalSettings.measurementUnit;
    return n && ut.includes(n) ? n : "px";
  }, $ = () => W(1, l()), P = () => Math.round(S() * $() * 1e3) / 1e3, j = (n) => {
    Number.isFinite(n) && n >= 0 && dt(n / $());
  }, x = () => c.alignToArtboard ? "artboard" : c.alignToKeyObject ? "key" : "selection", B = (n) => {
    n === "key" ? L(!0) : n === "artboard" ? U(!0) : (L(!1), U(!1));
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
    var n = gt(), z = n.firstChild, m = z.nextSibling, A = m.nextSibling, F = A.nextSibling, N = F.nextSibling, C = N.nextSibling, v = C.firstChild, u = v.nextSibling, R = u.nextSibling, f = R.nextSibling, E = f.firstChild, G = E.nextSibling, V = G.nextSibling, b = f.nextSibling, h = b.nextSibling, J = C.nextSibling;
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
    })())), s(A, () => i("workspace.alignTo.distribute")), s(F, () => O.map((t) => (() => {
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
    })())), s(N, () => i("workspace.spacing.title")), v.$$click = () => k("horizontal"), s(v, p(st, {
      size: 15
    })), u.$$click = () => k("vertical"), s(u, p(nt, {
      size: 15
    })), s(E, () => i("workspace.spacing.gap")), s(G, p(Z, {
      get value() {
        return P();
      },
      onCommit: j,
      min: 0,
      step: 1,
      get title() {
        return i("workspace.spacing.gapField");
      },
      live: !1
    })), s(V, l), b.$$click = () => k("horizontal", S()), s(b, p(lt, {
      size: 15
    })), h.$$click = () => k("vertical", S()), s(h, p(ot, {
      size: 15
    })), s(J, (() => {
      var t = H(() => !!c.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : H(() => !!c.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), y((t) => {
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
    }), n;
  })();
};
X(["click"]);
export {
  mt as AlignSpacing,
  mt as default
};
