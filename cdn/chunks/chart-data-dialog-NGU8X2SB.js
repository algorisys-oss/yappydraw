import { ag as he, aH as He, af as Pe, al as g, bO as Me, am as r, an as l, bP as Fe, ao as A, bQ as Ie, at as D, aq as v, aK as j, bH as F, ar as _, bD as Xe, bF as Be, bR as Oe, bA as oe, s as $e, p as Ye, ad as qe, aB as S, bS as Qe, E as ee, bT as Ve, aD as Ge } from "./index-mbnkNSbE.js";
import { t as ue, p as ge } from "./trash-2-DD1wJ6HF.js";
var Je = /* @__PURE__ */ S("<div class=chart-data-backdrop>"), ve = /* @__PURE__ */ S("<label class=check><input type=checkbox>"), G = /* @__PURE__ */ S("<p class=chart-data-note>"), Ue = /* @__PURE__ */ S("<tr class=chart-data-subhead><th></th><th>"), We = /* @__PURE__ */ S("<div class=chart-data-dialog role=dialog><header><h3></h3><button class=chart-data-icon></button></header><div class=chart-data-options><label><select></select></label><label class=grow><input type=text></label><label><select></select></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label></div><div class=chart-data-grid-wrap><table class=chart-data-grid><thead><tr><th class=corner></th><th class=add><button class=chart-data-add> </button></th></tr></thead><tbody><tr><th class=add><button class=chart-data-add> </button></th></tr></tbody></table></div><p class=chart-data-hint>"), te = /* @__PURE__ */ S("<option>"), Ze = /* @__PURE__ */ S("<div class=chart-data-series-opts><select></select><label class=check><input type=checkbox>"), je = /* @__PURE__ */ S("<th><div class=cell-with-action><input><button class=chart-data-icon>"), et = /* @__PURE__ */ S("<th>Y"), tt = /* @__PURE__ */ S("<th>"), at = /* @__PURE__ */ S("<tr><th><div class=cell-with-action><input><button class=chart-data-icon></button></div></th><td>"), be = /* @__PURE__ */ S("<td><input inputmode=decimal>");
const [U, pe] = qe(null), st = (T) => {
  const t = $e.elements.find((o) => o.id === T);
  !t || t.type !== "chart" || (Ye(), pe(T));
}, ae = () => pe(null), nt = () => U();
function J(T) {
  const t = T.trim().replace(/[,\s]/g, "").replace(/%$/, "");
  if (!t) return null;
  const o = Number(t);
  return Number.isFinite(o) ? o : null;
}
const rt = (T) => T.replace(/\r\n?/g, `
`).replace(/\n$/, "").split(`
`).map((t) => t.split("	")), ct = () => {
  const T = he(() => $e.elements.find((a) => a.id === U()));
  He(() => {
    if (!U()) return;
    const a = (s) => {
      s.key === "Escape" && (s.stopPropagation(), ae());
    };
    window.addEventListener("keydown", a, !0), Pe(() => window.removeEventListener("keydown", a, !0));
  });
  const t = he(() => ee(T()?.chart)), o = (a) => {
    const s = U();
    s && Qe(s, ee({
      ...t(),
      ...a
    }));
  }, me = (a, s) => o({
    categories: t().categories.map((n, c) => c === a ? s : n)
  }), _e = (a, s) => o({
    series: t().series.map((n, c) => c === a ? {
      ...n,
      name: s
    } : n)
  }), fe = (a, s, n) => o({
    series: t().series.map((c, x) => x === s ? {
      ...c,
      values: c.values.map((u, f) => f === a ? J(n) : u)
    } : c)
  }), ke = (a, s) => o({
    series: t().series.map((n, c) => c === a ? {
      ...n,
      kind: s === t().kind ? void 0 : s
    } : n)
  }), Ce = (a, s) => o({
    series: t().series.map((n, c) => c === a ? {
      ...n,
      secondary: s || void 0
    } : n)
  }), we = (a, s, n) => o({
    series: t().series.map((c, x) => x === s ? {
      ...c,
      sizes: t().categories.map((u, f) => f === a ? J(n) : c.sizes?.[f] ?? null)
    } : c)
  }), K = () => t().kind === "bubble", Se = () => F(t().kind) ? String(t().categories.length + 1) : l("chart.newCategory", {
    n: t().categories.length + 1
  }), xe = () => o({
    categories: [...t().categories, Se()],
    series: t().series.map((a) => ({
      ...a,
      values: [...a.values, null],
      ...a.sizes && {
        sizes: [...a.sizes, null]
      }
    }))
  }), ye = () => o({
    series: [...t().series, {
      name: l("chart.newSeries", {
        n: t().series.length + 1
      }),
      values: t().categories.map(() => null),
      ...K() && {
        sizes: t().categories.map(() => null)
      }
    }]
  }), Ee = (a) => {
    t().categories.length <= 1 || o({
      categories: t().categories.filter((s, n) => n !== a),
      series: t().series.map((s) => ({
        ...s,
        values: s.values.filter((n, c) => c !== a),
        ...s.sizes && {
          sizes: s.sizes.filter((n, c) => c !== a)
        }
      }))
    });
  }, ze = (a) => {
    t().series.length > 1 && o({
      series: t().series.filter((s, n) => n !== a)
    });
  }, q = (a, s, n) => {
    n.stopPropagation();
    const c = n.clipboardData?.getData("text/plain") ?? "";
    if (!/[\t\n]/.test(c.replace(/\n$/, ""))) return;
    n.preventDefault();
    const x = rt(c), u = ee(t()), f = u.kind === "bubble" ? 2 : 1, I = Math.max(...x.map((k) => k.length)), H = a + x.length, X = Math.ceil((s + I) / f);
    for (; H > u.categories.length; )
      u.categories.push(F(u.kind) ? String(u.categories.length + 1) : l("chart.newCategory", {
        n: u.categories.length + 1
      })), u.series.forEach((k) => {
        k.values.push(null), k.sizes?.push(null);
      });
    for (; X > u.series.length; ) u.series.push({
      name: l("chart.newSeries", {
        n: u.series.length + 1
      }),
      values: u.categories.map(() => null)
    });
    f === 2 && u.series.forEach((k) => {
      k.sizes ??= u.categories.map(() => null);
    }), x.forEach((k, B) => k.forEach((N, O) => {
      const y = a + B, R = s + O;
      if (y === -1 && R === -1) return;
      if (R === -1) {
        y >= 0 && (u.categories[y] = N.trim());
        return;
      }
      const P = u.series[Math.floor(R / f)], Y = f === 2 && R % 2 === 1;
      y === -1 ? Y || (P.name = N.trim()) : Y ? P.sizes[y] = J(N) : P.values[y] = J(N);
    })), o(u);
  }, Le = (a) => o({
    kind: a,
    ...a === "bubble" && {
      series: t().series.map((s) => s.sizes?.some((n) => n !== null) ? s : {
        ...s,
        sizes: s.values.map((n) => n === null ? null : 1)
      })
    }
  }), re = (a) => l(`chart.kind.${a}`), Te = (a) => l(`chart.legend.${a}`);
  return g(D, {
    get when() {
      return T();
    },
    get children() {
      return g(Me, {
        get children() {
          return [(() => {
            var a = Je();
            return a.$$click = ae, a;
          })(), (() => {
            var a = We(), s = a.firstChild, n = s.firstChild, c = n.nextSibling, x = s.nextSibling, u = x.firstChild, f = u.firstChild, I = u.nextSibling, H = I.firstChild, X = I.nextSibling, k = X.firstChild, B = X.nextSibling, N = B.firstChild, O = B.nextSibling, y = O.firstChild, R = O.nextSibling, P = R.firstChild, Y = R.nextSibling, W = Y.firstChild, M = x.nextSibling, Re = M.firstChild, Z = Re.firstChild, le = Z.firstChild, ie = le.firstChild, se = ie.nextSibling, Q = se.firstChild, De = Q.firstChild, ne = Z.nextSibling, ce = ne.firstChild, Ne = ce.firstChild, V = Ne.firstChild, Ke = V.firstChild, Ae = M.nextSibling;
            return a.$$keydown = (e) => e.stopPropagation(), r(n, () => l("chart.dialogTitle")), c.$$click = ae, r(c, g(Fe, {
              size: 16
            })), r(u, () => l("chart.type"), f), f.addEventListener("change", (e) => Le(e.currentTarget.value)), r(f, g(A, {
              each: Ie,
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => re(e)), i;
              })()
            })), r(I, () => l("chart.title"), H), H.$$input = (e) => o({
              title: e.currentTarget.value || void 0
            }), r(X, () => l("chart.legendLabel"), k), k.addEventListener("change", (e) => o({
              legend: e.currentTarget.value
            })), r(k, g(A, {
              each: ["bottom", "right", "top", "none"],
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => Te(e)), i;
              })()
            })), N.addEventListener("change", (e) => o({
              stacked: e.currentTarget.checked
            })), r(B, () => l("chart.stacked"), null), y.addEventListener("change", (e) => o({
              percent: e.currentTarget.checked
            })), r(O, () => l("chart.percent"), null), r(x, g(D, {
              get when() {
                return t().kind === "scatter";
              },
              get children() {
                return [(() => {
                  var e = ve(), i = e.firstChild;
                  return i.addEventListener("change", (p) => o({
                    lines: p.currentTarget.checked
                  })), r(e, () => l("chart.lines"), null), v(() => i.checked = !!t().lines), e;
                })(), (() => {
                  var e = ve(), i = e.firstChild;
                  return i.addEventListener("change", (p) => o({
                    smooth: p.currentTarget.checked
                  })), r(e, () => l("chart.smooth"), null), v(() => i.disabled = !t().lines), v(() => i.checked = !!t().smooth), e;
                })()];
              }
            }), R), P.addEventListener("change", (e) => o({
              dataLabels: e.currentTarget.checked
            })), r(R, () => l("chart.dataLabels"), null), W.addEventListener("change", (e) => o({
              gridlines: e.currentTarget.checked
            })), r(Y, () => l("chart.gridlines"), null), r(a, g(D, {
              get when() {
                return j(() => !!oe(t().kind))() && t().series.length > 1;
              },
              get children() {
                var e = G();
                return r(e, () => l("chart.pieNote")), e;
              }
            }), M), r(a, g(D, {
              get when() {
                return F(t().kind);
              },
              get children() {
                var e = G();
                return r(e, (() => {
                  var i = j(() => !!K());
                  return () => i() ? l("chart.bubbleNote") : l("chart.scatterNote");
                })()), e;
              }
            }), M), r(a, g(D, {
              get when() {
                return t().kind === "stock";
              },
              get children() {
                var e = G();
                return r(e, () => l("chart.stockNote")), e;
              }
            }), M), r(a, g(D, {
              get when() {
                return j(() => !!Ve(t().kind))() && t().categories.length < 3;
              },
              get children() {
                var e = G();
                return r(e, () => l("chart.radarNote")), e;
              }
            }), M), r(ie, () => F(t().kind) ? "X" : ""), r(le, g(A, {
              get each() {
                return t().series;
              },
              children: (e, i) => (() => {
                var p = je(), E = p.firstChild, z = E.firstChild, m = z.nextSibling;
                return z.addEventListener("paste", (d) => q(-1, i() * (K() ? 2 : 1), d)), z.$$input = (d) => _e(i(), d.currentTarget.value), m.$$click = () => ze(i()), r(m, g(ue, {
                  size: 13
                })), r(p, g(D, {
                  get when() {
                    return Be(t().kind);
                  },
                  get children() {
                    var d = Ze(), C = d.firstChild, h = C.nextSibling, w = h.firstChild;
                    return C.addEventListener("change", ($) => ke(i(), $.currentTarget.value)), r(C, g(A, {
                      each: ["column", "line", "area"],
                      children: ($) => (() => {
                        var b = te();
                        return b.value = $, r(b, () => re($)), b;
                      })()
                    })), w.addEventListener("change", ($) => Ce(i(), $.currentTarget.checked)), r(h, () => l("chart.secondaryAxis"), null), v(() => _(C, "aria-label", `${e.name} · ${l("chart.seriesType")}`)), v(() => C.value = Xe(t(), e)), v(() => w.checked = !!e.secondary), d;
                  }
                }), null), v((d) => {
                  var C = K() ? 2 : 1, h = l("chart.seriesName"), w = l("chart.removeSeries"), $ = l("chart.removeSeries"), b = t().series.length <= 1;
                  return C !== d.e && _(p, "colspan", d.e = C), h !== d.t && _(z, "aria-label", d.t = h), w !== d.a && _(m, "title", d.a = w), $ !== d.o && _(m, "aria-label", d.o = $), b !== d.i && (m.disabled = d.i = b), d;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), v(() => z.value = e.name), p;
              })()
            }), se), Q.$$click = ye, r(Q, g(ge, {
              size: 14
            }), De), r(Q, () => l("chart.addSeries"), null), r(Z, g(D, {
              get when() {
                return K();
              },
              get children() {
                var e = Ue(), i = e.firstChild, p = i.nextSibling;
                return r(e, g(A, {
                  get each() {
                    return t().series;
                  },
                  children: () => [et(), (() => {
                    var E = tt();
                    return r(E, () => l("chart.size")), E;
                  })()]
                }), p), e;
              }
            }), null), r(ne, g(A, {
              get each() {
                return t().categories;
              },
              children: (e, i) => (() => {
                var p = at(), E = p.firstChild, z = E.firstChild, m = z.firstChild, d = m.nextSibling, C = E.nextSibling;
                return m.addEventListener("paste", (h) => q(i(), -1, h)), m.$$input = (h) => me(i(), h.currentTarget.value), m.value = e, d.$$click = () => Ee(i()), r(d, g(ue, {
                  size: 13
                })), r(p, g(A, {
                  get each() {
                    return t().series;
                  },
                  children: (h, w) => [(() => {
                    var $ = be(), b = $.firstChild;
                    return b.addEventListener("paste", (L) => q(i(), w() * (K() ? 2 : 1), L)), b.addEventListener("change", (L) => fe(i(), w(), L.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e}`)), v(() => b.value = h.values[i()] ?? ""), $;
                  })(), g(D, {
                    get when() {
                      return K();
                    },
                    get children() {
                      var $ = be(), b = $.firstChild;
                      return b.addEventListener("paste", (L) => q(i(), w() * 2 + 1, L)), b.addEventListener("change", (L) => we(i(), w(), L.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e} · ${l("chart.size")}`)), v(() => b.value = h.sizes?.[i()] ?? ""), $;
                    }
                  })]
                }), C), v((h) => {
                  var w = F(t().kind) ? "X" : l("chart.category"), $ = F(t().kind) ? "decimal" : void 0, b = l("chart.removeRow"), L = l("chart.removeRow"), de = t().categories.length <= 1;
                  return w !== h.e && _(m, "aria-label", h.e = w), $ !== h.t && _(m, "inputmode", h.t = $), b !== h.a && _(d, "title", h.a = b), L !== h.o && _(d, "aria-label", h.o = L), de !== h.i && (d.disabled = h.i = de), h;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), p;
              })()
            }), ce), V.$$click = xe, r(V, g(ge, {
              size: 14
            }), Ke), r(V, () => l("chart.addRow"), null), r(Ae, () => l("chart.pasteHint")), v((e) => {
              var i = l("chart.dialogTitle"), p = l("chart.close"), E = l("chart.close"), z = l("chart.noTitle"), m = !Oe(t().kind), d = !t().stacked, C = oe(t().kind);
              return i !== e.e && _(a, "aria-label", e.e = i), p !== e.t && _(c, "title", e.t = p), E !== e.a && _(c, "aria-label", e.a = E), z !== e.o && _(H, "placeholder", e.o = z), m !== e.i && (N.disabled = e.i = m), d !== e.n && (y.disabled = e.n = d), C !== e.s && (W.disabled = e.s = C), e;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0,
              i: void 0,
              n: void 0,
              s: void 0
            }), v(() => f.value = t().kind), v(() => H.value = t().title ?? ""), v(() => k.value = t().legend), v(() => N.checked = !!t().stacked), v(() => y.checked = !!t().percent), v(() => P.checked = !!t().dataLabels), v(() => W.checked = t().gridlines !== !1), a;
          })()];
        }
      });
    }
  });
};
Ge(["click", "keydown", "input"]);
export {
  ct as ChartDataDialog,
  nt as chartDataOpen,
  ae as closeChartData,
  st as openChartData,
  rt as parseBlock,
  J as parseCell
};
