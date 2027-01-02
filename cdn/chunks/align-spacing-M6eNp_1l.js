import { an as J, aw as s, ax as i, aA as w, aB as l, ca as Q, av as p, s as g, cb as k, b9 as W, aU as q, aL as $, cc as L, cd as H, bc as X, aN as Z } from "./index-DWLrgdNT.js";
import { M as tt } from "./math-number-input-Dfputmy6.js";
import { a as et, b as at, c as it, d as st, e as nt, f as lt, g as ot, h as ct } from "./align-vertical-space-around-CcTbmC0U.js";
const S = "yappy.pv.spacingGap", M = 10, rt = () => {
  try {
    const n = Number(localStorage.getItem(S));
    return localStorage.getItem(S) !== null && Number.isFinite(n) && n >= 0 ? n : M;
  } catch {
    return M;
  }
}, [y, dt] = J(rt());
function gt(n) {
  if (typeof n != "number" || !Number.isFinite(n) || n < 0) return !1;
  dt(n);
  try {
    localStorage.setItem(S, String(n));
  } catch {
  }
  return !0;
}
var pt = /* @__PURE__ */ $('<div class=pv-spacing data-testid=pv-spacing><div class=pv-spacing-title></div><div class=pv-seg role=radiogroup></div><div class=pv-spacing-title></div><div class=pv-spacing-row></div><div class=pv-spacing-title></div><div class=pv-spacing-row><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-equal-v></button><span class=pv-sep></span><label class=pv-field><span class=pv-field-label></span><span class=pv-field-input data-testid=pv-space-gap></span><span class=pv-spacing-unit></span></label><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-h></button><button class="pv-icon pv-spacing-btn"data-testid=pv-space-gap-v></button></div><div class=pv-spacing-hint data-testid=pv-spacing-hint>'), vt = /* @__PURE__ */ $("<button class=pv-seg-btn role=radio>"), bt = /* @__PURE__ */ $('<button class="pv-icon pv-spacing-btn">');
const mt = () => {
  const n = W, T = X, U = () => Math.round(y() * T() * 1e3) / 1e3, j = (o) => {
    Number.isFinite(o) && o >= 0 && gt(o / T());
  }, x = () => g.alignToArtboard ? "artboard" : g.alignToKeyObject ? "key" : "selection", B = (o) => {
    o === "key" ? L(!0) : o === "artboard" ? H(!0) : (L(!1), H(!1));
  }, _ = () => g.alignToArtboard ? 2 : 3, D = [{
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
    var o = pt(), z = o.firstChild, m = z.nextSibling, A = m.nextSibling, F = A.nextSibling, N = F.nextSibling, C = N.nextSibling, v = C.firstChild, b = v.nextSibling, R = b.nextSibling, f = R.nextSibling, G = f.firstChild, E = G.nextSibling, V = E.nextSibling, u = f.nextSibling, h = u.nextSibling, Y = C.nextSibling;
    return s(z, () => i("workspace.alignTo.title")), s(m, () => D.map((t) => (() => {
      var a = vt();
      return a.$$click = () => B(t.id), s(a, () => i(t.key)), w((e) => {
        var c = x() === t.id, r = x() === t.id, d = `pv-align-to-${t.id}`;
        return c !== e.e && a.classList.toggle("is-on", e.e = c), r !== e.t && l(a, "aria-checked", e.t = r), d !== e.a && l(a, "data-testid", e.a = d), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(A, () => i("workspace.alignTo.distribute")), s(F, () => O.map((t) => (() => {
      var a = bt();
      return a.$$click = () => Q(t.type, t.edge), s(a, p(t.icon, {
        size: 15
      })), w((e) => {
        var c = `pv-dist-${t.id}`, r = i(t.key), d = g.selection.length < _();
        return c !== e.e && l(a, "data-testid", e.e = c), r !== e.t && l(a, "title", e.t = r), d !== e.a && (a.disabled = e.a = d), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), a;
    })())), s(N, () => i("workspace.spacing.title")), v.$$click = () => k("horizontal"), s(v, p(nt, {
      size: 15
    })), b.$$click = () => k("vertical"), s(b, p(lt, {
      size: 15
    })), s(G, () => i("workspace.spacing.gap")), s(E, p(tt, {
      get value() {
        return U();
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
    })), s(V, n), u.$$click = () => k("horizontal", y()), s(u, p(ot, {
      size: 15
    })), h.$$click = () => k("vertical", y()), s(h, p(ct, {
      size: 15
    })), s(Y, (() => {
      var t = q(() => !!g.alignToArtboard);
      return () => t() ? i("workspace.alignTo.artboardHint") : q(() => !!g.alignToKeyObject)() ? i("workspace.spacing.fromKey") : i("workspace.spacing.fromFirst");
    })()), w((t) => {
      var a = i("workspace.alignTo.title"), e = i("workspace.spacing.equalH"), c = g.selection.length < _(), r = i("workspace.spacing.equalV"), d = g.selection.length < _(), I = i("workspace.spacing.gapField"), K = i("workspace.spacing.gapH"), P = i("workspace.spacing.gapV");
      return a !== t.e && l(m, "aria-label", t.e = a), e !== t.t && l(v, "title", t.t = e), c !== t.a && (v.disabled = t.a = c), r !== t.o && l(b, "title", t.o = r), d !== t.i && (b.disabled = t.i = d), I !== t.n && l(f, "title", t.n = I), K !== t.s && l(u, "title", t.s = K), P !== t.h && l(h, "title", t.h = P), t;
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
