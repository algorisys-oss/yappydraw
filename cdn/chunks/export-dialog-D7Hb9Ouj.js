import { ah as _, ay as y, s as k, al as De, bZ as Be, am as Ye, ai as h, aq as r, az as n, bg as Re, ar as et, av as v, as as Oe, aA as L, dg as le, at as g, aB as S, bh as M, ba as tt, dh as it, aw as f, di as lt, bw as rt, b as V, dj as at, dk as nt, dl as st, dm as ot, dn as ct, dp as Ge, dq as dt, dr as pt, ds as ut, dt as gt, du as ht, dv as vt } from "./index-Ce46d0IM.js";
import "./join-style-CA-XYmoj.js";
const He = /* @__PURE__ */ new Map(), je = (b, a) => {
  const x = `${b}|${JSON.stringify(a ?? {})}`;
  let w = He.get(x);
  return w || He.set(x, w = new Intl.NumberFormat(b, a)), w;
}, ft = (b, a) => je(b, { maximumFractionDigits: 0 }).format(a), re = (b, a) => {
  const x = Math.max(0, a) / 1024;
  return x < 1024 ? `${ft(b, Math.max(1, Math.round(x)))} KB` : `${je(b, { maximumFractionDigits: 1 }).format(Math.round(x / 102.4) / 10)} MB`;
}, [Ot, Gt] = _(null);
y(["click"]);
y(["click"]);
const [Ht, Vt] = _(!1);
y(["click", "input"]);
const [jt, Nt] = _(!1);
y(["input", "click"]);
y(["pointerdown", "click"]);
class mt {
  frameCount = 0;
  lastReportTime = 0;
  slowFrames = 0;
  totalDrawTime = 0;
  enabled;
  constructor(a = !0) {
    this.enabled = a, this.lastReportTime = performance.now();
  }
  measureFrame(a, x, w) {
    if (!this.enabled) return;
    this.frameCount++, this.totalDrawTime += a, a > 16.67 && this.slowFrames++;
    const R = performance.now();
    if (R - this.lastReportTime >= 1e3) {
      const C = R - this.lastReportTime, j = this.frameCount / C * 1e3, N = this.totalDrawTime / this.frameCount, Q = w !== void 0 ? ` | ${w} visible` : "";
      console.log(
        `[Perf] ${j.toFixed(1)} FPS | ${N.toFixed(2)}ms avg | ${x} elements${Q} | ${this.slowFrames} slow frames`
      ), this.frameCount = 0, this.slowFrames = 0, this.totalDrawTime = 0, this.lastReportTime = R;
    }
  }
  setEnabled(a) {
    this.enabled = a;
  }
}
new mt(!1);
y(["click"]);
y(["click"]);
y(["click", "input"]);
y(["mousedown", "click"]);
y(["click"]);
y(["mousedown", "click", "input"]);
y(["mousedown", "click", "input", "mouseup"]);
y(["click", "mousedown", "input", "mouseup", "keyup"]);
y(["pointerdown", "pointermove", "pointerup", "dblclick", "contextmenu", "click"]);
var Ve = /* @__PURE__ */ f("<input type=text class=pdf-title-input>"), Z = /* @__PURE__ */ f("<span class=hint>"), bt = /* @__PURE__ */ f("<div class=option-group><label></label><div class=scale-group>"), xt = /* @__PURE__ */ f("<label>Duration (seconds)"), $t = /* @__PURE__ */ f("<input type=number min=1 max=120 step=1 style=width:80px>"), _t = /* @__PURE__ */ f("<span class=hint>Exports the current <!> exactly — animations play, no workspace around it."), wt = /* @__PURE__ */ f("<div class=option-group>"), kt = /* @__PURE__ */ f("<div class=option-group><label>Frame rate (fps)</label><input type=number min=5 max=30 step=1 style=width:80px><span class=hint>Higher is smoother but bigger — every frame is stored whole. 12 suits most animations; 20–24 is worth it for fast motion."), ae = /* @__PURE__ */ f("<div class=option-group><label></label><div class=scale-group><button></button><button></button></div><span class=hint>"), Et = /* @__PURE__ */ f("<select><option value=fogra39></option><option value=gracol>"), St = /* @__PURE__ */ f("<label class=checkbox-label><input type=checkbox>"), yt = /* @__PURE__ */ f("<div class=option-group><label>Scale</label><div class=scale-group><button>1x</button><button>2x</button><button>3x"), Ct = /* @__PURE__ */ f("<div class=option-group><label class=checkbox-label><input type=checkbox>White Background"), Pt = /* @__PURE__ */ f("<div class=export-modal-overlay><div class=export-modal role=dialog aria-modal=true aria-labelledby=export-dialog-title><div class=export-header><h3 id=export-dialog-title></h3><button class=close-btn></button></div><div class=export-options><div class=option-group><label>Format</label><div class=radio-group style=flex-wrap:wrap;gap:12px><label class=radio-label><input type=radio name=format>PNG</label><label class=radio-label><input type=radio name=format>JPG</label><label class=radio-label><input type=radio name=format>SVG</label><label class=radio-label><input type=radio name=format>PDF</label><label class=radio-label><input type=radio name=format>PPTX</label><label class=radio-label><input type=radio name=format>WebM Video</label><label class=radio-label><input type=radio name=format>MP4 Video</label><label class=radio-label><input type=radio name=format>Animated GIF</label></div></div><div class=option-group><label class=checkbox-label><input type=checkbox>Export Selection Only</label></div></div><div class=export-actions><button class=cancel-btn>Cancel</button><button class=export-confirm-btn>Export"), Tt = /* @__PURE__ */ f("<div class=social-targets>"), Ft = /* @__PURE__ */ f('<div class="option-group social-export"><label>'), Mt = /* @__PURE__ */ f("<button class=social-target-btn type=button><span class=social-target-name></span><span class=social-target-size>"), It = /* @__PURE__ */ f("<span class=hint>(No items selected)"), Lt = /* @__PURE__ */ f("<button>"), Dt = /* @__PURE__ */ f("<span class=hint>Records the live canvas — use the capture indicator's Stop, or it keeps going until stopped.");
const zt = (b) => {
  const [a, x] = _("png"), [w, R] = _(!0), [C, j] = _(!1), [N, Q] = _("fogra39"), [U, Ne] = _(!1), [ne, ze] = _(""), [O, se] = _("editable"), [I, Y] = _(2), [z, qe] = _(!0), [B, oe] = _(k.selection.length > 0), [G, ce] = _("all"), [q, de] = _(""), ee = () => H() && !B() && !ge(), A = () => ee() && G() === "range" && !nt(q(), k.slides.length), Ae = () => !ee() || G() === "all" ? void 0 : G() === "current" ? [k.activeSlideIndex] : q(), [J, pe] = _(5), [X, ue] = _(12), H = () => st(k.docType) && k.slides.length > 0, ge = () => a() === "webm" || a() === "mp4" || a() === "gif", he = () => H() ? k.slides[k.activeSlideIndex] : void 0, ve = () => {
    const c = he();
    return c ? at(c.dimensions.width, c.dimensions.height) : [];
  }, [K, fe] = _(null), Je = async (c) => {
    if (!K()) {
      fe(c.presetId);
      try {
        const $ = await lt(c.presetId, {
          docName: rt()
        });
        if (!$.ok) {
          V(n("socialExport.failed", {
            name: c.name
          }), "error");
          return;
        }
        if (!$.saved) return;
        const F = re(le(), $.bytes);
        $.overBudget && c.maxBytes ? V(n("socialExport.overBudget", {
          name: c.name,
          limit: re(le(), c.maxBytes),
          size: F
        }), "error", 6e3) : V(n("socialExport.saved", {
          name: c.name,
          width: $.width,
          height: $.height,
          size: F
        }), "success"), b.onClose();
      } finally {
        fe(null);
      }
    }
  };
  De(() => {
    b.isOpen && (oe(Be(() => k.selection.length) > 0), ce("all"), de(""), Be(() => {
      const c = k.animTimeline;
      k.docType === "animation" && c && (x(($) => $ === "png" ? "gif" : $), pe(Math.max(1, Math.round(c.frameCount / c.fps * 10) / 10)), ue(Math.min(30, c.fps)));
    }));
  }), De(() => {
    if (b.isOpen) {
      const c = ($) => {
        $.key === "Escape" && ($.preventDefault(), b.onClose());
      };
      window.addEventListener("keydown", c), Ye(() => window.removeEventListener("keydown", c));
    }
  });
  const Xe = async () => {
    if (A()) return;
    const c = Ae(), $ = ot(c, k.slides.length), F = $?.length === 1 ? $[0] : void 0;
    if (await ct(), a() === "png")
      F !== void 0 ? Ge(F, I()) : dt(I(), z(), B(), c);
    else if (a() === "jpg")
      F !== void 0 ? Ge(F, I(), !0, "jpeg") : pt(I(), B(), c);
    else if (a() === "svg")
      ut(B(), {
        pages: c
      });
    else if (a() === "pdf")
      try {
        await gt(I(), z(), B(), {
          pages: c,
          vector: w(),
          colorMode: w() && C() ? "cmyk" : "rgb",
          profile: N(),
          pdfx: w() && C() && U(),
          title: ne()
        });
      } catch (E) {
        V(n("pdfExport.failed", {
          message: E instanceof Error ? E.message : String(E)
        }), "error", 1e4);
      }
    else if (a() === "pptx")
      try {
        await ht(I(), z(), B(), O(), !0, c);
      } catch (E) {
        V(n("pptxExport.failed", {
          message: E instanceof Error ? E.message : String(E)
        }), "error", 1e4);
      }
    else if (a() === "gif") {
      const E = await import("./index-Ce46d0IM.js").then((D) => D.dI);
      H() ? E.exportPageGif({
        seconds: J(),
        fps: X()
      }) : E.startCanvasGif({
        fps: X()
      });
    } else if (a() === "webm" || a() === "mp4") {
      const E = a();
      if (H()) {
        const {
          exportPageVideo: D
        } = await import("./index-Ce46d0IM.js").then((P) => P.dI);
        D({
          seconds: J(),
          format: E
        });
      } else
        vt({
          start: !0,
          format: E
        });
    }
    b.onClose();
  };
  return h(v, {
    get when() {
      return b.isOpen;
    },
    get children() {
      var c = Pt(), $ = c.firstChild, F = $.firstChild, E = F.firstChild, D = E.nextSibling, P = F.nextSibling, te = P.firstChild, Ke = te.firstChild, We = Ke.nextSibling, me = We.firstChild, be = me.firstChild, xe = me.nextSibling, $e = xe.firstChild, _e = xe.nextSibling, we = _e.firstChild, ke = _e.nextSibling, Ee = ke.firstChild, Se = ke.nextSibling, ye = Se.firstChild, Ce = Se.nextSibling, Pe = Ce.firstChild, Te = Ce.nextSibling, Fe = Te.firstChild, Ze = Te.nextSibling, Me = Ze.firstChild, Qe = te.nextSibling, ie = Qe.firstChild, W = ie.firstChild;
      W.nextSibling;
      var Ue = P.nextSibling, Ie = Ue.firstChild, Le = Ie.nextSibling;
      return c.$$click = (l) => {
        l.target === l.currentTarget && !window.getSelection()?.toString() && b.onClose();
      }, $.$$click = (l) => l.stopPropagation(), r(E, () => n("exportDialog.title")), Re(D, "click", b.onClose, !0), r(D, h(et, {
        size: 20
      })), r(P, h(v, {
        get when() {
          return he();
        },
        children: (l) => (() => {
          var s = Ft(), d = s.firstChild;
          return r(d, () => n("socialExport.heading")), r(s, h(v, {
            get when() {
              return ve().length > 0;
            },
            get fallback() {
              return (() => {
                var t = Z();
                return r(t, () => n("socialExport.noMatch", {
                  width: l().dimensions.width,
                  height: l().dimensions.height
                })), t;
              })();
            },
            get children() {
              return [(() => {
                var t = Z();
                return r(t, () => n("socialExport.hint")), t;
              })(), (() => {
                var t = Tt();
                return r(t, h(Oe, {
                  get each() {
                    return ve();
                  },
                  children: (i) => (() => {
                    var p = Mt(), e = p.firstChild, o = e.nextSibling;
                    return p.$$click = () => {
                      Je(i);
                    }, r(e, () => i.name), r(o, (() => {
                      var u = L(() => K() === i.presetId);
                      return () => u() ? n("socialExport.exporting") : n("socialExport.size", {
                        width: i.width,
                        height: i.height
                      });
                    })(), null), r(o, h(v, {
                      get when() {
                        return L(() => !!i.maxBytes)() && K() !== i.presetId;
                      },
                      get children() {
                        return [" · ", L(() => n("socialExport.limit", {
                          limit: re(le(), i.maxBytes)
                        }))];
                      }
                    }), null), g((u) => {
                      var m = i.presetId, T = K() !== null;
                      return m !== u.e && S(p, "data-preset", u.e = m), T !== u.t && (p.disabled = u.t = T), u;
                    }, {
                      e: void 0,
                      t: void 0
                    }), p;
                  })()
                })), t;
              })()];
            }
          }), null), s;
        })()
      }), te), be.addEventListener("change", () => x("png")), $e.addEventListener("change", () => x("jpg")), we.addEventListener("change", () => x("svg")), Ee.addEventListener("change", () => x("pdf")), ye.addEventListener("change", () => x("pptx")), Pe.addEventListener("change", () => x("webm")), Fe.addEventListener("change", () => x("mp4")), Me.addEventListener("change", () => x("gif")), W.addEventListener("change", (l) => oe(l.currentTarget.checked)), r(ie, (() => {
        var l = L(() => k.selection.length === 0);
        return () => l() && It();
      })(), null), r(P, h(v, {
        get when() {
          return ee();
        },
        get children() {
          var l = bt(), s = l.firstChild, d = s.nextSibling;
          return r(s, () => n(k.docType === "slides" ? "pageExport.slides" : "pageExport.pages")), r(d, h(Oe, {
            get each() {
              return k.slides.length > 1 ? ["all", "current", "range"] : ["all", "current"];
            },
            children: (t) => (() => {
              var i = Lt();
              return i.$$click = () => ce(t), r(i, () => n(`pageExport.${t}`)), g((p) => {
                var e = `scale-btn ${G() === t ? "active" : ""}`, o = G() === t;
                return e !== p.e && M(i, p.e = e), o !== p.t && S(i, "aria-pressed", p.t = o), p;
              }, {
                e: void 0,
                t: void 0
              }), i;
            })()
          })), r(l, h(v, {
            get when() {
              return G() === "range";
            },
            get children() {
              return [(() => {
                var t = Ve();
                return t.$$input = (i) => de(i.currentTarget.value), tt((i) => queueMicrotask(() => i.focus()), t), g((i) => {
                  var p = n("pageExport.range"), e = A(), o = n("pageExport.placeholder");
                  return p !== i.e && S(t, "aria-label", i.e = p), e !== i.t && S(t, "aria-invalid", i.t = e), o !== i.a && S(t, "placeholder", i.a = o), i;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), g(() => t.value = q()), t;
              })(), (() => {
                var t = Z();
                return r(t, (() => {
                  var i = L(() => !!(q().trim() && A()));
                  return () => i() ? n("pageExport.invalid", {
                    n: k.slides.length
                  }) : n("pageExport.hint");
                })()), t;
              })()];
            }
          }), null), l;
        }
      }), null), r(P, h(v, {
        get when() {
          return ge();
        },
        get children() {
          var l = wt();
          return r(l, h(v, {
            get when() {
              return H();
            },
            get fallback() {
              return (() => {
                var s = Dt();
                return s.firstChild, r(s, h(v, {
                  get when() {
                    return a() === "gif";
                  },
                  children: " A GIF capture also stops itself at 60s."
                }), null), s;
              })();
            },
            get children() {
              return [xt(), (() => {
                var s = $t();
                return s.addEventListener("change", (d) => pe(Math.max(1, Math.min(120, parseInt(d.currentTarget.value) || 5)))), g(() => s.value = J()), s;
              })(), (() => {
                var s = _t(), d = s.firstChild, t = d.nextSibling;
                return t.nextSibling, r(s, () => it().toLowerCase(), t), s;
              })()];
            }
          })), l;
        }
      }), null), r(P, h(v, {
        get when() {
          return a() === "gif";
        },
        get children() {
          var l = kt(), s = l.firstChild, d = s.nextSibling, t = d.nextSibling;
          return t.firstChild, d.addEventListener("change", (i) => ue(Math.max(5, Math.min(30, parseInt(i.currentTarget.value) || 12)))), r(t, h(v, {
            get when() {
              return H();
            },
            get children() {
              return [" Roughly ", L(() => Math.round(J() * X())), " frames."];
            }
          }), null), g(() => d.value = X()), l;
        }
      }), null), r(P, h(v, {
        get when() {
          return a() === "pptx";
        },
        get children() {
          var l = ae(), s = l.firstChild, d = s.nextSibling, t = d.firstChild, i = t.nextSibling, p = d.nextSibling;
          return r(s, () => n("pptxExport.mode")), t.$$click = () => se("editable"), r(t, () => n("pptxExport.editable")), i.$$click = () => se("pictures"), r(i, () => n("pptxExport.pictures")), r(p, (() => {
            var e = L(() => O() === "editable");
            return () => e() ? n("pptxExport.editableHint") : n("pptxExport.picturesHint");
          })()), g((e) => {
            var o = `scale-btn ${O() === "editable" ? "active" : ""}`, u = O() === "editable", m = `scale-btn ${O() === "pictures" ? "active" : ""}`, T = O() === "pictures";
            return o !== e.e && M(t, e.e = o), u !== e.t && S(t, "aria-pressed", e.t = u), m !== e.a && M(i, e.a = m), T !== e.o && S(i, "aria-pressed", e.o = T), e;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0
          }), l;
        }
      }), null), r(P, h(v, {
        get when() {
          return a() === "pdf";
        },
        get children() {
          return [(() => {
            var l = ae(), s = l.firstChild, d = s.nextSibling, t = d.firstChild, i = t.nextSibling, p = d.nextSibling;
            return r(s, () => n("pdfExport.mode")), t.$$click = () => R(!0), r(t, () => n("pdfExport.vector")), i.$$click = () => R(!1), r(i, () => n("pdfExport.raster")), r(p, (() => {
              var e = L(() => !!w());
              return () => e() ? n("pdfExport.vectorHint") : n("pdfExport.rasterHint");
            })()), g((e) => {
              var o = `scale-btn ${w() ? "active" : ""}`, u = w(), m = `scale-btn ${w() ? "" : "active"}`, T = !w();
              return o !== e.e && M(t, e.e = o), u !== e.t && S(t, "aria-pressed", e.t = u), m !== e.a && M(i, e.a = m), T !== e.o && S(i, "aria-pressed", e.o = T), e;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0
            }), l;
          })(), h(v, {
            get when() {
              return w();
            },
            get children() {
              var l = ae(), s = l.firstChild, d = s.nextSibling, t = d.firstChild, i = t.nextSibling, p = d.nextSibling;
              return r(s, () => n("pdfExport.colorMode")), t.$$click = () => j(!1), r(t, () => n("pdfExport.rgb")), i.$$click = () => j(!0), r(i, () => n("pdfExport.cmyk")), r(l, h(v, {
                get when() {
                  return C();
                },
                get children() {
                  var e = Et(), o = e.firstChild, u = o.nextSibling;
                  return e.addEventListener("change", (m) => Q(m.currentTarget.value)), r(o, () => n("pdfExport.profileFogra39")), r(u, () => n("pdfExport.profileGracol")), g(() => S(e, "aria-label", n("pdfExport.profile"))), g(() => e.value = N()), e;
                }
              }), p), r(p, (() => {
                var e = L(() => !!C());
                return () => e() ? n("pdfExport.cmykHint") : n("pdfExport.rgbHint");
              })()), r(l, h(v, {
                get when() {
                  return C();
                },
                get children() {
                  return [(() => {
                    var e = St(), o = e.firstChild;
                    return o.addEventListener("change", (u) => Ne(u.currentTarget.checked)), r(e, () => n("pdfExport.pdfx"), null), g(() => o.checked = U()), e;
                  })(), h(v, {
                    get when() {
                      return U();
                    },
                    get children() {
                      return [(() => {
                        var e = Ve();
                        return e.$$input = (o) => ze(o.currentTarget.value), g((o) => {
                          var u = n("pdfExport.title"), m = n("pdfExport.titlePlaceholder");
                          return u !== o.e && S(e, "aria-label", o.e = u), m !== o.t && S(e, "placeholder", o.t = m), o;
                        }, {
                          e: void 0,
                          t: void 0
                        }), g(() => e.value = ne()), e;
                      })(), (() => {
                        var e = Z();
                        return r(e, () => n("pdfExport.pdfxHint")), e;
                      })()];
                    }
                  })];
                }
              }), null), g((e) => {
                var o = `scale-btn ${C() ? "" : "active"}`, u = !C(), m = `scale-btn ${C() ? "active" : ""}`, T = C();
                return o !== e.e && M(t, e.e = o), u !== e.t && S(t, "aria-pressed", e.t = u), m !== e.a && M(i, e.a = m), T !== e.o && S(i, "aria-pressed", e.o = T), e;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0
              }), l;
            }
          })];
        }
      }), null), r(P, h(v, {
        get when() {
          return a() === "png" || a() === "jpg" || a() === "pdf" || a() === "pptx";
        },
        get children() {
          return [h(v, {
            get when() {
              return !(a() === "pdf" && w());
            },
            get children() {
              var l = yt(), s = l.firstChild, d = s.nextSibling, t = d.firstChild, i = t.nextSibling, p = i.nextSibling;
              return t.$$click = () => Y(1), i.$$click = () => Y(2), p.$$click = () => Y(3), g((e) => {
                var o = `scale-btn ${I() === 1 ? "active" : ""}`, u = `scale-btn ${I() === 2 ? "active" : ""}`, m = `scale-btn ${I() === 3 ? "active" : ""}`;
                return o !== e.e && M(t, e.e = o), u !== e.t && M(i, e.t = u), m !== e.a && M(p, e.a = m), e;
              }, {
                e: void 0,
                t: void 0,
                a: void 0
              }), l;
            }
          }), h(v, {
            get when() {
              return a() !== "jpg";
            },
            get children() {
              var l = Ct(), s = l.firstChild, d = s.firstChild;
              return d.addEventListener("change", (t) => qe(t.currentTarget.checked)), g(() => d.checked = z()), l;
            }
          })];
        }
      }), null), Re(Ie, "click", b.onClose, !0), Le.$$click = Xe, g((l) => {
        var s = n("exportDialog.close"), d = n("exportDialog.close"), t = k.selection.length === 0, i = k.selection.length === 0, p = A();
        return s !== l.e && S(D, "aria-label", l.e = s), d !== l.t && S(D, "title", l.t = d), t !== l.a && ie.classList.toggle("disabled", l.a = t), i !== l.o && (W.disabled = l.o = i), p !== l.i && (Le.disabled = l.i = p), l;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), g(() => be.checked = a() === "png"), g(() => $e.checked = a() === "jpg"), g(() => we.checked = a() === "svg"), g(() => Ee.checked = a() === "pdf"), g(() => ye.checked = a() === "pptx"), g(() => Pe.checked = a() === "webm"), g(() => Fe.checked = a() === "mp4"), g(() => Me.checked = a() === "gif"), g(() => W.checked = B()), c;
    }
  });
};
y(["click", "input"]);
export {
  zt as default
};
