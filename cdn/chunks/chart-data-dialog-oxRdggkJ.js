import { ag as he, aH as He, af as Me, al as g, bA as Pe, am as r, an as l, bB as Be, ao as A, bC as Fe, at as R, aq as v, aK as j, bt as B, ar as _, bp as Ie, br as Xe, bD as Ye, bm as oe, s as $e, p as qe, ad as Oe, aB as S, bE as Ve, E as ee, bF as Ge, aD as Je } from "./index-amL4SXpf.js";
import { t as ue, p as ge } from "./trash-2-vGhPBXwC.js";
var Qe = /* @__PURE__ */ S("<div class=chart-data-backdrop>"), ve = /* @__PURE__ */ S("<label class=check><input type=checkbox>"), J = /* @__PURE__ */ S("<p class=chart-data-note>"), Ue = /* @__PURE__ */ S("<tr class=chart-data-subhead><th></th><th>"), We = /* @__PURE__ */ S("<div class=chart-data-dialog role=dialog><header><h3></h3><button class=chart-data-icon></button></header><div class=chart-data-options><label><select></select></label><label class=grow><input type=text></label><label><select></select></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label></div><div class=chart-data-grid-wrap><table class=chart-data-grid><thead><tr><th class=corner></th><th class=add><button class=chart-data-add> </button></th></tr></thead><tbody><tr><th class=add><button class=chart-data-add> </button></th></tr></tbody></table></div><p class=chart-data-hint>"), te = /* @__PURE__ */ S("<option>"), Ze = /* @__PURE__ */ S("<div class=chart-data-series-opts><select></select><label class=check><input type=checkbox>"), je = /* @__PURE__ */ S("<th><div class=cell-with-action><input><button class=chart-data-icon>"), et = /* @__PURE__ */ S("<th>Y"), tt = /* @__PURE__ */ S("<th>"), at = /* @__PURE__ */ S("<tr><th><div class=cell-with-action><input><button class=chart-data-icon></button></div></th><td>"), be = /* @__PURE__ */ S("<td><input inputmode=decimal>");
const [U, pe] = Oe(null), st = (T) => {
  const t = $e.elements.find((o) => o.id === T);
  !t || t.type !== "chart" || (qe(), pe(T));
}, ae = () => pe(null), nt = () => U();
function Q(T) {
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
    window.addEventListener("keydown", a, !0), Me(() => window.removeEventListener("keydown", a, !0));
  });
  const t = he(() => ee(T()?.chart)), o = (a) => {
    const s = U();
    s && Ve(s, ee({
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
      values: c.values.map((u, f) => f === a ? Q(n) : u)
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
      sizes: t().categories.map((u, f) => f === a ? Q(n) : c.sizes?.[f] ?? null)
    } : c)
  }), K = () => t().kind === "bubble", Se = () => B(t().kind) ? String(t().categories.length + 1) : l("chart.newCategory", {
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
  }), Ee = () => o({
    series: [...t().series, {
      name: l("chart.newSeries", {
        n: t().series.length + 1
      }),
      values: t().categories.map(() => null),
      ...K() && {
        sizes: t().categories.map(() => null)
      }
    }]
  }), ye = (a) => {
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
  }, O = (a, s, n) => {
    n.stopPropagation();
    const c = n.clipboardData?.getData("text/plain") ?? "";
    if (!/[\t\n]/.test(c.replace(/\n$/, ""))) return;
    n.preventDefault();
    const x = rt(c), u = ee(t()), f = u.kind === "bubble" ? 2 : 1, F = Math.max(...x.map((k) => k.length)), H = a + x.length, I = Math.ceil((s + F) / f);
    for (; H > u.categories.length; )
      u.categories.push(B(u.kind) ? String(u.categories.length + 1) : l("chart.newCategory", {
        n: u.categories.length + 1
      })), u.series.forEach((k) => {
        k.values.push(null), k.sizes?.push(null);
      });
    for (; I > u.series.length; ) u.series.push({
      name: l("chart.newSeries", {
        n: u.series.length + 1
      }),
      values: u.categories.map(() => null)
    });
    f === 2 && u.series.forEach((k) => {
      k.sizes ??= u.categories.map(() => null);
    }), x.forEach((k, X) => k.forEach((N, Y) => {
      const E = a + X, D = s + Y;
      if (E === -1 && D === -1) return;
      if (D === -1) {
        E >= 0 && (u.categories[E] = N.trim());
        return;
      }
      const M = u.series[Math.floor(D / f)], q = f === 2 && D % 2 === 1;
      E === -1 ? q || (M.name = N.trim()) : q ? M.sizes[E] = Q(N) : M.values[E] = Q(N);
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
  return g(R, {
    get when() {
      return T();
    },
    get children() {
      return g(Pe, {
        get children() {
          return [(() => {
            var a = Qe();
            return a.$$click = ae, a;
          })(), (() => {
            var a = We(), s = a.firstChild, n = s.firstChild, c = n.nextSibling, x = s.nextSibling, u = x.firstChild, f = u.firstChild, F = u.nextSibling, H = F.firstChild, I = F.nextSibling, k = I.firstChild, X = I.nextSibling, N = X.firstChild, Y = X.nextSibling, E = Y.firstChild, D = Y.nextSibling, M = D.firstChild, q = D.nextSibling, W = q.firstChild, P = x.nextSibling, De = P.firstChild, Z = De.firstChild, le = Z.firstChild, ie = le.firstChild, se = ie.nextSibling, V = se.firstChild, Re = V.firstChild, ne = Z.nextSibling, ce = ne.firstChild, Ne = ce.firstChild, G = Ne.firstChild, Ke = G.firstChild, Ae = P.nextSibling;
            return a.$$keydown = (e) => e.stopPropagation(), r(n, () => l("chart.dialogTitle")), c.$$click = ae, r(c, g(Be, {
              size: 16
            })), r(u, () => l("chart.type"), f), f.addEventListener("change", (e) => Le(e.currentTarget.value)), r(f, g(A, {
              each: Fe,
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => re(e)), i;
              })()
            })), r(F, () => l("chart.title"), H), H.$$input = (e) => o({
              title: e.currentTarget.value || void 0
            }), r(I, () => l("chart.legendLabel"), k), k.addEventListener("change", (e) => o({
              legend: e.currentTarget.value
            })), r(k, g(A, {
              each: ["bottom", "right", "top", "none"],
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => Te(e)), i;
              })()
            })), N.addEventListener("change", (e) => o({
              stacked: e.currentTarget.checked
            })), r(X, () => l("chart.stacked"), null), E.addEventListener("change", (e) => o({
              percent: e.currentTarget.checked
            })), r(Y, () => l("chart.percent"), null), r(x, g(R, {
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
            }), D), M.addEventListener("change", (e) => o({
              dataLabels: e.currentTarget.checked
            })), r(D, () => l("chart.dataLabels"), null), W.addEventListener("change", (e) => o({
              gridlines: e.currentTarget.checked
            })), r(q, () => l("chart.gridlines"), null), r(a, g(R, {
              get when() {
                return j(() => !!oe(t().kind))() && t().series.length > 1;
              },
              get children() {
                var e = J();
                return r(e, () => l("chart.pieNote")), e;
              }
            }), P), r(a, g(R, {
              get when() {
                return B(t().kind);
              },
              get children() {
                var e = J();
                return r(e, (() => {
                  var i = j(() => !!K());
                  return () => i() ? l("chart.bubbleNote") : l("chart.scatterNote");
                })()), e;
              }
            }), P), r(a, g(R, {
              get when() {
                return t().kind === "stock";
              },
              get children() {
                var e = J();
                return r(e, () => l("chart.stockNote")), e;
              }
            }), P), r(a, g(R, {
              get when() {
                return j(() => !!Ge(t().kind))() && t().categories.length < 3;
              },
              get children() {
                var e = J();
                return r(e, () => l("chart.radarNote")), e;
              }
            }), P), r(ie, () => B(t().kind) ? "X" : ""), r(le, g(A, {
              get each() {
                return t().series;
              },
              children: (e, i) => (() => {
                var p = je(), y = p.firstChild, z = y.firstChild, m = z.nextSibling;
                return z.addEventListener("paste", (d) => O(-1, i() * (K() ? 2 : 1), d)), z.$$input = (d) => _e(i(), d.currentTarget.value), m.$$click = () => ze(i()), r(m, g(ue, {
                  size: 13
                })), r(p, g(R, {
                  get when() {
                    return Xe(t().kind);
                  },
                  get children() {
                    var d = Ze(), C = d.firstChild, h = C.nextSibling, w = h.firstChild;
                    return C.addEventListener("change", ($) => ke(i(), $.currentTarget.value)), r(C, g(A, {
                      each: ["column", "line", "area"],
                      children: ($) => (() => {
                        var b = te();
                        return b.value = $, r(b, () => re($)), b;
                      })()
                    })), w.addEventListener("change", ($) => Ce(i(), $.currentTarget.checked)), r(h, () => l("chart.secondaryAxis"), null), v(() => _(C, "aria-label", `${e.name} · ${l("chart.seriesType")}`)), v(() => C.value = Ie(t(), e)), v(() => w.checked = !!e.secondary), d;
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
            }), se), V.$$click = Ee, r(V, g(ge, {
              size: 14
            }), Re), r(V, () => l("chart.addSeries"), null), r(Z, g(R, {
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
                    var y = tt();
                    return r(y, () => l("chart.size")), y;
                  })()]
                }), p), e;
              }
            }), null), r(ne, g(A, {
              get each() {
                return t().categories;
              },
              children: (e, i) => (() => {
                var p = at(), y = p.firstChild, z = y.firstChild, m = z.firstChild, d = m.nextSibling, C = y.nextSibling;
                return m.addEventListener("paste", (h) => O(i(), -1, h)), m.$$input = (h) => me(i(), h.currentTarget.value), m.value = e, d.$$click = () => ye(i()), r(d, g(ue, {
                  size: 13
                })), r(p, g(A, {
                  get each() {
                    return t().series;
                  },
                  children: (h, w) => [(() => {
                    var $ = be(), b = $.firstChild;
                    return b.addEventListener("paste", (L) => O(i(), w() * (K() ? 2 : 1), L)), b.addEventListener("change", (L) => fe(i(), w(), L.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e}`)), v(() => b.value = h.values[i()] ?? ""), $;
                  })(), g(R, {
                    get when() {
                      return K();
                    },
                    get children() {
                      var $ = be(), b = $.firstChild;
                      return b.addEventListener("paste", (L) => O(i(), w() * 2 + 1, L)), b.addEventListener("change", (L) => we(i(), w(), L.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e} · ${l("chart.size")}`)), v(() => b.value = h.sizes?.[i()] ?? ""), $;
                    }
                  })]
                }), C), v((h) => {
                  var w = B(t().kind) ? "X" : l("chart.category"), $ = B(t().kind) ? "decimal" : void 0, b = l("chart.removeRow"), L = l("chart.removeRow"), de = t().categories.length <= 1;
                  return w !== h.e && _(m, "aria-label", h.e = w), $ !== h.t && _(m, "inputmode", h.t = $), b !== h.a && _(d, "title", h.a = b), L !== h.o && _(d, "aria-label", h.o = L), de !== h.i && (d.disabled = h.i = de), h;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), p;
              })()
            }), ce), G.$$click = xe, r(G, g(ge, {
              size: 14
            }), Ke), r(G, () => l("chart.addRow"), null), r(Ae, () => l("chart.pasteHint")), v((e) => {
              var i = l("chart.dialogTitle"), p = l("chart.close"), y = l("chart.close"), z = l("chart.noTitle"), m = !Ye(t().kind), d = !t().stacked, C = oe(t().kind);
              return i !== e.e && _(a, "aria-label", e.e = i), p !== e.t && _(c, "title", e.t = p), y !== e.a && _(c, "aria-label", e.a = y), z !== e.o && _(H, "placeholder", e.o = z), m !== e.i && (N.disabled = e.i = m), d !== e.n && (E.disabled = e.n = d), C !== e.s && (W.disabled = e.s = C), e;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0,
              i: void 0,
              n: void 0,
              s: void 0
            }), v(() => f.value = t().kind), v(() => H.value = t().title ?? ""), v(() => k.value = t().legend), v(() => N.checked = !!t().stacked), v(() => E.checked = !!t().percent), v(() => M.checked = !!t().dataLabels), v(() => W.checked = t().gridlines !== !1), a;
          })()];
        }
      });
    }
  });
};
Je(["click", "keydown", "input"]);
export {
  ct as ChartDataDialog,
  nt as chartDataOpen,
  ae as closeChartData,
  st as openChartData,
  rt as parseBlock,
  Q as parseCell
};
