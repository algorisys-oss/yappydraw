var C = Uint8Array, N = Uint16Array, Er = Int32Array, wr = new C([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), yr = new C([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), Cr = new C([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), qr = function(n, r) {
  for (var e = new N(31), a = 0; a < 31; ++a)
    e[a] = r += 1 << n[a - 1];
  for (var v = new Er(e[30]), a = 1; a < 30; ++a)
    for (var f = e[a]; f < e[a + 1]; ++f)
      v[f] = f - e[a] << 5 | a;
  return { b: e, r: v };
}, Hr = qr(wr, 2), Or = Hr.b, Fr = Hr.r;
Or[28] = 258, Fr[258] = 28;
var Vr = qr(yr, 0), Xr = Vr.b, Zr = Vr.r, Ar = new N(32768);
for (var S = 0; S < 32768; ++S) {
  var b = (S & 43690) >> 1 | (S & 21845) << 1;
  b = (b & 52428) >> 2 | (b & 13107) << 2, b = (b & 61680) >> 4 | (b & 3855) << 4, Ar[S] = ((b & 65280) >> 8 | (b & 255) << 8) >> 1;
}
var j = (function(n, r, e) {
  for (var a = n.length, v = 0, f = new N(r); v < a; ++v)
    n[v] && ++f[n[v] - 1];
  var t = new N(r);
  for (v = 1; v < r; ++v)
    t[v] = t[v - 1] + f[v - 1] << 1;
  var u;
  if (e) {
    u = new N(1 << r);
    var l = 15 - r;
    for (v = 0; v < a; ++v)
      if (n[v])
        for (var s = v << 4 | n[v], o = r - n[v], i = t[n[v] - 1]++ << o, h = i | (1 << o) - 1; i <= h; ++i)
          u[Ar[i] >> l] = s;
  } else
    for (u = new N(a), v = 0; v < a; ++v)
      n[v] && (u[v] = Ar[t[n[v] - 1]++] >> 15 - n[v]);
  return u;
}), d = new C(288);
for (var S = 0; S < 144; ++S)
  d[S] = 8;
for (var S = 144; S < 256; ++S)
  d[S] = 9;
for (var S = 256; S < 280; ++S)
  d[S] = 7;
for (var S = 280; S < 288; ++S)
  d[S] = 8;
var lr = new C(32);
for (var S = 0; S < 32; ++S)
  lr[S] = 5;
var $r = /* @__PURE__ */ j(d, 9, 0), jr = /* @__PURE__ */ j(d, 9, 1), Lr = /* @__PURE__ */ j(lr, 5, 0), pr = /* @__PURE__ */ j(lr, 5, 1), zr = function(n) {
  for (var r = n[0], e = 1; e < n.length; ++e)
    n[e] > r && (r = n[e]);
  return r;
}, W = function(n, r, e) {
  var a = r / 8 | 0;
  return (n[a] | n[a + 1] << 8) >> (r & 7) & e;
}, mr = function(n, r) {
  var e = r / 8 | 0;
  return (n[e] | n[e + 1] << 8 | n[e + 2] << 16) >> (r & 7);
}, kr = function(n) {
  return (n + 7) / 8 | 0;
}, ur = function(n, r, e) {
  return (r == null || r < 0) && (r = 0), (e == null || e > n.length) && (e = n.length), new C(n.subarray(r, e));
}, _r = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
], A = function(n, r, e) {
  var a = new Error(r || _r[n]);
  if (a.code = n, Error.captureStackTrace && Error.captureStackTrace(a, A), !e)
    throw a;
  return a;
}, Yr = function(n, r, e, a) {
  var v = n.length, f = a ? a.length : 0;
  if (!v || r.f && !r.l)
    return e || new C(0);
  var t = !e, u = t || r.i != 2, l = r.i;
  t && (e = new C(v * 3));
  var s = function(fr) {
    var tr = e.length;
    if (fr > tr) {
      var er = new C(Math.max(tr * 2, fr));
      er.set(e), e = er;
    }
  }, o = r.f || 0, i = r.p || 0, h = r.b || 0, c = r.l, w = r.d, y = r.m, z = r.n, M = v * 8;
  do {
    if (!c) {
      o = W(n, i, 1);
      var E = W(n, i + 1, 3);
      if (i += 3, E)
        if (E == 1)
          c = jr, w = pr, y = 9, z = 5;
        else if (E == 2) {
          var I = W(n, i, 31) + 257, U = W(n, i + 10, 15) + 4, x = I + W(n, i + 5, 31) + 1;
          i += 14;
          for (var g = new C(x), P = new C(19), Z = 0; Z < U; ++Z)
            P[Cr[Z]] = W(n, i + Z * 3, 7);
          i += U * 3;
          for (var O = zr(P), _ = (1 << O) - 1, G = j(P, O, 1), Z = 0; Z < x; ) {
            var V = G[W(n, i, _)];
            i += V & 15;
            var m = V >> 4;
            if (m < 16)
              g[Z++] = m;
            else {
              var q = 0, T = 0;
              for (m == 16 ? (T = 3 + W(n, i, 3), i += 2, q = g[Z - 1]) : m == 17 ? (T = 3 + W(n, i, 7), i += 3) : m == 18 && (T = 11 + W(n, i, 127), i += 7); T--; )
                g[Z++] = q;
            }
          }
          var Y = g.subarray(0, I), H = g.subarray(I);
          y = zr(Y), z = zr(H), c = j(Y, y, 1), w = j(H, z, 1);
        } else
          A(1);
      else {
        var m = kr(i) + 4, k = n[m - 4] | n[m - 3] << 8, D = m + k;
        if (D > v) {
          l && A(0);
          break;
        }
        u && s(h + k), e.set(n.subarray(m, D), h), r.b = h += k, r.p = i = D * 8, r.f = o;
        continue;
      }
      if (i > M) {
        l && A(0);
        break;
      }
    }
    u && s(h + 131072);
    for (var vr = (1 << y) - 1, Q = (1 << z) - 1, L = i; ; L = i) {
      var q = c[mr(n, i) & vr], J = q >> 4;
      if (i += q & 15, i > M) {
        l && A(0);
        break;
      }
      if (q || A(2), J < 256)
        e[h++] = J;
      else if (J == 256) {
        L = i, c = null;
        break;
      } else {
        var K = J - 254;
        if (J > 264) {
          var Z = J - 257, B = wr[Z];
          K = W(n, i, (1 << B) - 1) + Or[Z], i += B;
        }
        var X = w[mr(n, i) & Q], rr = X >> 4;
        X || A(3), i += X & 15;
        var H = Xr[rr];
        if (rr > 3) {
          var B = yr[rr];
          H += mr(n, i) & (1 << B) - 1, i += B;
        }
        if (i > M) {
          l && A(0);
          break;
        }
        u && s(h + 131072);
        var nr = h + K;
        if (h < H) {
          var hr = f - H, sr = Math.min(H, nr);
          for (hr + h < 0 && A(3); h < sr; ++h)
            e[h] = a[hr + h];
        }
        for (; h < nr; ++h)
          e[h] = e[h - H];
      }
    }
    r.l = c, r.p = L, r.b = h, r.f = o, c && (o = 1, r.m = y, r.d = w, r.n = z);
  } while (!o);
  return h != e.length && t ? ur(e, 0, h) : e.subarray(0, h);
}, p = function(n, r, e) {
  e <<= r & 7;
  var a = r / 8 | 0;
  n[a] |= e, n[a + 1] |= e >> 8;
}, ir = function(n, r, e) {
  e <<= r & 7;
  var a = r / 8 | 0;
  n[a] |= e, n[a + 1] |= e >> 8, n[a + 2] |= e >> 16;
}, Mr = function(n, r) {
  for (var e = [], a = 0; a < n.length; ++a)
    n[a] && e.push({ s: a, f: n[a] });
  var v = e.length, f = e.slice();
  if (!v)
    return { t: Jr, l: 0 };
  if (v == 1) {
    var t = new C(e[0].s + 1);
    return t[e[0].s] = 1, { t, l: 1 };
  }
  e.sort(function(D, I) {
    return D.f - I.f;
  }), e.push({ s: -1, f: 25001 });
  var u = e[0], l = e[1], s = 0, o = 1, i = 2;
  for (e[0] = { s: -1, f: u.f + l.f, l: u, r: l }; o != v - 1; )
    u = e[e[s].f < e[i].f ? s++ : i++], l = e[s != o && e[s].f < e[i].f ? s++ : i++], e[o++] = { s: -1, f: u.f + l.f, l: u, r: l };
  for (var h = f[0].s, a = 1; a < v; ++a)
    f[a].s > h && (h = f[a].s);
  var c = new N(h + 1), w = Tr(e[o - 1], c, 0);
  if (w > r) {
    var a = 0, y = 0, z = w - r, M = 1 << z;
    for (f.sort(function(I, U) {
      return c[U.s] - c[I.s] || I.f - U.f;
    }); a < v; ++a) {
      var E = f[a].s;
      if (c[E] > r)
        y += M - (1 << w - c[E]), c[E] = r;
      else
        break;
    }
    for (y >>= z; y > 0; ) {
      var m = f[a].s;
      c[m] < r ? y -= 1 << r - c[m]++ - 1 : ++a;
    }
    for (; a >= 0 && y; --a) {
      var k = f[a].s;
      c[k] == r && (--c[k], ++y);
    }
    w = r;
  }
  return { t: new C(c), l: w };
}, Tr = function(n, r, e) {
  return n.s == -1 ? Math.max(Tr(n.l, r, e + 1), Tr(n.r, r, e + 1)) : r[n.s] = e;
}, Dr = function(n) {
  for (var r = n.length; r && !n[--r]; )
    ;
  for (var e = new N(++r), a = 0, v = n[0], f = 1, t = function(l) {
    e[a++] = l;
  }, u = 1; u <= r; ++u)
    if (n[u] == v && u != r)
      ++f;
    else {
      if (!v && f > 2) {
        for (; f > 138; f -= 138)
          t(32754);
        f > 2 && (t(f > 10 ? f - 11 << 5 | 28690 : f - 3 << 5 | 12305), f = 0);
      } else if (f > 3) {
        for (t(v), --f; f > 6; f -= 6)
          t(8304);
        f > 2 && (t(f - 3 << 5 | 8208), f = 0);
      }
      for (; f--; )
        t(v);
      f = 1, v = n[u];
    }
  return { c: e.subarray(0, a), n: r };
}, or = function(n, r) {
  for (var e = 0, a = 0; a < r.length; ++a)
    e += n[a] * r[a];
  return e;
}, Gr = function(n, r, e) {
  var a = e.length, v = kr(r + 2);
  n[v] = a & 255, n[v + 1] = a >> 8, n[v + 2] = n[v] ^ 255, n[v + 3] = n[v + 1] ^ 255;
  for (var f = 0; f < a; ++f)
    n[v + f + 4] = e[f];
  return (v + 4 + a) * 8;
}, Ir = function(n, r, e, a, v, f, t, u, l, s, o) {
  p(r, o++, e), ++v[256];
  for (var i = Mr(v, 15), h = i.t, c = i.l, w = Mr(f, 15), y = w.t, z = w.l, M = Dr(h), E = M.c, m = M.n, k = Dr(y), D = k.c, I = k.n, U = new N(19), x = 0; x < E.length; ++x)
    ++U[E[x] & 31];
  for (var x = 0; x < D.length; ++x)
    ++U[D[x] & 31];
  for (var g = Mr(U, 7), P = g.t, Z = g.l, O = 19; O > 4 && !P[Cr[O - 1]]; --O)
    ;
  var _ = s + 5 << 3, G = or(v, d) + or(f, lr) + t, V = or(v, h) + or(f, y) + t + 14 + 3 * O + or(U, P) + 2 * U[16] + 3 * U[17] + 7 * U[18];
  if (l >= 0 && _ <= G && _ <= V)
    return Gr(r, o, n.subarray(l, l + s));
  var q, T, Y, H;
  if (p(r, o, 1 + (V < G)), o += 2, V < G) {
    q = j(h, c, 0), T = h, Y = j(y, z, 0), H = y;
    var vr = j(P, Z, 0);
    p(r, o, m - 257), p(r, o + 5, I - 1), p(r, o + 10, O - 4), o += 14;
    for (var x = 0; x < O; ++x)
      p(r, o + 3 * x, P[Cr[x]]);
    o += 3 * O;
    for (var Q = [E, D], L = 0; L < 2; ++L)
      for (var J = Q[L], x = 0; x < J.length; ++x) {
        var K = J[x] & 31;
        p(r, o, vr[K]), o += P[K], K > 15 && (p(r, o, J[x] >> 5 & 127), o += J[x] >> 12);
      }
  } else
    q = $r, T = d, Y = Lr, H = lr;
  for (var x = 0; x < u; ++x) {
    var B = a[x];
    if (B > 255) {
      var K = B >> 18 & 31;
      ir(r, o, q[K + 257]), o += T[K + 257], K > 7 && (p(r, o, B >> 23 & 31), o += wr[K]);
      var X = B & 31;
      ir(r, o, Y[X]), o += H[X], X > 3 && (ir(r, o, B >> 5 & 8191), o += yr[X]);
    } else
      ir(r, o, q[B]), o += T[B];
  }
  return ir(r, o, q[256]), o + T[256];
}, br = /* @__PURE__ */ new Er([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Jr = /* @__PURE__ */ new C(0), dr = function(n, r, e, a, v, f) {
  var t = f.z || n.length, u = new C(a + t + 5 * (1 + Math.ceil(t / 7e3)) + v), l = u.subarray(a, u.length - v), s = f.l, o = (f.r || 0) & 7;
  if (r) {
    o && (l[0] = f.r >> 3);
    for (var i = br[r - 1], h = i >> 13, c = i & 8191, w = (1 << e) - 1, y = f.p || new N(32768), z = f.h || new N(w + 1), M = Math.ceil(e / 3), E = 2 * M, m = function(xr) {
      return (n[xr] ^ n[xr + 1] << M ^ n[xr + 2] << E) & w;
    }, k = new Er(25e3), D = new N(288), I = new N(32), U = 0, x = 0, g = f.i || 0, P = 0, Z = f.w || 0, O = 0; g + 2 < t; ++g) {
      var _ = m(g), G = g & 32767, V = z[_];
      if (y[G] = V, z[_] = G, Z <= g) {
        var q = t - g;
        if ((U > 7e3 || P > 24576) && (q > 423 || !s)) {
          o = Ir(n, l, 0, k, D, I, x, P, O, g - O, o), P = U = x = 0, O = g;
          for (var T = 0; T < 286; ++T)
            D[T] = 0;
          for (var T = 0; T < 30; ++T)
            I[T] = 0;
        }
        var Y = 2, H = 0, vr = c, Q = G - V & 32767;
        if (q > 2 && _ == m(g - Q))
          for (var L = Math.min(h, q) - 1, J = Math.min(32767, g), K = Math.min(258, q); Q <= J && --vr && G != V; ) {
            if (n[g + Y] == n[g + Y - Q]) {
              for (var B = 0; B < K && n[g + B] == n[g + B - Q]; ++B)
                ;
              if (B > Y) {
                if (Y = B, H = Q, B > L)
                  break;
                for (var X = Math.min(Q, B - 2), rr = 0, T = 0; T < X; ++T) {
                  var nr = g - Q + T & 32767, hr = y[nr], sr = nr - hr & 32767;
                  sr > rr && (rr = sr, V = nr);
                }
              }
            }
            G = V, V = y[G], Q += G - V & 32767;
          }
        if (H) {
          k[P++] = 268435456 | Fr[Y] << 18 | Zr[H];
          var fr = Fr[Y] & 31, tr = Zr[H] & 31;
          x += wr[fr] + yr[tr], ++D[257 + fr], ++I[tr], Z = g + Y, ++U;
        } else
          k[P++] = n[g], ++D[n[g]];
      }
    }
    for (g = Math.max(g, Z); g < t; ++g)
      k[P++] = n[g], ++D[n[g]];
    o = Ir(n, l, s, k, D, I, x, P, O, g - O, o), s || (f.r = o & 7 | l[o / 8 | 0] << 3, o -= 7, f.h = z, f.p = y, f.i = g, f.w = Z);
  } else {
    for (var g = f.w || 0; g < t + s; g += 65535) {
      var er = g + 65535;
      er >= t && (l[o / 8 | 0] = s, er = t), o = Gr(l, o + 1, n.subarray(g, er));
    }
    f.i = t;
  }
  return ur(u, 0, a + kr(o) + v);
}, rn = /* @__PURE__ */ (function() {
  for (var n = new Int32Array(256), r = 0; r < 256; ++r) {
    for (var e = r, a = 9; --a; )
      e = (e & 1 && -306674912) ^ e >>> 1;
    n[r] = e;
  }
  return n;
})(), Kr = function() {
  var n = -1;
  return {
    p: function(r) {
      for (var e = n, a = 0; a < r.length; ++a)
        e = rn[e & 255 ^ r[a]] ^ e >>> 8;
      n = e;
    },
    d: function() {
      return ~n;
    }
  };
}, Nr = function() {
  var n = 1, r = 0;
  return {
    p: function(e) {
      for (var a = n, v = r, f = e.length | 0, t = 0; t != f; ) {
        for (var u = Math.min(t + 2655, f); t < u; ++t)
          v += a += e[t];
        a = (a & 65535) + 15 * (a >> 16), v = (v & 65535) + 15 * (v >> 16);
      }
      n = a, r = v;
    },
    d: function() {
      return n %= 65521, r %= 65521, (n & 255) << 24 | (n & 65280) << 8 | (r & 255) << 8 | r >> 8;
    }
  };
}, Qr = function(n, r, e, a, v) {
  if (!v && (v = { l: 1 }, r.dictionary)) {
    var f = r.dictionary.subarray(-32768), t = new C(f.length + n.length);
    t.set(f), t.set(n, f.length), n = t, v.w = f.length;
  }
  return dr(n, r.level == null ? 6 : r.level, r.mem == null ? v.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(n.length))) * 1.5) : 20 : 12 + r.mem, e, a, v);
}, Ur = function(n, r) {
  var e = {};
  for (var a in n)
    e[a] = n[a];
  for (var a in r)
    e[a] = r[a];
  return e;
}, $ = function(n, r) {
  return n[r] | n[r + 1] << 8;
}, R = function(n, r) {
  return (n[r] | n[r + 1] << 8 | n[r + 2] << 16 | n[r + 3] << 24) >>> 0;
}, Sr = function(n, r) {
  return R(n, r) + R(n, r + 4) * 4294967296;
}, F = function(n, r, e) {
  for (; e; ++r)
    n[r] = e, e >>>= 8;
}, nn = function(n, r) {
  var e = r.level, a = e == 0 ? 0 : e < 6 ? 1 : e == 9 ? 3 : 2;
  if (n[0] = 120, n[1] = a << 6 | (r.dictionary && 32), n[1] |= 31 - (n[0] << 8 | n[1]) % 31, r.dictionary) {
    var v = Nr();
    v.p(r.dictionary), F(n, 2, v.d());
  }
}, en = function(n, r) {
  return ((n[0] & 15) != 8 || n[0] >> 4 > 7 || (n[0] << 8 | n[1]) % 31) && A(6, "invalid zlib data"), (n[1] >> 5 & 1) == 1 && A(6, "invalid zlib data: " + (n[1] & 32 ? "need" : "unexpected") + " dictionary"), (n[1] >> 3 & 4) + 2;
};
function an(n, r) {
  return Qr(n, r || {}, 0, 0);
}
function vn(n, r) {
  return Yr(n, { i: 2 }, r && r.out, r && r.dictionary);
}
function sn(n, r) {
  r || (r = {});
  var e = Nr();
  e.p(n);
  var a = Qr(n, r, r.dictionary ? 6 : 2, 4);
  return nn(a, r), F(a, a.length - 4, e.d()), a;
}
function gn(n, r) {
  return Yr(n.subarray(en(n), -4), { i: 2 }, r, r);
}
var Rr = function(n, r, e, a) {
  for (var v in n) {
    var f = n[v], t = r + v, u = a;
    Array.isArray(f) && (u = Ur(a, f[1]), f = f[0]), ArrayBuffer.isView(f) ? e[t] = [f, u] : (e[t += "/"] = [new C(0), u], Rr(f, t, e, a));
  }
}, Pr = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), Br = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), fn = 0;
try {
  Br.decode(Jr, { stream: !0 }), fn = 1;
} catch {
}
var tn = function(n) {
  for (var r = "", e = 0; ; ) {
    var a = n[e++], v = (a > 127) + (a > 223) + (a > 239);
    if (e + v > n.length)
      return { s: r, r: ur(n, e - 1) };
    v ? v == 3 ? (a = ((a & 15) << 18 | (n[e++] & 63) << 12 | (n[e++] & 63) << 6 | n[e++] & 63) - 65536, r += String.fromCharCode(55296 | a >> 10, 56320 | a & 1023)) : v & 1 ? r += String.fromCharCode((a & 31) << 6 | n[e++] & 63) : r += String.fromCharCode((a & 15) << 12 | (n[e++] & 63) << 6 | n[e++] & 63) : r += String.fromCharCode(a);
  }
};
function gr(n, r) {
  var e;
  if (Pr)
    return Pr.encode(n);
  for (var a = n.length, v = new C(n.length + (n.length >> 1)), f = 0, t = function(s) {
    v[f++] = s;
  }, e = 0; e < a; ++e) {
    if (f + 5 > v.length) {
      var u = new C(f + 8 + (a - e << 1));
      u.set(v), v = u;
    }
    var l = n.charCodeAt(e);
    l < 128 || r ? t(l) : l < 2048 ? (t(192 | l >> 6), t(128 | l & 63)) : l > 55295 && l < 57344 ? (l = 65536 + (l & 1047552) | n.charCodeAt(++e) & 1023, t(240 | l >> 18), t(128 | l >> 12 & 63), t(128 | l >> 6 & 63), t(128 | l & 63)) : (t(224 | l >> 12), t(128 | l >> 6 & 63), t(128 | l & 63));
  }
  return ur(v, 0, f);
}
function on(n, r) {
  if (r) {
    for (var e = "", a = 0; a < n.length; a += 16384)
      e += String.fromCharCode.apply(null, n.subarray(a, a + 16384));
    return e;
  } else {
    if (Br)
      return Br.decode(n);
    var v = tn(n), f = v.s, e = v.r;
    return e.length && A(8), f;
  }
}
var ln = function(n, r) {
  return r + 30 + $(n, r + 26) + $(n, r + 28);
}, un = function(n, r, e) {
  var a = $(n, r + 28), v = $(n, r + 30), f = on(n.subarray(r + 46, r + 46 + a), !($(n, r + 8) & 2048)), t = r + 46 + a, u = hn(n, t, v, e, R(n, r + 20), R(n, r + 24), R(n, r + 42)), l = u[0], s = u[1], o = u[2];
  return [$(n, r + 10), l, s, f, t + v + $(n, r + 32), o];
}, hn = function(n, r, e, a, v, f, t) {
  var u = v == 4294967295, l = f == 4294967295, s = t == 4294967295, o = r + e, i = u + l + s;
  if (a && i) {
    for (; r + 4 < o; r += 4 + $(n, r + 2))
      if ($(n, r) == 1)
        return [
          u ? Sr(n, r + 4 + 8 * l) : v,
          l ? Sr(n, r + 4) : f,
          s ? Sr(n, r + 4 + 8 * (l + u)) : t,
          1
        ];
    a < 2 && A(13);
  }
  return [v, f, t, 0];
}, ar = function(n) {
  var r = 0;
  if (n)
    for (var e in n) {
      var a = n[e].length;
      a > 65535 && A(9), r += a + 4;
    }
  return r;
}, cr = function(n, r, e, a, v, f, t, u) {
  var l = a.length, s = e.extra, o = u && u.length, i = ar(s);
  F(n, r, t != null ? 33639248 : 67324752), r += 4, t != null && (n[r++] = 20, n[r++] = e.os), n[r] = 20, r += 2, n[r++] = e.flag << 1 | (f < 0 && 8), n[r++] = v && 8, n[r++] = e.compression & 255, n[r++] = e.compression >> 8;
  var h = new Date(e.mtime == null ? Date.now() : e.mtime), c = h.getFullYear() - 1980;
  if ((c < 0 || c > 119) && A(10), F(n, r, c << 25 | h.getMonth() + 1 << 21 | h.getDate() << 16 | h.getHours() << 11 | h.getMinutes() << 5 | h.getSeconds() >> 1), r += 4, f != -1 && (F(n, r, e.crc), F(n, r + 4, f < 0 ? -f - 2 : f), F(n, r + 8, e.size)), F(n, r + 12, l), F(n, r + 14, i), r += 16, t != null && (F(n, r, o), F(n, r + 6, e.attrs), F(n, r + 10, t), r += 14), n.set(a, r), r += l, i)
    for (var w in s) {
      var y = s[w], z = y.length;
      F(n, r, +w), F(n, r + 2, z), n.set(y, r + 4), r += 4 + z;
    }
  return o && (n.set(u, r), r += o), r;
}, Wr = function(n, r, e, a, v) {
  F(n, r, 101010256), F(n, r + 8, e), F(n, r + 10, e), F(n, r + 12, a), F(n, r + 16, v);
}, cn = /* @__PURE__ */ (function() {
  function n(r) {
    this.filename = r, this.c = Kr(), this.size = 0, this.compression = 0;
  }
  return n.prototype.process = function(r, e) {
    this.ondata(null, r, e);
  }, n.prototype.push = function(r, e) {
    this.ondata || A(5), this.c.p(r), this.size += r.length, e && (this.crc = this.c.d()), this.process(r, e || !1);
  }, n;
})(), wn = /* @__PURE__ */ (function() {
  function n(r) {
    this.ondata = r, this.u = [], this.d = 1;
  }
  return n.prototype.add = function(r) {
    var e = this;
    if (this.ondata || A(5), this.d & 2)
      this.ondata(A(4 + (this.d & 1) * 8, 0, 1), null, !1);
    else {
      var a = gr(r.filename), v = a.length, f = r.comment, t = f && gr(f), u = v != r.filename.length || t && f.length != t.length, l = v + ar(r.extra) + 30;
      v > 65535 && this.ondata(A(11, 0, 1), null, !1);
      var s = new C(l);
      cr(s, 0, r, a, u, -1);
      var o = [s], i = function() {
        for (var z = 0, M = o; z < M.length; z++) {
          var E = M[z];
          e.ondata(null, E, !1);
        }
        o = [];
      }, h = this.d;
      this.d = 0;
      var c = this.u.length, w = Ur(r, {
        f: a,
        u,
        o: t,
        t: function() {
          r.terminate && r.terminate();
        },
        r: function() {
          if (i(), h) {
            var z = e.u[c + 1];
            z ? z.r() : e.d = 1;
          }
          h = 1;
        }
      }), y = 0;
      r.ondata = function(z, M, E) {
        if (z)
          e.ondata(z, M, E), e.terminate();
        else if (y += M.length, o.push(M), E) {
          var m = new C(16);
          F(m, 0, 134695760), F(m, 4, r.crc), F(m, 8, y), F(m, 12, r.size), o.push(m), w.c = y, w.b = l + y + 16, w.crc = r.crc, w.size = r.size, h && w.r(), h = 1;
        } else h && i();
      }, this.u.push(w);
    }
  }, n.prototype.end = function() {
    var r = this;
    if (this.d & 2) {
      this.ondata(A(4 + (this.d & 1) * 8, 0, 1), null, !0);
      return;
    }
    this.d ? this.e() : this.u.push({
      r: function() {
        r.d & 1 && (r.u.splice(-1, 1), r.e());
      },
      t: function() {
      }
    }), this.d = 3;
  }, n.prototype.e = function() {
    for (var r = 0, e = 0, a = 0, v = 0, f = this.u; v < f.length; v++) {
      var t = f[v];
      a += 46 + t.f.length + ar(t.extra) + (t.o ? t.o.length : 0);
    }
    for (var u = new C(a + 22), l = 0, s = this.u; l < s.length; l++) {
      var t = s[l];
      cr(u, r, t, t.f, t.u, -t.c - 2, e, t.o), r += 46 + t.f.length + ar(t.extra) + (t.o ? t.o.length : 0), e += t.b;
    }
    Wr(u, r, this.u.length, a, e), this.ondata(null, u, !0), this.d = 2;
  }, n.prototype.terminate = function() {
    for (var r = 0, e = this.u; r < e.length; r++) {
      var a = e[r];
      a.t();
    }
    this.d = 2;
  }, n;
})();
function yn(n, r) {
  r || (r = {});
  var e = {}, a = [];
  Rr(n, "", e, r);
  var v = 0, f = 0;
  for (var t in e) {
    var u = e[t], l = u[0], s = u[1], o = s.level == 0 ? 0 : 8, i = gr(t), h = i.length, c = s.comment, w = c && gr(c), y = w && w.length, z = ar(s.extra);
    h > 65535 && A(11);
    var M = o ? an(l, s) : l, E = M.length, m = Kr();
    m.p(l), a.push(Ur(s, {
      size: l.length,
      crc: m.d(),
      c: M,
      f: i,
      m: w,
      u: h != t.length || w && c.length != y,
      o: v,
      compression: o
    })), v += 30 + h + z + E, f += 76 + 2 * (h + z) + (y || 0) + E;
  }
  for (var k = new C(f + 22), D = v, I = f - v, U = 0; U < a.length; ++U) {
    var i = a[U];
    cr(k, i.o, i, i.f, i.u, i.c.length);
    var x = 30 + i.f.length + ar(i.extra);
    k.set(i.c, i.o + x), cr(k, v, i, i.f, i.u, i.c.length, i.o, i.m), v += 16 + x + (i.m ? i.m.length : 0);
  }
  return Wr(k, v, a.length, I, D), k;
}
function xn(n, r) {
  for (var e = {}, a = n.length - 22; R(n, a) != 101010256; --a)
    (!a || n.length - a > 65558) && A(13);
  var v = $(n, a + 8);
  if (!v)
    return {};
  var f = R(n, a + 16), t = R(n, a - 20) == 117853008;
  if (t) {
    var u = R(n, a - 12);
    t = R(n, u) == 101075792, t && (v = R(n, u + 32), f = R(n, u + 48));
  }
  for (var l = r && r.filter, s = 0; s < v; ++s) {
    var o = un(n, f, t), i = o[0], h = o[1], c = o[2], w = o[3], y = o[4], z = o[5], M = ln(n, z);
    f = y, (!l || l({
      name: w,
      size: h,
      originalSize: c,
      compression: i
    })) && (i ? i == 8 ? e[w] = vn(n.subarray(M, M + h), { out: new C(c) }) : A(14, "unknown compression type " + i) : e[w] = ur(n, M, M + h));
  }
  return e;
}
export {
  wn as Z,
  gr as a,
  cn as b,
  sn as c,
  gn as d,
  vn as i,
  on as s,
  xn as u,
  yn as z
};
