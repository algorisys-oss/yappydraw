import { av as O, aX as le, by as D, s as z, az as ge, bz as pe, bA as ue, bB as ve, aw as $, bs as $e, aE as t, aJ as f, aG as V, aH as w, bt as be, aO as F, aN as ie, aS as se, bC as E, aP as P, bm as ne, aK as d, bD as fe, bE as re, b as R, bF as _e, aM as we } from "./index-DM9htAJV.js";
var Se = /* @__PURE__ */ d('<button class=template-search-clear title="Clear search">×'), Ce = /* @__PURE__ */ d("<div class=template-categories>"), ke = /* @__PURE__ */ d('<div class="template-card template-card-design template-card-blank"role=button tabindex=0><div class=template-design-preview><div class="template-design-page template-blank-page"><span class=template-blank-plus>+</span></div></div><div class=template-info><div class=template-name-row><h3 class=template-name></h3><span class=template-slide-badge>×</span></div><p class=template-description>'), xe = /* @__PURE__ */ d("<div class=template-empty><p>"), ye = /* @__PURE__ */ d('<div class=template-browser-backdrop><div role=dialog aria-modal=true class=template-browser-dialog><div class=template-browser-header><h2>Choose a Template</h2><div class=template-header-actions><button class=template-save-btn title="Save the current document as a reusable template">Save Current as Template</button><button class=template-close-btn>×</button></div></div><div class=template-search><input type=text placeholder="Search templates… (name, tag, or description)"></div><div class=template-grid>'), Te = /* @__PURE__ */ d("<button>"), de = /* @__PURE__ */ d("<img>"), Me = /* @__PURE__ */ d('<div class=template-card><div class=template-thumbnail></div><div class=template-info><div class=template-name-row><h3 class=template-name></h3><button class=template-delete-btn title="Delete template">×</button></div><p class=template-description>'), ce = /* @__PURE__ */ d("<div class=template-svg-preview>"), ze = /* @__PURE__ */ d('<div class=template-placeholder><svg width=60 height=60 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2><rect x=3 y=3 width=18 height=18 rx=2></rect><path d="M3 9h18">'), Be = /* @__PURE__ */ d("<span class=template-fit-badge>✓ fits"), Pe = /* @__PURE__ */ d('<div class="template-card template-card-design"><div class=template-design-preview><div class=template-design-page></div></div><div class=template-info><div class=template-name-row><h3 class=template-name></h3><span class=template-slide-badge>×</span></div><p class=template-description>'), De = /* @__PURE__ */ d("<span class=template-strip-more>+"), Ee = /* @__PURE__ */ d('<div class="template-card template-card-presentation"><div class=template-slide-strip></div><div class=template-info><div class=template-name-row><h3 class=template-name></h3><span class=template-slide-badge> slides</span></div><p class=template-description>'), Le = /* @__PURE__ */ d("<div class=template-mini-slide>"), He = /* @__PURE__ */ d('<div class="template-card template-card-dsl"><div class=template-dsl-header><svg width=20 height=20 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=1.5><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1=8 y1=13 x2=16 y2=13></line><line x1=8 y1=17 x2=12 y2=17></line></svg><span class=template-dsl-badge></span></div><h3 class=template-name></h3><p class=template-description>'), Ae = /* @__PURE__ */ d("<div class=template-card><div class=template-thumbnail></div><div class=template-info><h3 class=template-name></h3><p class=template-description>"), Ne = /* @__PURE__ */ d('<div class=template-placeholder><svg width=60 height=60 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2><rect x=3 y=3 width=18 height=18 rx=2></rect><path d="M3 9h18"></path><path d="M9 21V9">');
function Ue(c) {
  return c.slides?.length > 0;
}
function Ie(c) {
  return c.pages?.length > 0 && !!c.pageSize;
}
function Oe(c) {
  return !!c.doc?.version;
}
const X = 4, Fe = (c) => {
  const [q, G] = O(0), J = le(() => (q(), D())), [L, H] = O(z.docType === "design" && D().some((l) => l.id === "designs") ? "designs" : D()[0]?.id || "diagrams"), [S, A] = O("");
  ge(pe(() => c.isOpen, (l) => {
    l && (A(""), z.docType === "design" && D().some((i) => i.id === "designs") && H("designs"));
  }, {
    defer: !0
  }));
  const C = () => {
    if (z.docType !== "design") return null;
    const l = z.slides[z.activeSlideIndex] || z.slides[0];
    return l ? {
      width: l.dimensions.width,
      height: l.dimensions.height
    } : null;
  }, N = (l) => {
    const i = C();
    if (!i) return null;
    const o = l.pageSize;
    return o ? o.width === i.width && o.height === i.height ? "exact" : Math.abs(o.width / o.height - i.width / i.height) < 0.02 ? "ratio" : null : null;
  }, K = le(() => {
    q();
    const l = S().trim();
    let i = l ? ue(l) : ve(L());
    if (C()) {
      const o = (k) => {
        const T = N(k);
        return T === "exact" ? 0 : T === "ratio" ? 1 : 2;
      };
      i = [...i].sort((k, T) => o(k) - o(T));
    }
    return i;
  }), B = (l) => {
    c.onSelectTemplate(l), c.onClose();
  }, Y = () => !!c.onBlank && !!C() && !S().trim() && L() === "designs", j = () => {
    const l = C();
    !l || !c.onBlank || (c.onBlank(l), c.onClose());
  }, oe = () => {
    const l = prompt("Template name:", "My Template");
    if (!l) return;
    const i = fe(l.trim());
    i ? (re(), G((o) => o + 1), H("my-templates"), R(`Saved "${i.metadata.name}" to My Templates`, "success")) : R("Could not save template (storage full?)", "error");
  }, he = (l, i) => {
    l.stopPropagation(), confirm(`Delete template "${i.metadata.name}"?`) && (_e(i.metadata.id), re(), G((o) => o + 1), R("Template deleted", "info"));
  }, Q = (l) => {
    const i = l.pageSize.width / l.pageSize.height, o = i >= 1 ? 96 : Math.max(40, 96 * i), k = i >= 1 ? Math.max(40, 96 / i) : 96;
    return {
      width: `${o}px`,
      height: `${k}px`
    };
  };
  return $(f, {
    get when() {
      return c.isOpen;
    },
    get children() {
      var l = ye(), i = l.firstChild, o = i.firstChild, k = o.firstChild, T = k.nextSibling, W = T.firstChild, me = W.nextSibling, U = o.nextSibling, Z = U.firstChild, I = U.nextSibling;
      return l.$$click = (e) => {
        e.target === e.currentTarget && !window.getSelection()?.toString() && c.onClose();
      }, i.$$click = (e) => e.stopPropagation(), W.$$click = oe, $e(me, "click", c.onClose, !0), Z.$$input = (e) => A(e.currentTarget.value), t(U, $(f, {
        get when() {
          return S();
        },
        get children() {
          var e = Se();
          return e.$$click = () => A(""), e;
        }
      }), null), t(i, $(f, {
        get when() {
          return F(() => !S().trim())() && J().length > 1;
        },
        get children() {
          var e = Ce();
          return t(e, $(V, {
            get each() {
              return J();
            },
            children: (b) => (() => {
              var a = Te();
              return a.$$click = () => H(b.id), t(a, () => b.name), w(() => be(a, `template-category-tab ${L() === b.id ? "active" : ""}`)), a;
            })()
          })), e;
        }
      }), I), t(I, $(f, {
        get when() {
          return Y();
        },
        get children() {
          var e = ke(), b = e.firstChild, a = b.firstChild, n = b.nextSibling, m = n.firstChild, g = m.firstChild, p = g.nextSibling, s = p.firstChild, u = m.nextSibling;
          return e.$$keydown = (r) => {
            (r.key === "Enter" || r.key === " ") && (r.preventDefault(), j());
          }, e.$$click = j, t(g, () => ie("templateBrowser.blankPage")), t(p, () => C().width, s), t(p, () => C().height, null), t(u, () => ie("templateBrowser.blankPageDesc")), w((r) => se(a, Q({
            pageSize: C()
          }), r)), e;
        }
      }), null), t(I, $(V, {
        get each() {
          return K();
        },
        children: (e) => {
          if (Oe(e)) {
            const a = e.metadata.thumbnail ? null : E({
              data: {
                elements: e.doc?.elements
              }
            });
            return (() => {
              var n = Me(), m = n.firstChild, g = m.nextSibling, p = g.firstChild, s = p.firstChild, u = s.nextSibling, r = p.nextSibling;
              return n.$$click = () => B(e), t(m, $(f, {
                get when() {
                  return e.metadata.thumbnail;
                },
                get fallback() {
                  return $(f, {
                    when: a,
                    get fallback() {
                      return ze();
                    },
                    get children() {
                      var v = ce();
                      return v.innerHTML = a, v;
                    }
                  });
                },
                get children() {
                  var v = de();
                  return w((_) => {
                    var h = e.metadata.thumbnail, M = e.metadata.name;
                    return h !== _.e && P(v, "src", _.e = h), M !== _.t && P(v, "alt", _.t = M), _;
                  }, {
                    e: void 0,
                    t: void 0
                  }), v;
                }
              })), t(s, () => e.metadata.name), u.$$click = (v) => he(v, e), t(r, () => e.metadata.description), n;
            })();
          }
          if (Ie(e)) {
            const a = e;
            return (() => {
              var n = Pe(), m = n.firstChild, g = m.firstChild, p = m.nextSibling, s = p.firstChild, u = s.firstChild, r = u.nextSibling, v = r.firstChild, _ = s.nextSibling;
              return n.$$click = () => B(e), t(u, () => e.metadata.name), t(s, $(f, {
                get when() {
                  return N(e);
                },
                get children() {
                  var h = Be();
                  return w(() => P(h, "title", N(e) === "exact" ? "Same size as your page" : "Same aspect ratio as your page")), h;
                }
              }), r), t(r, () => a.pageSize.width, v), t(r, () => a.pageSize.height, null), t(_, () => e.metadata.description), w((h) => {
                var M = Q(a), x = E(a) || "";
                return h.e = se(g, M, h.e), x !== h.t && (g.innerHTML = h.t = x), h;
              }, {
                e: void 0,
                t: void 0
              }), n;
            })();
          }
          if (Ue(e)) {
            const a = e, n = a.palette;
            return (() => {
              var m = Ee(), g = m.firstChild, p = g.nextSibling, s = p.firstChild, u = s.firstChild, r = u.nextSibling, v = r.firstChild, _ = s.nextSibling;
              return m.$$click = () => B(e), t(g, $(V, {
                get each() {
                  return a.slides.slice(0, X);
                },
                children: (h, M) => (() => {
                  var x = Le();
                  return w((y) => {
                    var ee = h.backgroundColor || n?.background || "#ffffff", te = n?.primary || "#ccc", ae = E(a, M()) || "";
                    return ee !== y.e && ne(x, "background", y.e = ee), te !== y.t && ne(x, "border-color", y.t = te), ae !== y.a && (x.innerHTML = y.a = ae), y;
                  }, {
                    e: void 0,
                    t: void 0,
                    a: void 0
                  }), x;
                })()
              }), null), t(g, $(f, {
                get when() {
                  return a.slides.length > X;
                },
                get children() {
                  var h = De();
                  return h.firstChild, t(h, () => a.slides.length - X, null), h;
                }
              }), null), t(u, () => e.metadata.name), t(r, () => a.slides.length, v), t(_, () => e.metadata.description), m;
            })();
          }
          if (e.dslContent)
            return (() => {
              var a = He(), n = a.firstChild, m = n.firstChild, g = m.nextSibling, p = n.nextSibling, s = p.nextSibling;
              return a.$$click = () => B(e), t(g, () => e.metadata.tags?.includes("mermaid") ? "Mermaid" : "YSL"), t(p, () => e.metadata.name), t(s, () => e.metadata.description), a;
            })();
          const b = e.metadata.thumbnail ? null : E(e);
          return (() => {
            var a = Ae(), n = a.firstChild, m = n.nextSibling, g = m.firstChild, p = g.nextSibling;
            return a.$$click = () => B(e), t(n, $(f, {
              get when() {
                return e.metadata.thumbnail;
              },
              get fallback() {
                return $(f, {
                  when: b,
                  get fallback() {
                    return Ne();
                  },
                  get children() {
                    var s = ce();
                    return s.innerHTML = b, s;
                  }
                });
              },
              get children() {
                var s = de();
                return w((u) => {
                  var r = e.metadata.thumbnail, v = e.metadata.name;
                  return r !== u.e && P(s, "src", u.e = r), v !== u.t && P(s, "alt", u.t = v), u;
                }, {
                  e: void 0,
                  t: void 0
                }), s;
              }
            })), t(g, () => e.metadata.name), t(p, () => e.metadata.description), a;
          })();
        }
      }), null), t(i, $(f, {
        get when() {
          return F(() => K().length === 0)() && !Y();
        },
        get children() {
          var e = xe(), b = e.firstChild;
          return t(b, (() => {
            var a = F(() => !!S().trim());
            return () => a() ? `No templates match “${S().trim()}”` : "No templates available in this category";
          })()), e;
        }
      }), null), w(() => Z.value = S()), l;
    }
  });
};
we(["click", "input", "keydown"]);
export {
  Fe as default
};
