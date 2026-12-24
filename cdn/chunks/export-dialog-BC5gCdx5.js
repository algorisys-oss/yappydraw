import { av as w, aM as k, s as E, az as Pe, bW as Te, aA as We, aw as g, aE as n, aN as o, bs as Fe, aF as Xe, aJ as m, aG as qe, aO as F, dc as Y, aH as u, aP as S, dd as Z, bt as M, aK as v, de as Qe, aj as Ue, b as G, df as Ye, dg as Ze, dh as et, di as Me, dj as tt, dk as it, dl as lt, dm as nt, dn as rt, dp as at } from "./index-boOrwe7h.js";
import "./join-style-C6f1Wx4i.js";
const Le = /* @__PURE__ */ new Map(), Ie = (b, i) => {
  const x = `${b}|${JSON.stringify(i ?? {})}`;
  let $ = Le.get(x);
  return $ || Le.set(x, $ = new Intl.NumberFormat(b, i)), $;
}, st = (b, i) => Ie(b, { maximumFractionDigits: 0 }).format(i), ee = (b, i) => {
  const x = Math.max(0, i) / 1024;
  return x < 1024 ? `${st(b, Math.max(1, Math.round(x)))} KB` : `${Ie(b, { maximumFractionDigits: 1 }).format(Math.round(x / 102.4) / 10)} MB`;
}, [Pt, Tt] = w(null);
k(["click"]);
k(["click"]);
const [Ft, Mt] = w(!1);
k(["click", "input"]);
const [Lt, It] = w(!1);
k(["input", "click"]);
k(["pointerdown", "click"]);
class ot {
  frameCount = 0;
  lastReportTime = 0;
  slowFrames = 0;
  totalDrawTime = 0;
  enabled;
  constructor(i = !0) {
    this.enabled = i, this.lastReportTime = performance.now();
  }
  measureFrame(i, x, $) {
    if (!this.enabled) return;
    this.frameCount++, this.totalDrawTime += i, i > 16.67 && this.slowFrames++;
    const O = performance.now();
    if (O - this.lastReportTime >= 1e3) {
      const C = O - this.lastReportTime, H = this.frameCount / C * 1e3, R = this.totalDrawTime / this.frameCount, K = $ !== void 0 ? ` | ${$} visible` : "";
      console.log(
        `[Perf] ${H.toFixed(1)} FPS | ${R.toFixed(2)}ms avg | ${x} elements${K} | ${this.slowFrames} slow frames`
      ), this.frameCount = 0, this.slowFrames = 0, this.totalDrawTime = 0, this.lastReportTime = O;
    }
  }
  setEnabled(i) {
    this.enabled = i;
  }
}
new ot(!1);
k(["click"]);
k(["click"]);
k(["click", "input"]);
k(["mousedown", "click"]);
k(["click"]);
k(["mousedown", "click", "input"]);
k(["mousedown", "click", "input", "mouseup"]);
k(["click", "mousedown", "input", "mouseup", "keyup"]);
k(["pointerdown", "pointermove", "pointerup", "dblclick", "contextmenu", "click"]);
var ct = /* @__PURE__ */ v("<div class=option-group><label class=checkbox-label><input type=checkbox>Current <!> Only (exact <!> bounds)"), dt = /* @__PURE__ */ v("<label>Duration (seconds)"), pt = /* @__PURE__ */ v("<input type=number min=1 max=120 step=1 style=width:80px>"), ut = /* @__PURE__ */ v("<span class=hint>Exports the current <!> exactly — animations play, no workspace around it."), gt = /* @__PURE__ */ v("<div class=option-group>"), ht = /* @__PURE__ */ v("<div class=option-group><label>Frame rate (fps)</label><input type=number min=5 max=30 step=1 style=width:80px><span class=hint>Higher is smoother but bigger — every frame is stored whole. 12 suits most animations; 20–24 is worth it for fast motion."), te = /* @__PURE__ */ v("<div class=option-group><label></label><div class=scale-group><button></button><button></button></div><span class=hint>"), ft = /* @__PURE__ */ v("<select><option value=fogra39></option><option value=gracol>"), mt = /* @__PURE__ */ v("<label class=checkbox-label><input type=checkbox>"), vt = /* @__PURE__ */ v("<input type=text class=pdf-title-input>"), ie = /* @__PURE__ */ v("<span class=hint>"), bt = /* @__PURE__ */ v("<div class=option-group><label>Scale</label><div class=scale-group><button>1x</button><button>2x</button><button>3x"), xt = /* @__PURE__ */ v("<div class=option-group><label class=checkbox-label><input type=checkbox>White Background"), $t = /* @__PURE__ */ v("<div class=export-modal-overlay><div class=export-modal role=dialog aria-modal=true aria-labelledby=export-dialog-title><div class=export-header><h3 id=export-dialog-title></h3><button class=close-btn></button></div><div class=export-options><div class=option-group><label>Format</label><div class=radio-group style=flex-wrap:wrap;gap:12px><label class=radio-label><input type=radio name=format>PNG</label><label class=radio-label><input type=radio name=format>JPG</label><label class=radio-label><input type=radio name=format>SVG</label><label class=radio-label><input type=radio name=format>PDF</label><label class=radio-label><input type=radio name=format>PPTX</label><label class=radio-label><input type=radio name=format>WebM Video</label><label class=radio-label><input type=radio name=format>MP4 Video</label><label class=radio-label><input type=radio name=format>Animated GIF</label></div></div><div class=option-group><label class=checkbox-label><input type=checkbox>Export Selection Only</label></div></div><div class=export-actions><button class=cancel-btn>Cancel</button><button class=export-confirm-btn>Export"), _t = /* @__PURE__ */ v("<div class=social-targets>"), wt = /* @__PURE__ */ v('<div class="option-group social-export"><label>'), kt = /* @__PURE__ */ v("<button class=social-target-btn type=button><span class=social-target-name></span><span class=social-target-size>"), Et = /* @__PURE__ */ v("<span class=hint>(No items selected)"), St = /* @__PURE__ */ v("<span class=hint>Records the live canvas — use the capture indicator's Stop, or it keeps going until stopped.");
const Dt = (b) => {
  const [i, x] = w("png"), [$, O] = w(!0), [C, H] = w(!1), [R, K] = w("fogra39"), [W, De] = w(!1), [le, Oe] = w(""), [B, ne] = w("editable"), [P, X] = w(2), [j, Be] = w(!0), [L, re] = w(E.selection.length > 0), [q, Ge] = w(!1), [N, ae] = w(5), [V, se] = w(12), I = () => Ze(E.docType) && E.slides.length > 0, He = () => i() === "webm" || i() === "mp4" || i() === "gif", oe = () => I() ? E.slides[E.activeSlideIndex] : void 0, ce = () => {
    const r = oe();
    return r ? Ye(r.dimensions.width, r.dimensions.height) : [];
  }, [z, de] = w(null), Re = async (r) => {
    if (!z()) {
      de(r.presetId);
      try {
        const h = await Qe(r.presetId, {
          docName: Ue()
        });
        if (!h.ok) {
          G(o("socialExport.failed", {
            name: r.name
          }), "error");
          return;
        }
        if (!h.saved) return;
        const D = ee(Y(), h.bytes);
        h.overBudget && r.maxBytes ? G(o("socialExport.overBudget", {
          name: r.name,
          limit: ee(Y(), r.maxBytes),
          size: D
        }), "error", 6e3) : G(o("socialExport.saved", {
          name: r.name,
          width: h.width,
          height: h.height,
          size: D
        }), "success"), b.onClose();
      } finally {
        de(null);
      }
    }
  };
  Pe(() => {
    b.isOpen && (re(Te(() => E.selection.length) > 0), Te(() => {
      const r = E.animTimeline;
      E.docType === "animation" && r && (x((h) => h === "png" ? "gif" : h), ae(Math.max(1, Math.round(r.frameCount / r.fps * 10) / 10)), se(Math.min(30, r.fps)));
    }));
  }), Pe(() => {
    if (b.isOpen) {
      const r = (h) => {
        h.key === "Escape" && (h.preventDefault(), b.onClose());
      };
      window.addEventListener("keydown", r), We(() => window.removeEventListener("keydown", r));
    }
  });
  const je = async () => {
    if (await et(), i() === "png")
      q() && I() && !L() ? Me(E.activeSlideIndex, P()) : tt(P(), j(), L());
    else if (i() === "jpg")
      q() && I() && !L() ? Me(E.activeSlideIndex, P(), !0, "jpeg") : it(P(), L());
    else if (i() === "svg")
      lt(L());
    else if (i() === "pdf")
      try {
        await nt(P(), j(), L(), {
          vector: $(),
          colorMode: $() && C() ? "cmyk" : "rgb",
          profile: R(),
          pdfx: $() && C() && W(),
          title: le()
        });
      } catch (r) {
        G(o("pdfExport.failed", {
          message: r instanceof Error ? r.message : String(r)
        }), "error", 1e4);
      }
    else if (i() === "pptx")
      try {
        await rt(P(), j(), L(), B());
      } catch (r) {
        G(o("pptxExport.failed", {
          message: r instanceof Error ? r.message : String(r)
        }), "error", 1e4);
      }
    else if (i() === "gif") {
      const r = await import("./index-boOrwe7h.js").then((h) => h.dC);
      I() ? r.exportPageGif({
        seconds: N(),
        fps: V()
      }) : r.startCanvasGif({
        fps: V()
      });
    } else if (i() === "webm" || i() === "mp4") {
      const r = i();
      if (I()) {
        const {
          exportPageVideo: h
        } = await import("./index-boOrwe7h.js").then((D) => D.dC);
        h({
          seconds: N(),
          format: r
        });
      } else
        at({
          start: !0,
          format: r
        });
    }
    b.onClose();
  };
  return g(m, {
    get when() {
      return b.isOpen;
    },
    get children() {
      var r = $t(), h = r.firstChild, D = h.firstChild, pe = D.firstChild, A = pe.nextSibling, T = D.nextSibling, Q = T.firstChild, Ne = Q.firstChild, Ve = Ne.nextSibling, ue = Ve.firstChild, ge = ue.firstChild, he = ue.nextSibling, fe = he.firstChild, me = he.nextSibling, ve = me.firstChild, be = me.nextSibling, xe = be.firstChild, $e = be.nextSibling, _e = $e.firstChild, we = $e.nextSibling, ke = we.firstChild, Ee = we.nextSibling, Se = Ee.firstChild, ze = Ee.nextSibling, Ce = ze.firstChild, Ae = Q.nextSibling, U = Ae.firstChild, J = U.firstChild;
      J.nextSibling;
      var Je = T.nextSibling, ye = Je.firstChild, Ke = ye.nextSibling;
      return r.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && b.onClose();
      }, h.$$click = (t) => t.stopPropagation(), n(pe, () => o("exportDialog.title")), Fe(A, "click", b.onClose, !0), n(A, g(Xe, {
        size: 20
      })), n(T, g(m, {
        get when() {
          return oe();
        },
        children: (t) => (() => {
          var a = wt(), c = a.firstChild;
          return n(c, () => o("socialExport.heading")), n(a, g(m, {
            get when() {
              return ce().length > 0;
            },
            get fallback() {
              return (() => {
                var l = ie();
                return n(l, () => o("socialExport.noMatch", {
                  width: t().dimensions.width,
                  height: t().dimensions.height
                })), l;
              })();
            },
            get children() {
              return [(() => {
                var l = ie();
                return n(l, () => o("socialExport.hint")), l;
              })(), (() => {
                var l = _t();
                return n(l, g(qe, {
                  get each() {
                    return ce();
                  },
                  children: (s) => (() => {
                    var _ = kt(), e = _.firstChild, d = e.nextSibling;
                    return _.$$click = () => {
                      Re(s);
                    }, n(e, () => s.name), n(d, (() => {
                      var p = F(() => z() === s.presetId);
                      return () => p() ? o("socialExport.exporting") : o("socialExport.size", {
                        width: s.width,
                        height: s.height
                      });
                    })(), null), n(d, g(m, {
                      get when() {
                        return F(() => !!s.maxBytes)() && z() !== s.presetId;
                      },
                      get children() {
                        return [" · ", F(() => o("socialExport.limit", {
                          limit: ee(Y(), s.maxBytes)
                        }))];
                      }
                    }), null), u((p) => {
                      var f = s.presetId, y = z() !== null;
                      return f !== p.e && S(_, "data-preset", p.e = f), y !== p.t && (_.disabled = p.t = y), p;
                    }, {
                      e: void 0,
                      t: void 0
                    }), _;
                  })()
                })), l;
              })()];
            }
          }), null), a;
        })()
      }), Q), ge.addEventListener("change", () => x("png")), fe.addEventListener("change", () => x("jpg")), ve.addEventListener("change", () => x("svg")), xe.addEventListener("change", () => x("pdf")), _e.addEventListener("change", () => x("pptx")), ke.addEventListener("change", () => x("webm")), Se.addEventListener("change", () => x("mp4")), Ce.addEventListener("change", () => x("gif")), J.addEventListener("change", (t) => re(t.currentTarget.checked)), n(U, (() => {
        var t = F(() => E.selection.length === 0);
        return () => t() && Et();
      })(), null), n(T, g(m, {
        get when() {
          return F(() => !!I())() && (i() === "png" || i() === "jpg");
        },
        get children() {
          var t = ct(), a = t.firstChild, c = a.firstChild, l = c.nextSibling, s = l.nextSibling, _ = s.nextSibling, e = _.nextSibling;
          return e.nextSibling, c.addEventListener("change", (d) => Ge(d.currentTarget.checked)), n(a, Z, s), n(a, () => Z().toLowerCase(), e), u(() => c.checked = q()), t;
        }
      }), null), n(T, g(m, {
        get when() {
          return He();
        },
        get children() {
          var t = gt();
          return n(t, g(m, {
            get when() {
              return I();
            },
            get fallback() {
              return (() => {
                var a = St();
                return a.firstChild, n(a, g(m, {
                  get when() {
                    return i() === "gif";
                  },
                  children: " A GIF capture also stops itself at 60s."
                }), null), a;
              })();
            },
            get children() {
              return [dt(), (() => {
                var a = pt();
                return a.addEventListener("change", (c) => ae(Math.max(1, Math.min(120, parseInt(c.currentTarget.value) || 5)))), u(() => a.value = N()), a;
              })(), (() => {
                var a = ut(), c = a.firstChild, l = c.nextSibling;
                return l.nextSibling, n(a, () => Z().toLowerCase(), l), a;
              })()];
            }
          })), t;
        }
      }), null), n(T, g(m, {
        get when() {
          return i() === "gif";
        },
        get children() {
          var t = ht(), a = t.firstChild, c = a.nextSibling, l = c.nextSibling;
          return l.firstChild, c.addEventListener("change", (s) => se(Math.max(5, Math.min(30, parseInt(s.currentTarget.value) || 12)))), n(l, g(m, {
            get when() {
              return I();
            },
            get children() {
              return [" Roughly ", F(() => Math.round(N() * V())), " frames."];
            }
          }), null), u(() => c.value = V()), t;
        }
      }), null), n(T, g(m, {
        get when() {
          return i() === "pptx";
        },
        get children() {
          var t = te(), a = t.firstChild, c = a.nextSibling, l = c.firstChild, s = l.nextSibling, _ = c.nextSibling;
          return n(a, () => o("pptxExport.mode")), l.$$click = () => ne("editable"), n(l, () => o("pptxExport.editable")), s.$$click = () => ne("pictures"), n(s, () => o("pptxExport.pictures")), n(_, (() => {
            var e = F(() => B() === "editable");
            return () => e() ? o("pptxExport.editableHint") : o("pptxExport.picturesHint");
          })()), u((e) => {
            var d = `scale-btn ${B() === "editable" ? "active" : ""}`, p = B() === "editable", f = `scale-btn ${B() === "pictures" ? "active" : ""}`, y = B() === "pictures";
            return d !== e.e && M(l, e.e = d), p !== e.t && S(l, "aria-pressed", e.t = p), f !== e.a && M(s, e.a = f), y !== e.o && S(s, "aria-pressed", e.o = y), e;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0
          }), t;
        }
      }), null), n(T, g(m, {
        get when() {
          return i() === "pdf";
        },
        get children() {
          return [(() => {
            var t = te(), a = t.firstChild, c = a.nextSibling, l = c.firstChild, s = l.nextSibling, _ = c.nextSibling;
            return n(a, () => o("pdfExport.mode")), l.$$click = () => O(!0), n(l, () => o("pdfExport.vector")), s.$$click = () => O(!1), n(s, () => o("pdfExport.raster")), n(_, (() => {
              var e = F(() => !!$());
              return () => e() ? o("pdfExport.vectorHint") : o("pdfExport.rasterHint");
            })()), u((e) => {
              var d = `scale-btn ${$() ? "active" : ""}`, p = $(), f = `scale-btn ${$() ? "" : "active"}`, y = !$();
              return d !== e.e && M(l, e.e = d), p !== e.t && S(l, "aria-pressed", e.t = p), f !== e.a && M(s, e.a = f), y !== e.o && S(s, "aria-pressed", e.o = y), e;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0
            }), t;
          })(), g(m, {
            get when() {
              return $();
            },
            get children() {
              var t = te(), a = t.firstChild, c = a.nextSibling, l = c.firstChild, s = l.nextSibling, _ = c.nextSibling;
              return n(a, () => o("pdfExport.colorMode")), l.$$click = () => H(!1), n(l, () => o("pdfExport.rgb")), s.$$click = () => H(!0), n(s, () => o("pdfExport.cmyk")), n(t, g(m, {
                get when() {
                  return C();
                },
                get children() {
                  var e = ft(), d = e.firstChild, p = d.nextSibling;
                  return e.addEventListener("change", (f) => K(f.currentTarget.value)), n(d, () => o("pdfExport.profileFogra39")), n(p, () => o("pdfExport.profileGracol")), u(() => S(e, "aria-label", o("pdfExport.profile"))), u(() => e.value = R()), e;
                }
              }), _), n(_, (() => {
                var e = F(() => !!C());
                return () => e() ? o("pdfExport.cmykHint") : o("pdfExport.rgbHint");
              })()), n(t, g(m, {
                get when() {
                  return C();
                },
                get children() {
                  return [(() => {
                    var e = mt(), d = e.firstChild;
                    return d.addEventListener("change", (p) => De(p.currentTarget.checked)), n(e, () => o("pdfExport.pdfx"), null), u(() => d.checked = W()), e;
                  })(), g(m, {
                    get when() {
                      return W();
                    },
                    get children() {
                      return [(() => {
                        var e = vt();
                        return e.$$input = (d) => Oe(d.currentTarget.value), u((d) => {
                          var p = o("pdfExport.title"), f = o("pdfExport.titlePlaceholder");
                          return p !== d.e && S(e, "aria-label", d.e = p), f !== d.t && S(e, "placeholder", d.t = f), d;
                        }, {
                          e: void 0,
                          t: void 0
                        }), u(() => e.value = le()), e;
                      })(), (() => {
                        var e = ie();
                        return n(e, () => o("pdfExport.pdfxHint")), e;
                      })()];
                    }
                  })];
                }
              }), null), u((e) => {
                var d = `scale-btn ${C() ? "" : "active"}`, p = !C(), f = `scale-btn ${C() ? "active" : ""}`, y = C();
                return d !== e.e && M(l, e.e = d), p !== e.t && S(l, "aria-pressed", e.t = p), f !== e.a && M(s, e.a = f), y !== e.o && S(s, "aria-pressed", e.o = y), e;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0
              }), t;
            }
          })];
        }
      }), null), n(T, g(m, {
        get when() {
          return i() === "png" || i() === "jpg" || i() === "pdf" || i() === "pptx";
        },
        get children() {
          return [g(m, {
            get when() {
              return !(i() === "pdf" && $());
            },
            get children() {
              var t = bt(), a = t.firstChild, c = a.nextSibling, l = c.firstChild, s = l.nextSibling, _ = s.nextSibling;
              return l.$$click = () => X(1), s.$$click = () => X(2), _.$$click = () => X(3), u((e) => {
                var d = `scale-btn ${P() === 1 ? "active" : ""}`, p = `scale-btn ${P() === 2 ? "active" : ""}`, f = `scale-btn ${P() === 3 ? "active" : ""}`;
                return d !== e.e && M(l, e.e = d), p !== e.t && M(s, e.t = p), f !== e.a && M(_, e.a = f), e;
              }, {
                e: void 0,
                t: void 0,
                a: void 0
              }), t;
            }
          }), g(m, {
            get when() {
              return i() !== "jpg";
            },
            get children() {
              var t = xt(), a = t.firstChild, c = a.firstChild;
              return c.addEventListener("change", (l) => Be(l.currentTarget.checked)), u(() => c.checked = j()), t;
            }
          })];
        }
      }), null), Fe(ye, "click", b.onClose, !0), Ke.$$click = je, u((t) => {
        var a = o("exportDialog.close"), c = o("exportDialog.close"), l = E.selection.length === 0, s = E.selection.length === 0;
        return a !== t.e && S(A, "aria-label", t.e = a), c !== t.t && S(A, "title", t.t = c), l !== t.a && U.classList.toggle("disabled", t.a = l), s !== t.o && (J.disabled = t.o = s), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), u(() => ge.checked = i() === "png"), u(() => fe.checked = i() === "jpg"), u(() => ve.checked = i() === "svg"), u(() => xe.checked = i() === "pdf"), u(() => _e.checked = i() === "pptx"), u(() => ke.checked = i() === "webm"), u(() => Se.checked = i() === "mp4"), u(() => Ce.checked = i() === "gif"), u(() => J.checked = L()), r;
    }
  });
};
k(["click", "input"]);
export {
  Dt as default
};
