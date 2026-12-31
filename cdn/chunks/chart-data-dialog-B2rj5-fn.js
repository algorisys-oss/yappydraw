import { ag as he, aH as He, af as Me, al as g, bU as Pe, am as r, an as l, bV as Xe, ao as A, bW as Ie, at as R, aq as v, aK as j, bN as X, ar as _, bJ as Ye, bL as Be, bX as Fe, bG as oe, s as $e, p as Ve, ad as qe, aB as S, bY as Ge, E as ee, bZ as Je, aD as Oe } from "./index-BsW0ReB5.js";
import { t as ue, p as ge } from "./trash-2-MnCNs5te.js";
var Ue = /* @__PURE__ */ S("<div class=chart-data-backdrop>"), ve = /* @__PURE__ */ S("<label class=check><input type=checkbox>"), O = /* @__PURE__ */ S("<p class=chart-data-note>"), We = /* @__PURE__ */ S("<tr class=chart-data-subhead><th></th><th>"), Ze = /* @__PURE__ */ S("<div class=chart-data-dialog role=dialog><header><h3></h3><button class=chart-data-icon></button></header><div class=chart-data-options><label><select></select></label><label class=grow><input type=text></label><label><select></select></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label><label class=check><input type=checkbox></label></div><div class=chart-data-grid-wrap><table class=chart-data-grid><thead><tr><th class=corner></th><th class=add><button class=chart-data-add> </button></th></tr></thead><tbody><tr><th class=add><button class=chart-data-add> </button></th></tr></tbody></table></div><p class=chart-data-hint>"), te = /* @__PURE__ */ S("<option>"), Qe = /* @__PURE__ */ S("<div class=chart-data-series-opts><select></select><label class=check><input type=checkbox>"), je = /* @__PURE__ */ S("<th><div class=cell-with-action><input><button class=chart-data-icon>"), et = /* @__PURE__ */ S("<th>Y"), tt = /* @__PURE__ */ S("<th>"), at = /* @__PURE__ */ S("<tr><th><div class=cell-with-action><input><button class=chart-data-icon></button></div></th><td>"), be = /* @__PURE__ */ S("<td><input inputmode=decimal>");
const [W, pe] = qe(null), st = (T) => {
  const t = $e.elements.find((o) => o.id === T);
  !t || t.type !== "chart" || (Ve(), pe(T));
}, ae = () => pe(null), nt = () => W();
function U(T) {
  const t = T.trim().replace(/[,\s]/g, "").replace(/%$/, "");
  if (!t) return null;
  const o = Number(t);
  return Number.isFinite(o) ? o : null;
}
const rt = (T) => T.replace(/\r\n?/g, `
`).replace(/\n$/, "").split(`
`).map((t) => t.split("	")), ct = () => {
  const T = he(() => $e.elements.find((a) => a.id === W()));
  He(() => {
    if (!W()) return;
    const a = (s) => {
      s.key === "Escape" && (s.stopPropagation(), ae());
    };
    window.addEventListener("keydown", a, !0), Me(() => window.removeEventListener("keydown", a, !0));
  });
  const t = he(() => ee(T()?.chart)), o = (a) => {
    const s = W();
    s && Ge(s, ee({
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
      values: c.values.map((u, f) => f === a ? U(n) : u)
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
      sizes: t().categories.map((u, f) => f === a ? U(n) : c.sizes?.[f] ?? null)
    } : c)
  }), K = () => t().kind === "bubble", Se = () => X(t().kind) ? String(t().categories.length + 1) : l("chart.newCategory", {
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
  }, Le = (a) => {
    t().series.length > 1 && o({
      series: t().series.filter((s, n) => n !== a)
    });
  }, q = (a, s, n) => {
    n.stopPropagation();
    const c = n.clipboardData?.getData("text/plain") ?? "";
    if (!/[\t\n]/.test(c.replace(/\n$/, ""))) return;
    n.preventDefault();
    const x = rt(c), u = ee(t()), f = u.kind === "bubble" ? 2 : 1, I = Math.max(...x.map((k) => k.length)), H = a + x.length, Y = Math.ceil((s + I) / f);
    for (; H > u.categories.length; )
      u.categories.push(X(u.kind) ? String(u.categories.length + 1) : l("chart.newCategory", {
        n: u.categories.length + 1
      })), u.series.forEach((k) => {
        k.values.push(null), k.sizes?.push(null);
      });
    for (; Y > u.series.length; ) u.series.push({
      name: l("chart.newSeries", {
        n: u.series.length + 1
      }),
      values: u.categories.map(() => null)
    });
    f === 2 && u.series.forEach((k) => {
      k.sizes ??= u.categories.map(() => null);
    }), x.forEach((k, B) => k.forEach((D, F) => {
      const y = a + B, N = s + F;
      if (y === -1 && N === -1) return;
      if (N === -1) {
        y >= 0 && (u.categories[y] = D.trim());
        return;
      }
      const M = u.series[Math.floor(N / f)], V = f === 2 && N % 2 === 1;
      y === -1 ? V || (M.name = D.trim()) : V ? M.sizes[y] = U(D) : M.values[y] = U(D);
    })), o(u);
  }, ze = (a) => o({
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
            var a = Ue();
            return a.$$click = ae, a;
          })(), (() => {
            var a = Ze(), s = a.firstChild, n = s.firstChild, c = n.nextSibling, x = s.nextSibling, u = x.firstChild, f = u.firstChild, I = u.nextSibling, H = I.firstChild, Y = I.nextSibling, k = Y.firstChild, B = Y.nextSibling, D = B.firstChild, F = B.nextSibling, y = F.firstChild, N = F.nextSibling, M = N.firstChild, V = N.nextSibling, Z = V.firstChild, P = x.nextSibling, Ne = P.firstChild, Q = Ne.firstChild, le = Q.firstChild, ie = le.firstChild, se = ie.nextSibling, G = se.firstChild, Re = G.firstChild, ne = Q.nextSibling, ce = ne.firstChild, De = ce.firstChild, J = De.firstChild, Ke = J.firstChild, Ae = P.nextSibling;
            return a.$$keydown = (e) => e.stopPropagation(), r(n, () => l("chart.dialogTitle")), c.$$click = ae, r(c, g(Xe, {
              size: 16
            })), r(u, () => l("chart.type"), f), f.addEventListener("change", (e) => ze(e.currentTarget.value)), r(f, g(A, {
              each: Ie,
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => re(e)), i;
              })()
            })), r(I, () => l("chart.title"), H), H.$$input = (e) => o({
              title: e.currentTarget.value || void 0
            }), r(Y, () => l("chart.legendLabel"), k), k.addEventListener("change", (e) => o({
              legend: e.currentTarget.value
            })), r(k, g(A, {
              each: ["bottom", "right", "top", "none"],
              children: (e) => (() => {
                var i = te();
                return i.value = e, r(i, () => Te(e)), i;
              })()
            })), D.addEventListener("change", (e) => o({
              stacked: e.currentTarget.checked
            })), r(B, () => l("chart.stacked"), null), y.addEventListener("change", (e) => o({
              percent: e.currentTarget.checked
            })), r(F, () => l("chart.percent"), null), r(x, g(R, {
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
            }), N), M.addEventListener("change", (e) => o({
              dataLabels: e.currentTarget.checked
            })), r(N, () => l("chart.dataLabels"), null), Z.addEventListener("change", (e) => o({
              gridlines: e.currentTarget.checked
            })), r(V, () => l("chart.gridlines"), null), r(a, g(R, {
              get when() {
                return j(() => !!oe(t().kind))() && t().series.length > 1;
              },
              get children() {
                var e = O();
                return r(e, () => l("chart.pieNote")), e;
              }
            }), P), r(a, g(R, {
              get when() {
                return X(t().kind);
              },
              get children() {
                var e = O();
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
                var e = O();
                return r(e, () => l("chart.stockNote")), e;
              }
            }), P), r(a, g(R, {
              get when() {
                return j(() => !!Je(t().kind))() && t().categories.length < 3;
              },
              get children() {
                var e = O();
                return r(e, () => l("chart.radarNote")), e;
              }
            }), P), r(ie, () => X(t().kind) ? "X" : ""), r(le, g(A, {
              get each() {
                return t().series;
              },
              children: (e, i) => (() => {
                var p = je(), E = p.firstChild, L = E.firstChild, m = L.nextSibling;
                return L.addEventListener("paste", (d) => q(-1, i() * (K() ? 2 : 1), d)), L.$$input = (d) => _e(i(), d.currentTarget.value), m.$$click = () => Le(i()), r(m, g(ue, {
                  size: 13
                })), r(p, g(R, {
                  get when() {
                    return Be(t().kind);
                  },
                  get children() {
                    var d = Qe(), C = d.firstChild, h = C.nextSibling, w = h.firstChild;
                    return C.addEventListener("change", ($) => ke(i(), $.currentTarget.value)), r(C, g(A, {
                      each: ["column", "line", "area"],
                      children: ($) => (() => {
                        var b = te();
                        return b.value = $, r(b, () => re($)), b;
                      })()
                    })), w.addEventListener("change", ($) => Ce(i(), $.currentTarget.checked)), r(h, () => l("chart.secondaryAxis"), null), v(() => _(C, "aria-label", `${e.name} · ${l("chart.seriesType")}`)), v(() => C.value = Ye(t(), e)), v(() => w.checked = !!e.secondary), d;
                  }
                }), null), v((d) => {
                  var C = K() ? 2 : 1, h = l("chart.seriesName"), w = l("chart.removeSeries"), $ = l("chart.removeSeries"), b = t().series.length <= 1;
                  return C !== d.e && _(p, "colspan", d.e = C), h !== d.t && _(L, "aria-label", d.t = h), w !== d.a && _(m, "title", d.a = w), $ !== d.o && _(m, "aria-label", d.o = $), b !== d.i && (m.disabled = d.i = b), d;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), v(() => L.value = e.name), p;
              })()
            }), se), G.$$click = ye, r(G, g(ge, {
              size: 14
            }), Re), r(G, () => l("chart.addSeries"), null), r(Q, g(R, {
              get when() {
                return K();
              },
              get children() {
                var e = We(), i = e.firstChild, p = i.nextSibling;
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
                var p = at(), E = p.firstChild, L = E.firstChild, m = L.firstChild, d = m.nextSibling, C = E.nextSibling;
                return m.addEventListener("paste", (h) => q(i(), -1, h)), m.$$input = (h) => me(i(), h.currentTarget.value), m.value = e, d.$$click = () => Ee(i()), r(d, g(ue, {
                  size: 13
                })), r(p, g(A, {
                  get each() {
                    return t().series;
                  },
                  children: (h, w) => [(() => {
                    var $ = be(), b = $.firstChild;
                    return b.addEventListener("paste", (z) => q(i(), w() * (K() ? 2 : 1), z)), b.addEventListener("change", (z) => fe(i(), w(), z.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e}`)), v(() => b.value = h.values[i()] ?? ""), $;
                  })(), g(R, {
                    get when() {
                      return K();
                    },
                    get children() {
                      var $ = be(), b = $.firstChild;
                      return b.addEventListener("paste", (z) => q(i(), w() * 2 + 1, z)), b.addEventListener("change", (z) => we(i(), w(), z.currentTarget.value)), v(() => _(b, "aria-label", `${h.name} · ${e} · ${l("chart.size")}`)), v(() => b.value = h.sizes?.[i()] ?? ""), $;
                    }
                  })]
                }), C), v((h) => {
                  var w = X(t().kind) ? "X" : l("chart.category"), $ = X(t().kind) ? "decimal" : void 0, b = l("chart.removeRow"), z = l("chart.removeRow"), de = t().categories.length <= 1;
                  return w !== h.e && _(m, "aria-label", h.e = w), $ !== h.t && _(m, "inputmode", h.t = $), b !== h.a && _(d, "title", h.a = b), z !== h.o && _(d, "aria-label", h.o = z), de !== h.i && (d.disabled = h.i = de), h;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), p;
              })()
            }), ce), J.$$click = xe, r(J, g(ge, {
              size: 14
            }), Ke), r(J, () => l("chart.addRow"), null), r(Ae, () => l("chart.pasteHint")), v((e) => {
              var i = l("chart.dialogTitle"), p = l("chart.close"), E = l("chart.close"), L = l("chart.noTitle"), m = !Fe(t().kind), d = !t().stacked, C = oe(t().kind);
              return i !== e.e && _(a, "aria-label", e.e = i), p !== e.t && _(c, "title", e.t = p), E !== e.a && _(c, "aria-label", e.a = E), L !== e.o && _(H, "placeholder", e.o = L), m !== e.i && (D.disabled = e.i = m), d !== e.n && (y.disabled = e.n = d), C !== e.s && (Z.disabled = e.s = C), e;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0,
              i: void 0,
              n: void 0,
              s: void 0
            }), v(() => f.value = t().kind), v(() => H.value = t().title ?? ""), v(() => k.value = t().legend), v(() => D.checked = !!t().stacked), v(() => y.checked = !!t().percent), v(() => M.checked = !!t().dataLabels), v(() => Z.checked = t().gridlines !== !1), a;
          })()];
        }
      });
    }
  });
};
Oe(["click", "keydown", "input"]);
export {
  ct as ChartDataDialog,
  nt as chartDataOpen,
  ae as closeChartData,
  st as openChartData,
  rt as parseBlock,
  U as parseCell
};
