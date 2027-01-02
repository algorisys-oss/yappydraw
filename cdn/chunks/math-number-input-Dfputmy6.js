import { an as $, aR as S, aB as x, aA as K, cF as N, aL as C, aN as F } from "./index-DWLrgdNT.js";
const E = { px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 960 / 25.4, m: 96e3 / 25.4, in: 96, ft: 1152 };
function D(i, d = 0, u = {}) {
  if (i == null) return null;
  let l = String(i).trim();
  if (l === "") return null;
  /^[*/]/.test(l) && (l = String(d) + l);
  let r = 0;
  const c = () => l[r], v = () => r >= l.length, o = () => {
    for (; !v() && /\s/.test(l[r]); ) r++;
  }, y = (t) => (o(), c() === "%" ? (r++, t * 0.01 * d) : t), g = (t) => {
    o();
    const n = l.slice(r), s = /^(px|pt|pc|mm|cm|m|in|ft|"|″|'|′|°|deg)(?![a-z])/i.exec(n);
    if (!s) return t;
    r += s[1].length;
    const a = s[1].toLowerCase();
    if (a === "°" || a === "deg") return t;
    if (!u.unit) throw new Error("no unit in this field");
    const m = a === '"' || a === "″" ? "in" : a === "'" || a === "′" ? "ft" : a, e = t * E[m] / E[u.unit], f = m === "ft" ? /^\s*-?\s*(\d+(?:\.\d+)?)\s*(?:"|″|in(?![a-z]))/i.exec(l.slice(r)) : null;
    return !f || /^\s*-\s/.test(l.slice(r)) ? e : (r += f[0].length, e + parseFloat(f[1]) * E.in / E[u.unit]);
  }, b = () => {
    o();
    const t = c();
    if (t === "+")
      return r++, b();
    if (t === "-")
      return r++, -b();
    if (t === "(") {
      r++;
      const m = w();
      if (o(), c() !== ")") throw new Error("unbalanced parens");
      return r++, y(m);
    }
    const n = r;
    for (; !v() && (/[0-9.]/.test(l[r]) || l[r] === "," && /[0-9]/.test(l[r + 1] ?? "") && r > n); ) r++;
    if (r === n) throw new Error("expected number");
    const s = l.slice(n, r).replace(",", ".");
    if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) throw new Error("bad number");
    let a = parseFloat(s);
    if (!isFinite(a)) throw new Error("bad number");
    return a = g(a), y(a);
  }, h = () => {
    let t = b();
    for (; ; ) {
      o();
      const n = c();
      if (n === "*" || n === "/") {
        r++;
        const s = b();
        t = n === "*" ? t * s : t / s;
      } else break;
    }
    return t;
  };
  function w() {
    let t = h();
    for (; ; ) {
      o();
      const n = c();
      if (n === "+" || n === "-") {
        r++;
        const s = h();
        t = n === "+" ? t + s : t - s;
      } else break;
    }
    return t;
  }
  try {
    const t = w();
    return o(), v() && isFinite(t) ? t : null;
  } catch {
    return null;
  }
}
var M = /* @__PURE__ */ C('<span class=mni-wrap><input type=text inputmode=text autocomplete=off><span class=mni-spin><button type=button tabindex=-1 class=mni-btn title="Increase (↑ · Shift ×10)">▴</button><button type=button tabindex=-1 class=mni-btn title="Decrease (↓ · Shift ×10)">▾');
const A = (i) => {
  const [d, u] = $(""), [l, r] = $(!1), c = () => i.value === void 0 ? "" : String(v(i.value));
  S(() => {
    l() || u(c());
  });
  const v = (t) => Math.round(t * 1e4) / 1e4, o = (t) => (i.min !== void 0 && (t = Math.max(i.min, t)), i.max !== void 0 && (t = Math.min(i.max, t)), t), y = () => {
    if (d() === c()) {
      r(!1);
      return;
    }
    const t = i.value ?? 0, n = D(d(), t, {
      unit: i.unit
    });
    n !== null && i.onCommit(o(n)), r(!1), u(c());
  }, g = /^[+-]?(\d+\.?\d*|\.\d+)$/, b = (t) => {
    if (i.live === !1) return;
    const n = t.trim();
    if (!g.test(n)) return;
    const s = Number(n);
    Number.isFinite(s) && i.onCommit(o(s));
  }, h = (t, n = !1, s = !1) => {
    const a = i.value ?? 0, m = (i.step ?? 1) * (n ? 10 : s ? 0.1 : 1);
    i.onEditStart?.();
    const e = o(v(a + t * m));
    i.onCommit(e), u(String(e));
  }, w = (t, n) => h(t, n.shiftKey, n.altKey || n.ctrlKey || n.metaKey);
  return (() => {
    var t = M(), n = t.firstChild, s = n.nextSibling, a = s.firstChild, m = a.nextSibling;
    return n.$$keydown = (e) => {
      e.stopPropagation(), e.key === "Enter" || e.key === "Tab" ? (y(), e.key === "Enter" && e.currentTarget.blur()) : e.key === "Escape" ? (r(!1), u(c()), e.currentTarget.blur()) : e.key === "ArrowUp" ? (e.preventDefault(), w(1, e)) : e.key === "ArrowDown" && (e.preventDefault(), w(-1, e));
    }, n.addEventListener("blur", y), n.$$input = (e) => {
      const f = e.currentTarget.value;
      u(f), b(f);
    }, n.addEventListener("focus", () => {
      r(!0), i.onEditStart?.();
    }), x(n, "spellcheck", !1), a.$$pointerdown = (e) => {
      e.preventDefault(), h(1, e.shiftKey, e.altKey || e.ctrlKey || e.metaKey);
    }, m.$$pointerdown = (e) => {
      e.preventDefault(), h(-1, e.shiftKey, e.altKey || e.ctrlKey || e.metaKey);
    }, K((e) => {
      var f = i.class, p = i.title, k = i.value === void 0 ? "—" : void 0;
      return f !== e.e && N(n, e.e = f), p !== e.t && x(n, "title", e.t = p), k !== e.a && x(n, "placeholder", e.a = k), e;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), K(() => n.value = d()), t;
  })();
};
F(["input", "keydown", "pointerdown"]);
export {
  A as M
};
