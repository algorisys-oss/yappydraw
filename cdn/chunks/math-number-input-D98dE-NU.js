import { as as K, aw as S, aM as g, aE as $, bx as p, aH as M, aJ as N } from "./index-D6jHPQov.js";
function C(i, v = 0) {
  if (i == null) return null;
  let s = String(i).trim();
  if (s === "") return null;
  /^[*/]/.test(s) && (s = String(v) + s);
  let a = 0;
  const o = () => s[a], c = () => a >= s.length, u = () => {
    for (; !c() && /\s/.test(s[a]); ) a++;
  }, m = (r) => (u(), o() === "%" ? (a++, r * 0.01 * v) : r), f = () => {
    u();
    const r = o();
    if (r === "+")
      return a++, f();
    if (r === "-")
      return a++, -f();
    if (r === "(") {
      a++;
      const n = h();
      if (u(), o() !== ")") throw new Error("unbalanced parens");
      return a++, m(n);
    }
    const l = a;
    for (; !c() && /[0-9.]/.test(s[a]); ) a++;
    if (a === l) throw new Error("expected number");
    const e = parseFloat(s.slice(l, a));
    if (!isFinite(e)) throw new Error("bad number");
    return m(e);
  }, y = () => {
    let r = f();
    for (; ; ) {
      u();
      const l = o();
      if (l === "*" || l === "/") {
        a++;
        const e = f();
        r = l === "*" ? r * e : r / e;
      } else break;
    }
    return r;
  };
  function h() {
    let r = y();
    for (; ; ) {
      u();
      const l = o();
      if (l === "+" || l === "-") {
        a++;
        const e = y();
        r = l === "+" ? r + e : r - e;
      } else break;
    }
    return r;
  }
  try {
    const r = h();
    return u(), c() && isFinite(r) ? r : null;
  } catch {
    return null;
  }
}
var D = /* @__PURE__ */ M('<span class=mni-wrap><input type=text inputmode=text autocomplete=off><span class=mni-spin><button type=button tabindex=-1 class=mni-btn title="Increase (↑ · Shift ×10)">▴</button><button type=button tabindex=-1 class=mni-btn title="Decrease (↓ · Shift ×10)">▾');
const F = (i) => {
  const [v, s] = K(""), [a, o] = K(!1), c = () => i.value === void 0 ? "" : String(u(i.value));
  S(() => {
    a() || s(c());
  });
  const u = (e) => Math.round(e * 1e4) / 1e4, m = (e) => (i.min !== void 0 && (e = Math.max(i.min, e)), i.max !== void 0 && (e = Math.min(i.max, e)), e), f = () => {
    const e = i.value ?? 0, n = C(v(), e);
    n !== null && i.onCommit(m(n)), o(!1), s(c());
  }, y = /^[+-]?(\d+\.?\d*|\.\d+)$/, h = (e) => {
    if (i.live === !1) return;
    const n = e.trim();
    if (!y.test(n)) return;
    const d = Number(n);
    Number.isFinite(d) && i.onCommit(m(d));
  }, r = (e, n = !1, d = !1) => {
    const w = i.value ?? 0, E = (i.step ?? 1) * (n ? 10 : d ? 0.1 : 1);
    i.onEditStart?.();
    const t = m(u(w + e * E));
    i.onCommit(t), s(String(t));
  }, l = (e, n) => r(e, n.shiftKey, n.altKey || n.ctrlKey || n.metaKey);
  return (() => {
    var e = D(), n = e.firstChild, d = n.nextSibling, w = d.firstChild, E = w.nextSibling;
    return n.$$keydown = (t) => {
      t.stopPropagation(), t.key === "Enter" || t.key === "Tab" ? (f(), t.key === "Enter" && t.currentTarget.blur()) : t.key === "Escape" ? (o(!1), s(c()), t.currentTarget.blur()) : t.key === "ArrowUp" ? (t.preventDefault(), l(1, t)) : t.key === "ArrowDown" && (t.preventDefault(), l(-1, t));
    }, n.addEventListener("blur", f), n.$$input = (t) => {
      const b = t.currentTarget.value;
      s(b), h(b);
    }, n.addEventListener("focus", () => {
      o(!0), i.onEditStart?.();
    }), g(n, "spellcheck", !1), w.$$pointerdown = (t) => {
      t.preventDefault(), r(1, t.shiftKey, t.altKey || t.ctrlKey || t.metaKey);
    }, E.$$pointerdown = (t) => {
      t.preventDefault(), r(-1, t.shiftKey, t.altKey || t.ctrlKey || t.metaKey);
    }, $((t) => {
      var b = i.class, x = i.title, k = i.value === void 0 ? "—" : void 0;
      return b !== t.e && p(n, t.e = b), x !== t.t && g(n, "title", t.t = x), k !== t.a && g(n, "placeholder", t.a = k), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), $(() => n.value = v()), e;
  })();
};
N(["input", "keydown", "pointerdown"]);
export {
  F as M
};
