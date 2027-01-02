import { al as d, at as y, au as j, aB as _, ay as n, aA as l, aD as g, aJ as c, s as P, a$ as X, b0 as Y, aL as q } from "./index-BwPsgkH3.js";
import { o as H } from "./use-escape-DhZDVK2i.js";
var N = /* @__PURE__ */ c("<label>Count<input type=number min=2 max=200>"), Q = /* @__PURE__ */ c("<label>Radius<input type=number min=0 step=10>"), U = /* @__PURE__ */ c("<label>Face center<input type=checkbox>"), V = /* @__PURE__ */ c("<label>Rows<input type=number min=1 max=100>"), W = /* @__PURE__ */ c("<label>Columns<input type=number min=1 max=100>"), Z = /* @__PURE__ */ c("<label>Gap<input type=number min=0 step=5>"), ee = /* @__PURE__ */ c('<div style=position:fixed;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;z-index:20000><div style="width:320px;background:var(--bg-panel, #fff);color:var(--text-primary, #1f2937);border-radius:12px;padding:16px;box-shadow:0 12px 40px rgba(0,0,0,0.25);display:flex;flex-direction:column;gap:12px"><div style=font-weight:600;font-size:15px>Repeat</div><div style=display:flex;gap:6px><button class=icon-btn style="flex:1;padding:6px;border-radius:6px;border:1px solid var(--border-color,#d1d5db);cursor:pointer">Radial</button><button class=icon-btn style="flex:1;padding:6px;border-radius:6px;border:1px solid var(--border-color,#d1d5db);cursor:pointer">Grid</button></div><div style=display:flex;justify-content:flex-end;gap:8px;margin-top:4px><button style="padding:6px 14px;border-radius:6px;border:1px solid var(--border-color,#d1d5db);background:transparent;color:inherit;cursor:pointer">Cancel</button><button style="padding:6px 14px;border-radius:6px;border:none;background:var(--accent,#3b82f6);color:#fff;cursor:pointer">Apply');
const [C, k] = d(!1), ae = () => k(!0), ne = C, ie = () => {
  H(C, () => k(!1));
  const [s, S] = d("radial"), [w, z] = d(6), [R, G] = d(120), [T, O] = d(!0), [I, A] = d(3), [M, F] = d(3), [x, L] = d(20), v = () => k(!1), B = () => {
    if (P.selection.length === 0) {
      v();
      return;
    }
    s() === "radial" ? X(w(), {
      radius: R(),
      faceCenter: T()
    }) : Y(I(), M(), {
      gapX: x(),
      gapY: x()
    }), v();
  }, u = {
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    gap: "10px",
    "font-size": "13px",
    color: "var(--text-primary, #1f2937)"
  }, p = {
    width: "90px",
    padding: "4px 6px",
    "border-radius": "6px",
    border: "1px solid var(--border-color, #d1d5db)",
    background: "var(--bg-secondary, #fff)",
    color: "inherit"
  };
  return y(_, {
    get when() {
      return C();
    },
    get children() {
      var f = ee(), $ = f.firstChild, J = $.firstChild, D = J.nextSibling, b = D.firstChild, m = b.nextSibling, h = D.nextSibling, E = h.firstChild, K = E.nextSibling;
      return f.$$click = (t) => {
        t.target === t.currentTarget && v();
      }, b.$$click = () => S("radial"), m.$$click = () => S("grid"), j($, y(_, {
        get when() {
          return s() === "radial";
        },
        get children() {
          return [(() => {
            var t = N(), a = t.firstChild, r = a.nextSibling;
            return r.$$input = (e) => z(Math.max(2, parseInt(e.currentTarget.value) || 2)), n((e) => {
              var i = u, o = p;
              return e.e = l(t, i, e.e), e.t = l(r, o, e.t), e;
            }, {
              e: void 0,
              t: void 0
            }), n(() => r.value = w()), t;
          })(), (() => {
            var t = Q(), a = t.firstChild, r = a.nextSibling;
            return r.$$input = (e) => G(Math.max(0, parseInt(e.currentTarget.value) || 0)), n((e) => {
              var i = u, o = p;
              return e.e = l(t, i, e.e), e.t = l(r, o, e.t), e;
            }, {
              e: void 0,
              t: void 0
            }), n(() => r.value = R()), t;
          })(), (() => {
            var t = U(), a = t.firstChild, r = a.nextSibling;
            return r.addEventListener("change", (e) => O(e.currentTarget.checked)), n((e) => l(t, u, e)), n(() => r.checked = T()), t;
          })()];
        }
      }), h), j($, y(_, {
        get when() {
          return s() === "grid";
        },
        get children() {
          return [(() => {
            var t = V(), a = t.firstChild, r = a.nextSibling;
            return r.$$input = (e) => A(Math.max(1, parseInt(e.currentTarget.value) || 1)), n((e) => {
              var i = u, o = p;
              return e.e = l(t, i, e.e), e.t = l(r, o, e.t), e;
            }, {
              e: void 0,
              t: void 0
            }), n(() => r.value = I()), t;
          })(), (() => {
            var t = W(), a = t.firstChild, r = a.nextSibling;
            return r.$$input = (e) => F(Math.max(1, parseInt(e.currentTarget.value) || 1)), n((e) => {
              var i = u, o = p;
              return e.e = l(t, i, e.e), e.t = l(r, o, e.t), e;
            }, {
              e: void 0,
              t: void 0
            }), n(() => r.value = M()), t;
          })(), (() => {
            var t = Z(), a = t.firstChild, r = a.nextSibling;
            return r.$$input = (e) => L(Math.max(0, parseInt(e.currentTarget.value) || 0)), n((e) => {
              var i = u, o = p;
              return e.e = l(t, i, e.e), e.t = l(r, o, e.t), e;
            }, {
              e: void 0,
              t: void 0
            }), n(() => r.value = x()), t;
          })()];
        }
      }), h), E.$$click = v, K.$$click = B, n((t) => {
        var a = s() === "radial" ? "var(--accent,#3b82f6)" : "transparent", r = s() === "radial" ? "#fff" : "inherit", e = s() === "grid" ? "var(--accent,#3b82f6)" : "transparent", i = s() === "grid" ? "#fff" : "inherit";
        return a !== t.e && g(b, "background", t.e = a), r !== t.t && g(b, "color", t.t = r), e !== t.a && g(m, "background", t.a = e), i !== t.o && g(m, "color", t.o = i), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), f;
    }
  });
};
q(["click", "input"]);
export {
  ie as RepeatDialog,
  ae as openRepeatDialog,
  ne as repeatDialogOpen
};
