import { an as C, aR as at, bN as st, ap as lt, av as S, aw as h, aD as L, aA as $, aB as b, aF as p, ay as ct, bO as dt, s as J, aL as E, aN as ut } from "./index-DWLrgdNT.js";
var ht = /* @__PURE__ */ E("<svg><rect rx=10 fill=black></svg>", !1, !0, !1), ft = /* @__PURE__ */ E("<div class=tour-spotlight-ring>"), pt = /* @__PURE__ */ E('<div class=tour-overlay role=dialog aria-modal=true aria-label="Product tour"><svg class=tour-mask width=100% height=100%><defs><mask id=tour-spotlight><rect width=100% height=100% fill=white></rect></mask></defs><rect width=100% height=100% fill=rgba(0,0,0,0.6) mask=url(#tour-spotlight)></rect></svg><div class=tour-tooltip><div class=tour-tooltip-head><span class=tour-step-count> of </span><button class=tour-skip>Skip tour</button></div><h3 class=tour-title></h3><p class=tour-content></p><div class=tour-nav><button class="tour-btn tour-btn-secondary">Back</button><button class="tour-btn tour-btn-primary"></button></div><div class=tour-dots>'), vt = /* @__PURE__ */ E("<button class=tour-dot>");
const Z = "yappy:tour:seen", R = [{
  id: "welcome",
  title: "Welcome to YappyDraw 👋",
  content: "A quick tour of the essentials — about a minute. Click Next to explore each area, or Skip anytime. You can replay this later from Help (?).",
  target: ".text-logo",
  position: "bottom"
}, {
  id: "toolbar",
  title: "Your tools",
  content: "Pick shapes, pen, text, connectors, images and more here. Click a tool — or press its number key — to switch. Drag the handle to move the toolbar.",
  target: ".toolbar-container",
  position: "bottom"
}, {
  id: "canvas",
  title: "The canvas",
  content: "This is your infinite canvas. Draw or drag to create, click to select, scroll to zoom, and hold Space + drag to pan around.",
  target: ".canvas-drop-zone",
  position: "center"
}, {
  id: "properties",
  title: "Properties",
  content: "Select anything to fine-tune it here — fill, stroke, size, text, effects, animation and more. Toggle it with Alt+Enter, and dock, float or collapse it like any other panel.",
  // The BUTTON, not the panel: Properties is a dock panel now, so the panel element only
  // exists while it happens to be open — spotlighting it would silently no-op mid-tour.
  target: ".topbar-properties-btn",
  position: "bottom"
}, {
  id: "utilities",
  title: "Settings & Help",
  content: "Global settings, the Properties toggle, and Help live up here in the top bar. Open Help for keyboard shortcuts and docs — both it and Settings are searchable.",
  target: ".topbar-view-controls",
  position: "bottom"
}, {
  id: "finish",
  title: "You're all set 🎨",
  content: "That's the tour! Reopen it anytime from Help (?) → “Take the tour”. Have fun creating.",
  target: ".help-btn",
  position: "bottom"
}], [w, tt] = C(!1), [v, T] = C(0), bt = w;
function gt() {
  T(0), tt(!0);
}
let et = !1;
function ot() {
  et = !0;
  try {
    localStorage.setItem(Z, "1");
  } catch {
  }
}
function Q(a = !0) {
  tt(!1), a && ot();
}
function X() {
  if (et) return !0;
  try {
    return localStorage.getItem(Z) === "1";
  } catch {
    return !1;
  }
}
function wt() {
  X() || J.appMode !== "presentation" && setTimeout(() => {
    X() || J.appMode === "presentation" || (ot(), gt());
  }, 900);
}
const f = 16, kt = () => {
  const [a, D] = C(null), [P, M] = C({
    top: 0,
    left: 0
  }), A = () => R[v()], z = () => R.length, W = () => v() === z() - 1, F = () => v() === 0, Y = () => {
    W() ? Q(!0) : T((e) => e + 1);
  }, q = () => {
    F() || T((e) => e - 1);
  }, B = () => Q(!0);
  let k;
  const g = () => k?.offsetWidth ?? 378, m = () => k?.offsetHeight ?? 244, I = (e, l) => ({
    top: Math.max(f, Math.min(e, window.innerHeight - m() - f)),
    left: Math.max(f, Math.min(l, window.innerWidth - g() - f))
  }), N = () => {
    const e = A();
    if (!e) return;
    const l = e.target ? document.querySelector(e.target) : null;
    if (!l || e.position === "center") {
      D(l ? l.getBoundingClientRect() : null), M(I(window.innerHeight / 2 - m() / 2, window.innerWidth / 2 - g() / 2));
      return;
    }
    const i = l.getBoundingClientRect();
    D(i);
    let c = 0, s = 0;
    switch (i.height < window.innerHeight / 2 ? e.position ?? "bottom" : i.left > window.innerWidth - i.right ? "left" : "right") {
      case "top":
        c = i.top - m() - f, s = i.left + i.width / 2 - g() / 2;
        break;
      case "bottom":
        c = i.bottom + f, s = i.left + i.width / 2 - g() / 2;
        break;
      case "left":
        c = i.top + i.height / 2 - m() / 2, s = i.left - g() - f;
        break;
      case "right":
        c = i.top + i.height / 2 - m() / 2, s = i.right + f;
        break;
    }
    M(I(c, s));
  };
  at(() => {
    w() && (v(), requestAnimationFrame(() => requestAnimationFrame(N)));
  });
  const y = () => {
    w() && N();
  }, O = (e) => {
    w() && (e.key === "Escape" ? (e.preventDefault(), B()) : e.key === "ArrowRight" || e.key === "Enter" ? (e.preventDefault(), Y()) : e.key === "ArrowLeft" && (e.preventDefault(), q()));
  };
  return st(() => {
    window.addEventListener("resize", y), window.addEventListener("scroll", y, !0), document.addEventListener("keydown", O);
  }), lt(() => {
    window.removeEventListener("resize", y), window.removeEventListener("scroll", y, !0), document.removeEventListener("keydown", O);
  }), S(L, {
    get when() {
      return w();
    },
    get children() {
      var e = pt(), l = e.firstChild, i = l.firstChild, c = i.firstChild;
      c.firstChild;
      var s = l.nextSibling, _ = s.firstChild, x = _.firstChild, it = x.firstChild, rt = x.nextSibling, G = _.nextSibling, K = G.nextSibling, U = K.nextSibling, H = U.firstChild, V = H.nextSibling, nt = U.nextSibling;
      h(c, S(L, {
        get when() {
          return a();
        },
        get children() {
          var o = ht();
          return $((t) => {
            var n = a().left - 6, r = a().top - 6, d = a().width + 12, u = a().height + 12;
            return n !== t.e && b(o, "x", t.e = n), r !== t.t && b(o, "y", t.t = r), d !== t.a && b(o, "width", t.a = d), u !== t.o && b(o, "height", t.o = u), t;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0
          }), o;
        }
      }), null), h(e, S(L, {
        get when() {
          return a();
        },
        get children() {
          var o = ft();
          return $((t) => {
            var n = `${a().top - 6}px`, r = `${a().left - 6}px`, d = `${a().width + 12}px`, u = `${a().height + 12}px`;
            return n !== t.e && p(o, "top", t.e = n), r !== t.t && p(o, "left", t.t = r), d !== t.a && p(o, "width", t.a = d), u !== t.o && p(o, "height", t.o = u), t;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0
          }), o;
        }
      }), s);
      var j = k;
      return typeof j == "function" ? dt(j, s) : k = s, h(x, () => v() + 1, it), h(x, z, null), rt.$$click = B, h(G, () => A()?.title), h(K, () => A()?.content), H.$$click = q, V.$$click = Y, h(V, () => W() ? "Get started" : "Next"), h(nt, S(ct, {
        each: R,
        children: (o, t) => (() => {
          var n = vt();
          return n.$$click = () => T(t()), $((r) => {
            var d = t() === v(), u = `Go to step ${t() + 1}`;
            return d !== r.e && n.classList.toggle("active", r.e = d), u !== r.t && b(n, "aria-label", r.t = u), r;
          }, {
            e: void 0,
            t: void 0
          }), n;
        })()
      })), $((o) => {
        var t = `${P().top}px`, n = `${P().left}px`, r = F();
        return t !== o.e && p(s, "top", o.e = t), n !== o.t && p(s, "left", o.t = n), r !== o.a && (H.disabled = o.a = r), o;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), e;
    }
  });
};
ut(["click"]);
export {
  kt as OnboardingTour,
  kt as default,
  Q as endTour,
  X as hasSeenTour,
  bt as isTourActive,
  wt as maybeAutoStartTour,
  gt as startTour,
  R as tourSteps
};
