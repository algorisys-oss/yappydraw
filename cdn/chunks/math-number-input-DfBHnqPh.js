import { av as k, az as S, aP as g, aH as K, bt as C, aK as M, aM as N } from "./index-CbidsOFD.js";
const $ = { px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 960 / 25.4, in: 96 };
function D(i, b = 0, u = {}) {
  if (i == null) return null;
  let s = String(i).trim();
  if (s === "") return null;
  /^[*/]/.test(s) && (s = String(b) + s);
  let r = 0;
  const c = () => s[r], f = () => r >= s.length, o = () => {
    for (; !f() && /\s/.test(s[r]); ) r++;
  }, h = (t) => (o(), c() === "%" ? (r++, t * 0.01 * b) : t), E = (t) => {
    o();
    const n = s.slice(r), a = /^(px|pt|pc|mm|cm|in|"|°|deg)(?![a-z])/i.exec(n);
    if (!a) return t;
    r += a[1].length;
    const l = a[1].toLowerCase();
    if (l === "°" || l === "deg") return t;
    if (!u.unit) throw new Error("no unit in this field");
    return t * $[l === '"' ? "in" : l] / $[u.unit];
  }, m = () => {
    o();
    const t = c();
    if (t === "+")
      return r++, m();
    if (t === "-")
      return r++, -m();
    if (t === "(") {
      r++;
      const v = y();
      if (o(), c() !== ")") throw new Error("unbalanced parens");
      return r++, h(v);
    }
    const n = r;
    for (; !f() && (/[0-9.]/.test(s[r]) || s[r] === "," && /[0-9]/.test(s[r + 1] ?? "") && r > n); ) r++;
    if (r === n) throw new Error("expected number");
    const a = s.slice(n, r).replace(",", ".");
    if (!/^(\d+\.?\d*|\.\d+)$/.test(a)) throw new Error("bad number");
    let l = parseFloat(a);
    if (!isFinite(l)) throw new Error("bad number");
    return l = E(l), h(l);
  }, d = () => {
    let t = m();
    for (; ; ) {
      o();
      const n = c();
      if (n === "*" || n === "/") {
        r++;
        const a = m();
        t = n === "*" ? t * a : t / a;
      } else break;
    }
    return t;
  };
  function y() {
    let t = d();
    for (; ; ) {
      o();
      const n = c();
      if (n === "+" || n === "-") {
        r++;
        const a = d();
        t = n === "+" ? t + a : t - a;
      } else break;
    }
    return t;
  }
  try {
    const t = y();
    return o(), f() && isFinite(t) ? t : null;
  } catch {
    return null;
  }
}
var P = /* @__PURE__ */ M('<span class=mni-wrap><input type=text inputmode=text autocomplete=off><span class=mni-spin><button type=button tabindex=-1 class=mni-btn title="Increase (↑ · Shift ×10)">▴</button><button type=button tabindex=-1 class=mni-btn title="Decrease (↓ · Shift ×10)">▾');
const F = (i) => {
  const [b, u] = k(""), [s, r] = k(!1), c = () => i.value === void 0 ? "" : String(f(i.value));
  S(() => {
    s() || u(c());
  });
  const f = (t) => Math.round(t * 1e4) / 1e4, o = (t) => (i.min !== void 0 && (t = Math.max(i.min, t)), i.max !== void 0 && (t = Math.min(i.max, t)), t), h = () => {
    const t = i.value ?? 0, n = D(b(), t, {
      unit: i.unit
    });
    n !== null && i.onCommit(o(n)), r(!1), u(c());
  }, E = /^[+-]?(\d+\.?\d*|\.\d+)$/, m = (t) => {
    if (i.live === !1) return;
    const n = t.trim();
    if (!E.test(n)) return;
    const a = Number(n);
    Number.isFinite(a) && i.onCommit(o(a));
  }, d = (t, n = !1, a = !1) => {
    const l = i.value ?? 0, v = (i.step ?? 1) * (n ? 10 : a ? 0.1 : 1);
    i.onEditStart?.();
    const e = o(f(l + t * v));
    i.onCommit(e), u(String(e));
  }, y = (t, n) => d(t, n.shiftKey, n.altKey || n.ctrlKey || n.metaKey);
  return (() => {
    var t = P(), n = t.firstChild, a = n.nextSibling, l = a.firstChild, v = l.nextSibling;
    return n.$$keydown = (e) => {
      e.stopPropagation(), e.key === "Enter" || e.key === "Tab" ? (h(), e.key === "Enter" && e.currentTarget.blur()) : e.key === "Escape" ? (r(!1), u(c()), e.currentTarget.blur()) : e.key === "ArrowUp" ? (e.preventDefault(), y(1, e)) : e.key === "ArrowDown" && (e.preventDefault(), y(-1, e));
    }, n.addEventListener("blur", h), n.$$input = (e) => {
      const w = e.currentTarget.value;
      u(w), m(w);
    }, n.addEventListener("focus", () => {
      r(!0), i.onEditStart?.();
    }), g(n, "spellcheck", !1), l.$$pointerdown = (e) => {
      e.preventDefault(), d(1, e.shiftKey, e.altKey || e.ctrlKey || e.metaKey);
    }, v.$$pointerdown = (e) => {
      e.preventDefault(), d(-1, e.shiftKey, e.altKey || e.ctrlKey || e.metaKey);
    }, K((e) => {
      var w = i.class, x = i.title, p = i.value === void 0 ? "—" : void 0;
      return w !== e.e && C(n, e.e = w), x !== e.t && g(n, "title", e.t = x), p !== e.a && g(n, "placeholder", e.a = p), e;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), K(() => n.value = b()), t;
  })();
};
N(["input", "keydown", "pointerdown"]);
export {
  F as M
};
