import { bO as Tn, a3 as kn, a4 as Fn, bP as Un, G as Cn, bQ as En, bR as ar, bS as On } from "./index-BwPsgkH3.js";
String.prototype.codePointAt || (function() {
  var e = (function() {
    try {
      var t = {}, n = Object.defineProperty, a = n(t, t, t) && n;
    } catch {
    }
    return a;
  })(), r = function(t) {
    if (this == null)
      throw TypeError();
    var n = String(this), a = n.length, s = t ? Number(t) : 0;
    if (s != s && (s = 0), !(s < 0 || s >= a)) {
      var i = n.charCodeAt(s), u;
      return (
        // check if it’s the start of a surrogate pair
        i >= 55296 && i <= 56319 && // high surrogate
        a > s + 1 && (u = n.charCodeAt(s + 1), u >= 56320 && u <= 57343) ? (i - 55296) * 1024 + u - 56320 + 65536 : i
      );
    }
  };
  e ? e(String.prototype, "codePointAt", {
    value: r,
    configurable: !0,
    writable: !0
  }) : String.prototype.codePointAt = r;
})();
var kr = 0, kt = -3;
function Le() {
  this.table = new Uint16Array(16), this.trans = new Uint16Array(288);
}
function wn(e, r) {
  this.source = e, this.sourceIndex = 0, this.tag = 0, this.bitcount = 0, this.dest = r, this.destLen = 0, this.ltree = new Le(), this.dtree = new Le();
}
var Ft = new Le(), Ut = new Le(), Fr = new Uint8Array(30), Ur = new Uint16Array(30), Ct = new Uint8Array(30), Et = new Uint16Array(30), Ln = new Uint8Array([
  16,
  17,
  18,
  0,
  8,
  7,
  9,
  6,
  10,
  5,
  11,
  4,
  12,
  3,
  13,
  2,
  14,
  1,
  15
]), Mr = new Le(), se = new Uint8Array(320);
function Ot(e, r, t, n) {
  var a, s;
  for (a = 0; a < t; ++a)
    e[a] = 0;
  for (a = 0; a < 30 - t; ++a)
    e[a + t] = a / t | 0;
  for (s = n, a = 0; a < 30; ++a)
    r[a] = s, s += 1 << e[a];
}
function Rn(e, r) {
  var t;
  for (t = 0; t < 7; ++t)
    e.table[t] = 0;
  for (e.table[7] = 24, e.table[8] = 152, e.table[9] = 112, t = 0; t < 24; ++t)
    e.trans[t] = 256 + t;
  for (t = 0; t < 144; ++t)
    e.trans[24 + t] = t;
  for (t = 0; t < 8; ++t)
    e.trans[168 + t] = 280 + t;
  for (t = 0; t < 112; ++t)
    e.trans[176 + t] = 144 + t;
  for (t = 0; t < 5; ++t)
    r.table[t] = 0;
  for (r.table[5] = 32, t = 0; t < 32; ++t)
    r.trans[t] = t;
}
var Pr = new Uint16Array(16);
function sr(e, r, t, n) {
  var a, s;
  for (a = 0; a < 16; ++a)
    e.table[a] = 0;
  for (a = 0; a < n; ++a)
    e.table[r[t + a]]++;
  for (e.table[0] = 0, s = 0, a = 0; a < 16; ++a)
    Pr[a] = s, s += e.table[a];
  for (a = 0; a < n; ++a)
    r[t + a] && (e.trans[Pr[r[t + a]]++] = a);
}
function Dn(e) {
  e.bitcount-- || (e.tag = e.source[e.sourceIndex++], e.bitcount = 7);
  var r = e.tag & 1;
  return e.tag >>>= 1, r;
}
function ie(e, r, t) {
  if (!r)
    return t;
  for (; e.bitcount < 24; )
    e.tag |= e.source[e.sourceIndex++] << e.bitcount, e.bitcount += 8;
  var n = e.tag & 65535 >>> 16 - r;
  return e.tag >>>= r, e.bitcount -= r, n + t;
}
function vr(e, r) {
  for (; e.bitcount < 24; )
    e.tag |= e.source[e.sourceIndex++] << e.bitcount, e.bitcount += 8;
  var t = 0, n = 0, a = 0, s = e.tag;
  do
    n = 2 * n + (s & 1), s >>>= 1, ++a, t += r.table[a], n -= r.table[a];
  while (n >= 0);
  return e.tag = s, e.bitcount -= a, r.trans[t + n];
}
function An(e, r, t) {
  var n, a, s, i, u, o;
  for (n = ie(e, 5, 257), a = ie(e, 5, 1), s = ie(e, 4, 4), i = 0; i < 19; ++i)
    se[i] = 0;
  for (i = 0; i < s; ++i) {
    var l = ie(e, 3, 0);
    se[Ln[i]] = l;
  }
  for (sr(Mr, se, 0, 19), u = 0; u < n + a; ) {
    var f = vr(e, Mr);
    switch (f) {
      case 16:
        var h = se[u - 1];
        for (o = ie(e, 2, 3); o; --o)
          se[u++] = h;
        break;
      case 17:
        for (o = ie(e, 3, 3); o; --o)
          se[u++] = 0;
        break;
      case 18:
        for (o = ie(e, 7, 11); o; --o)
          se[u++] = 0;
        break;
      default:
        se[u++] = f;
        break;
    }
  }
  sr(r, se, 0, n), sr(t, se, n, a);
}
function Gr(e, r, t) {
  for (; ; ) {
    var n = vr(e, r);
    if (n === 256)
      return kr;
    if (n < 256)
      e.dest[e.destLen++] = n;
    else {
      var a, s, i, u;
      for (n -= 257, a = ie(e, Fr[n], Ur[n]), s = vr(e, t), i = e.destLen - ie(e, Ct[s], Et[s]), u = i; u < i + a; ++u)
        e.dest[e.destLen++] = e.dest[u];
    }
  }
}
function In(e) {
  for (var r, t, n; e.bitcount > 8; )
    e.sourceIndex--, e.bitcount -= 8;
  if (r = e.source[e.sourceIndex + 1], r = 256 * r + e.source[e.sourceIndex], t = e.source[e.sourceIndex + 3], t = 256 * t + e.source[e.sourceIndex + 2], r !== (~t & 65535))
    return kt;
  for (e.sourceIndex += 4, n = r; n; --n)
    e.dest[e.destLen++] = e.source[e.sourceIndex++];
  return e.bitcount = 0, kr;
}
function Bn(e, r) {
  var t = new wn(e, r), n, a, s;
  do {
    switch (n = Dn(t), a = ie(t, 2, 0), a) {
      case 0:
        s = In(t);
        break;
      case 1:
        s = Gr(t, Ft, Ut);
        break;
      case 2:
        An(t, t.ltree, t.dtree), s = Gr(t, t.ltree, t.dtree);
        break;
      default:
        s = kt;
    }
    if (s !== kr)
      throw new Error("Data error");
  } while (!n);
  return t.destLen < t.dest.length ? typeof t.dest.slice == "function" ? t.dest.slice(0, t.destLen) : t.dest.subarray(0, t.destLen) : t.dest;
}
Rn(Ft, Ut);
Ot(Fr, Ur, 4, 3);
Ot(Ct, Et, 2, 1);
Fr[28] = 0;
Ur[28] = 258;
var Mn = Bn;
function ke(e, r, t, n, a) {
  return Math.pow(1 - a, 3) * e + 3 * Math.pow(1 - a, 2) * a * r + 3 * (1 - a) * Math.pow(a, 2) * t + Math.pow(a, 3) * n;
}
function pe() {
  this.x1 = Number.NaN, this.y1 = Number.NaN, this.x2 = Number.NaN, this.y2 = Number.NaN;
}
pe.prototype.isEmpty = function() {
  return isNaN(this.x1) || isNaN(this.y1) || isNaN(this.x2) || isNaN(this.y2);
};
pe.prototype.addPoint = function(e, r) {
  typeof e == "number" && ((isNaN(this.x1) || isNaN(this.x2)) && (this.x1 = e, this.x2 = e), e < this.x1 && (this.x1 = e), e > this.x2 && (this.x2 = e)), typeof r == "number" && ((isNaN(this.y1) || isNaN(this.y2)) && (this.y1 = r, this.y2 = r), r < this.y1 && (this.y1 = r), r > this.y2 && (this.y2 = r));
};
pe.prototype.addX = function(e) {
  this.addPoint(e, null);
};
pe.prototype.addY = function(e) {
  this.addPoint(null, e);
};
pe.prototype.addBezier = function(e, r, t, n, a, s, i, u) {
  var o = [e, r], l = [t, n], f = [a, s], h = [i, u];
  this.addPoint(e, r), this.addPoint(i, u);
  for (var p = 0; p <= 1; p++) {
    var c = 6 * o[p] - 12 * l[p] + 6 * f[p], d = -3 * o[p] + 9 * l[p] - 9 * f[p] + 3 * h[p], b = 3 * l[p] - 3 * o[p];
    if (d === 0) {
      if (c === 0)
        continue;
      var g = -b / c;
      0 < g && g < 1 && (p === 0 && this.addX(ke(o[p], l[p], f[p], h[p], g)), p === 1 && this.addY(ke(o[p], l[p], f[p], h[p], g)));
      continue;
    }
    var x = Math.pow(c, 2) - 4 * b * d;
    if (!(x < 0)) {
      var C = (-c + Math.sqrt(x)) / (2 * d);
      0 < C && C < 1 && (p === 0 && this.addX(ke(o[p], l[p], f[p], h[p], C)), p === 1 && this.addY(ke(o[p], l[p], f[p], h[p], C)));
      var S = (-c - Math.sqrt(x)) / (2 * d);
      0 < S && S < 1 && (p === 0 && this.addX(ke(o[p], l[p], f[p], h[p], S)), p === 1 && this.addY(ke(o[p], l[p], f[p], h[p], S)));
    }
  }
};
pe.prototype.addQuad = function(e, r, t, n, a, s) {
  var i = e + 0.6666666666666666 * (t - e), u = r + 2 / 3 * (n - r), o = i + 1 / 3 * (a - e), l = u + 1 / 3 * (s - r);
  this.addBezier(e, r, i, u, o, l, a, s);
};
function H() {
  this.commands = [], this.fill = "black", this.stroke = null, this.strokeWidth = 1;
}
H.prototype.moveTo = function(e, r) {
  this.commands.push({
    type: "M",
    x: e,
    y: r
  });
};
H.prototype.lineTo = function(e, r) {
  this.commands.push({
    type: "L",
    x: e,
    y: r
  });
};
H.prototype.curveTo = H.prototype.bezierCurveTo = function(e, r, t, n, a, s) {
  this.commands.push({
    type: "C",
    x1: e,
    y1: r,
    x2: t,
    y2: n,
    x: a,
    y: s
  });
};
H.prototype.quadTo = H.prototype.quadraticCurveTo = function(e, r, t, n) {
  this.commands.push({
    type: "Q",
    x1: e,
    y1: r,
    x: t,
    y: n
  });
};
H.prototype.close = H.prototype.closePath = function() {
  this.commands.push({
    type: "Z"
  });
};
H.prototype.extend = function(e) {
  if (e.commands)
    e = e.commands;
  else if (e instanceof pe) {
    var r = e;
    this.moveTo(r.x1, r.y1), this.lineTo(r.x2, r.y1), this.lineTo(r.x2, r.y2), this.lineTo(r.x1, r.y2), this.close();
    return;
  }
  Array.prototype.push.apply(this.commands, e);
};
H.prototype.getBoundingBox = function() {
  for (var e = new pe(), r = 0, t = 0, n = 0, a = 0, s = 0; s < this.commands.length; s++) {
    var i = this.commands[s];
    switch (i.type) {
      case "M":
        e.addPoint(i.x, i.y), r = n = i.x, t = a = i.y;
        break;
      case "L":
        e.addPoint(i.x, i.y), n = i.x, a = i.y;
        break;
      case "Q":
        e.addQuad(n, a, i.x1, i.y1, i.x, i.y), n = i.x, a = i.y;
        break;
      case "C":
        e.addBezier(n, a, i.x1, i.y1, i.x2, i.y2, i.x, i.y), n = i.x, a = i.y;
        break;
      case "Z":
        n = r, a = t;
        break;
      default:
        throw new Error("Unexpected path command " + i.type);
    }
  }
  return e.isEmpty() && e.addPoint(0, 0), e;
};
H.prototype.draw = function(e) {
  e.beginPath();
  for (var r = 0; r < this.commands.length; r += 1) {
    var t = this.commands[r];
    t.type === "M" ? e.moveTo(t.x, t.y) : t.type === "L" ? e.lineTo(t.x, t.y) : t.type === "C" ? e.bezierCurveTo(t.x1, t.y1, t.x2, t.y2, t.x, t.y) : t.type === "Q" ? e.quadraticCurveTo(t.x1, t.y1, t.x, t.y) : t.type === "Z" && e.closePath();
  }
  this.fill && (e.fillStyle = this.fill, e.fill()), this.stroke && (e.strokeStyle = this.stroke, e.lineWidth = this.strokeWidth, e.stroke());
};
H.prototype.toPathData = function(e) {
  e = e !== void 0 ? e : 2;
  function r(i) {
    return Math.round(i) === i ? "" + Math.round(i) : i.toFixed(e);
  }
  function t() {
    for (var i = arguments, u = "", o = 0; o < arguments.length; o += 1) {
      var l = i[o];
      l >= 0 && o > 0 && (u += " "), u += r(l);
    }
    return u;
  }
  for (var n = "", a = 0; a < this.commands.length; a += 1) {
    var s = this.commands[a];
    s.type === "M" ? n += "M" + t(s.x, s.y) : s.type === "L" ? n += "L" + t(s.x, s.y) : s.type === "C" ? n += "C" + t(s.x1, s.y1, s.x2, s.y2, s.x, s.y) : s.type === "Q" ? n += "Q" + t(s.x1, s.y1, s.x, s.y) : s.type === "Z" && (n += "Z");
  }
  return n;
};
H.prototype.toSVG = function(e) {
  var r = '<path d="';
  return r += this.toPathData(e), r += '"', this.fill && this.fill !== "black" && (this.fill === null ? r += ' fill="none"' : r += ' fill="' + this.fill + '"'), this.stroke && (r += ' stroke="' + this.stroke + '" stroke-width="' + this.strokeWidth + '"'), r += "/>", r;
};
H.prototype.toDOMElement = function(e) {
  var r = this.toPathData(e), t = document.createElementNS("http://www.w3.org/2000/svg", "path");
  return t.setAttribute("d", r), t;
};
function wt(e) {
  throw new Error(e);
}
function Nr(e, r) {
  e || wt(r);
}
var E = { fail: wt, argument: Nr, assert: Nr }, Hr = 32768, zr = 2147483648, Ue = {}, y = {}, w = {};
function ne(e) {
  return function() {
    return e;
  };
}
y.BYTE = function(e) {
  return E.argument(e >= 0 && e <= 255, "Byte value should be between 0 and 255."), [e];
};
w.BYTE = ne(1);
y.CHAR = function(e) {
  return [e.charCodeAt(0)];
};
w.CHAR = ne(1);
y.CHARARRAY = function(e) {
  typeof e > "u" && (e = "", console.warn("Undefined CHARARRAY encountered and treated as an empty string. This is probably caused by a missing glyph name."));
  for (var r = [], t = 0; t < e.length; t += 1)
    r[t] = e.charCodeAt(t);
  return r;
};
w.CHARARRAY = function(e) {
  return typeof e > "u" ? 0 : e.length;
};
y.USHORT = function(e) {
  return [e >> 8 & 255, e & 255];
};
w.USHORT = ne(2);
y.SHORT = function(e) {
  return e >= Hr && (e = -(2 * Hr - e)), [e >> 8 & 255, e & 255];
};
w.SHORT = ne(2);
y.UINT24 = function(e) {
  return [e >> 16 & 255, e >> 8 & 255, e & 255];
};
w.UINT24 = ne(3);
y.ULONG = function(e) {
  return [e >> 24 & 255, e >> 16 & 255, e >> 8 & 255, e & 255];
};
w.ULONG = ne(4);
y.LONG = function(e) {
  return e >= zr && (e = -(2 * zr - e)), [e >> 24 & 255, e >> 16 & 255, e >> 8 & 255, e & 255];
};
w.LONG = ne(4);
y.FIXED = y.ULONG;
w.FIXED = w.ULONG;
y.FWORD = y.SHORT;
w.FWORD = w.SHORT;
y.UFWORD = y.USHORT;
w.UFWORD = w.USHORT;
y.LONGDATETIME = function(e) {
  return [0, 0, 0, 0, e >> 24 & 255, e >> 16 & 255, e >> 8 & 255, e & 255];
};
w.LONGDATETIME = ne(8);
y.TAG = function(e) {
  return E.argument(e.length === 4, "Tag should be exactly 4 ASCII characters."), [
    e.charCodeAt(0),
    e.charCodeAt(1),
    e.charCodeAt(2),
    e.charCodeAt(3)
  ];
};
w.TAG = ne(4);
y.Card8 = y.BYTE;
w.Card8 = w.BYTE;
y.Card16 = y.USHORT;
w.Card16 = w.USHORT;
y.OffSize = y.BYTE;
w.OffSize = w.BYTE;
y.SID = y.USHORT;
w.SID = w.USHORT;
y.NUMBER = function(e) {
  return e >= -107 && e <= 107 ? [e + 139] : e >= 108 && e <= 1131 ? (e = e - 108, [(e >> 8) + 247, e & 255]) : e >= -1131 && e <= -108 ? (e = -e - 108, [(e >> 8) + 251, e & 255]) : e >= -32768 && e <= 32767 ? y.NUMBER16(e) : y.NUMBER32(e);
};
w.NUMBER = function(e) {
  return y.NUMBER(e).length;
};
y.NUMBER16 = function(e) {
  return [28, e >> 8 & 255, e & 255];
};
w.NUMBER16 = ne(3);
y.NUMBER32 = function(e) {
  return [29, e >> 24 & 255, e >> 16 & 255, e >> 8 & 255, e & 255];
};
w.NUMBER32 = ne(5);
y.REAL = function(e) {
  var r = e.toString(), t = /\.(\d*?)(?:9{5,20}|0{5,20})\d{0,2}(?:e(.+)|$)/.exec(r);
  if (t) {
    var n = parseFloat("1e" + ((t[2] ? +t[2] : 0) + t[1].length));
    r = (Math.round(e * n) / n).toString();
  }
  for (var a = "", s = 0, i = r.length; s < i; s += 1) {
    var u = r[s];
    u === "e" ? a += r[++s] === "-" ? "c" : "b" : u === "." ? a += "a" : u === "-" ? a += "e" : a += u;
  }
  a += a.length & 1 ? "f" : "ff";
  for (var o = [30], l = 0, f = a.length; l < f; l += 2)
    o.push(parseInt(a.substr(l, 2), 16));
  return o;
};
w.REAL = function(e) {
  return y.REAL(e).length;
};
y.NAME = y.CHARARRAY;
w.NAME = w.CHARARRAY;
y.STRING = y.CHARARRAY;
w.STRING = w.CHARARRAY;
Ue.UTF8 = function(e, r, t) {
  for (var n = [], a = t, s = 0; s < a; s++, r += 1)
    n[s] = e.getUint8(r);
  return String.fromCharCode.apply(null, n);
};
Ue.UTF16 = function(e, r, t) {
  for (var n = [], a = t / 2, s = 0; s < a; s++, r += 2)
    n[s] = e.getUint16(r);
  return String.fromCharCode.apply(null, n);
};
y.UTF16 = function(e) {
  for (var r = [], t = 0; t < e.length; t += 1) {
    var n = e.charCodeAt(t);
    r[r.length] = n >> 8 & 255, r[r.length] = n & 255;
  }
  return r;
};
w.UTF16 = function(e) {
  return e.length * 2;
};
var dr = {
  "x-mac-croatian": (
    // Python: 'mac_croatian'
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®Š™´¨≠ŽØ∞±≤≥∆µ∂∑∏š∫ªºΩžø¿¡¬√ƒ≈Ć«Č… ÀÃÕŒœĐ—“”‘’÷◊©⁄€‹›Æ»–·‚„‰ÂćÁčÈÍÎÏÌÓÔđÒÚÛÙıˆ˜¯πË˚¸Êæˇ"
  ),
  "x-mac-cyrillic": (
    // Python: 'mac_cyrillic'
    "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ†°Ґ£§•¶І®©™Ђђ≠Ѓѓ∞±≤≥іµґЈЄєЇїЉљЊњјЅ¬√ƒ≈∆«»… ЋћЌќѕ–—“”‘’÷„ЎўЏџ№Ёёяабвгдежзийклмнопрстуфхцчшщъыьэю"
  ),
  "x-mac-gaelic": (
    // http://unicode.org/Public/MAPPINGS/VENDORS/APPLE/GAELIC.TXT
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØḂ±≤≥ḃĊċḊḋḞḟĠġṀæøṁṖṗɼƒſṠ«»… ÀÃÕŒœ–—“”‘’ṡẛÿŸṪ€‹›Ŷŷṫ·Ỳỳ⁊ÂÊÁËÈÍÎÏÌÓÔ♣ÒÚÛÙıÝýŴŵẄẅẀẁẂẃ"
  ),
  "x-mac-greek": (
    // Python: 'mac_greek'
    "Ä¹²É³ÖÜ΅àâä΄¨çéèêë£™îï•½‰ôö¦€ùûü†ΓΔΘΛΞΠß®©ΣΪ§≠°·Α±≤≥¥ΒΕΖΗΙΚΜΦΫΨΩάΝ¬ΟΡ≈Τ«»… ΥΧΆΈœ–―“”‘’÷ΉΊΌΎέήίόΏύαβψδεφγηιξκλμνοπώρστθωςχυζϊϋΐΰ­"
  ),
  "x-mac-icelandic": (
    // Python: 'mac_iceland'
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûüÝ°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€ÐðÞþý·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ"
  ),
  "x-mac-inuit": (
    // http://unicode.org/Public/MAPPINGS/VENDORS/APPLE/INUIT.TXT
    "ᐃᐄᐅᐆᐊᐋᐱᐲᐳᐴᐸᐹᑉᑎᑏᑐᑑᑕᑖᑦᑭᑮᑯᑰᑲᑳᒃᒋᒌᒍᒎᒐᒑ°ᒡᒥᒦ•¶ᒧ®©™ᒨᒪᒫᒻᓂᓃᓄᓅᓇᓈᓐᓯᓰᓱᓲᓴᓵᔅᓕᓖᓗᓘᓚᓛᓪᔨᔩᔪᔫᔭ… ᔮᔾᕕᕖᕗ–—“”‘’ᕘᕙᕚᕝᕆᕇᕈᕉᕋᕌᕐᕿᖀᖁᖂᖃᖄᖅᖏᖐᖑᖒᖓᖔᖕᙱᙲᙳᙴᙵᙶᖖᖠᖡᖢᖣᖤᖥᖦᕼŁł"
  ),
  "x-mac-ce": (
    // Python: 'mac_latin2'
    "ÄĀāÉĄÖÜáąČäčĆćéŹźĎíďĒēĖóėôöõúĚěü†°Ę£§•¶ß®©™ę¨≠ģĮįĪ≤≥īĶ∂∑łĻļĽľĹĺŅņŃ¬√ńŇ∆«»… ňŐÕőŌ–—“”‘’÷◊ōŔŕŘ‹›řŖŗŠ‚„šŚśÁŤťÍŽžŪÓÔūŮÚůŰűŲųÝýķŻŁżĢˇ"
  ),
  macintosh: (
    // Python: 'mac_roman'
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ"
  ),
  "x-mac-romanian": (
    // Python: 'mac_romanian'
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ĂȘ∞±≤≥¥µ∂∑∏π∫ªºΩăș¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›Țț‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ"
  ),
  "x-mac-turkish": (
    // Python: 'mac_turkish'
    "ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸĞğİıŞş‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙˆ˜¯˘˙˚¸˝˛ˇ"
  )
};
Ue.MACSTRING = function(e, r, t, n) {
  var a = dr[n];
  if (a !== void 0) {
    for (var s = "", i = 0; i < t; i++) {
      var u = e.getUint8(r + i);
      u <= 127 ? s += String.fromCharCode(u) : s += a[u & 127];
    }
    return s;
  }
};
var He = typeof WeakMap == "function" && /* @__PURE__ */ new WeakMap(), ze, Pn = function(e) {
  if (!ze) {
    ze = {};
    for (var r in dr)
      ze[r] = new String(r);
  }
  var t = ze[e];
  if (t !== void 0) {
    if (He) {
      var n = He.get(t);
      if (n !== void 0)
        return n;
    }
    var a = dr[e];
    if (a !== void 0) {
      for (var s = {}, i = 0; i < a.length; i++)
        s[a.charCodeAt(i)] = i + 128;
      return He && He.set(t, s), s;
    }
  }
};
y.MACSTRING = function(e, r) {
  var t = Pn(r);
  if (t !== void 0) {
    for (var n = [], a = 0; a < e.length; a++) {
      var s = e.charCodeAt(a);
      if (s >= 128 && (s = t[s], s === void 0))
        return;
      n[a] = s;
    }
    return n;
  }
};
w.MACSTRING = function(e, r) {
  var t = y.MACSTRING(e, r);
  return t !== void 0 ? t.length : 0;
};
function gr(e) {
  return e >= -128 && e <= 127;
}
function Gn(e, r, t) {
  for (var n = 0, a = e.length; r < a && n < 64 && e[r] === 0; )
    ++r, ++n;
  return t.push(128 | n - 1), r;
}
function Nn(e, r, t) {
  for (var n = 0, a = e.length, s = r; s < a && n < 64; ) {
    var i = e[s];
    if (!gr(i) || i === 0 && s + 1 < a && e[s + 1] === 0)
      break;
    ++s, ++n;
  }
  t.push(n - 1);
  for (var u = r; u < s; ++u)
    t.push(e[u] + 256 & 255);
  return s;
}
function Hn(e, r, t) {
  for (var n = 0, a = e.length, s = r; s < a && n < 64; ) {
    var i = e[s];
    if (i === 0 || gr(i) && s + 1 < a && gr(e[s + 1]))
      break;
    ++s, ++n;
  }
  t.push(64 | n - 1);
  for (var u = r; u < s; ++u) {
    var o = e[u];
    t.push(o + 65536 >> 8 & 255, o + 256 & 255);
  }
  return s;
}
y.VARDELTAS = function(e) {
  for (var r = 0, t = []; r < e.length; ) {
    var n = e[r];
    n === 0 ? r = Gn(e, r, t) : n >= -128 && n <= 127 ? r = Nn(e, r, t) : r = Hn(e, r, t);
  }
  return t;
};
y.INDEX = function(e) {
  for (var r = 1, t = [r], n = [], a = 0; a < e.length; a += 1) {
    var s = y.OBJECT(e[a]);
    Array.prototype.push.apply(n, s), r += s.length, t.push(r);
  }
  if (n.length === 0)
    return [0, 0];
  for (var i = [], u = 1 + Math.floor(Math.log(r) / Math.log(2)) / 8 | 0, o = [void 0, y.BYTE, y.USHORT, y.UINT24, y.ULONG][u], l = 0; l < t.length; l += 1) {
    var f = o(t[l]);
    Array.prototype.push.apply(i, f);
  }
  return Array.prototype.concat(
    y.Card16(e.length),
    y.OffSize(u),
    i,
    n
  );
};
w.INDEX = function(e) {
  return y.INDEX(e).length;
};
y.DICT = function(e) {
  for (var r = [], t = Object.keys(e), n = t.length, a = 0; a < n; a += 1) {
    var s = parseInt(t[a], 0), i = e[s];
    r = r.concat(y.OPERAND(i.value, i.type)), r = r.concat(y.OPERATOR(s));
  }
  return r;
};
w.DICT = function(e) {
  return y.DICT(e).length;
};
y.OPERATOR = function(e) {
  return e < 1200 ? [e] : [12, e - 1200];
};
y.OPERAND = function(e, r) {
  var t = [];
  if (Array.isArray(r))
    for (var n = 0; n < r.length; n += 1)
      E.argument(e.length === r.length, "Not enough arguments given for type" + r), t = t.concat(y.OPERAND(e[n], r[n]));
  else if (r === "SID")
    t = t.concat(y.NUMBER(e));
  else if (r === "offset")
    t = t.concat(y.NUMBER32(e));
  else if (r === "number")
    t = t.concat(y.NUMBER(e));
  else if (r === "real")
    t = t.concat(y.REAL(e));
  else
    throw new Error("Unknown operand type " + r);
  return t;
};
y.OP = y.BYTE;
w.OP = w.BYTE;
var We = typeof WeakMap == "function" && /* @__PURE__ */ new WeakMap();
y.CHARSTRING = function(e) {
  if (We) {
    var r = We.get(e);
    if (r !== void 0)
      return r;
  }
  for (var t = [], n = e.length, a = 0; a < n; a += 1) {
    var s = e[a];
    t = t.concat(y[s.type](s.value));
  }
  return We && We.set(e, t), t;
};
w.CHARSTRING = function(e) {
  return y.CHARSTRING(e).length;
};
y.OBJECT = function(e) {
  var r = y[e.type];
  return E.argument(r !== void 0, "No encoding function for type " + e.type), r(e.value);
};
w.OBJECT = function(e) {
  var r = w[e.type];
  return E.argument(r !== void 0, "No sizeOf function for type " + e.type), r(e.value);
};
y.TABLE = function(e) {
  for (var r = [], t = e.fields.length, n = [], a = [], s = 0; s < t; s += 1) {
    var i = e.fields[s], u = y[i.type];
    E.argument(u !== void 0, "No encoding function for field type " + i.type + " (" + i.name + ")");
    var o = e[i.name];
    o === void 0 && (o = i.value);
    var l = u(o);
    i.type === "TABLE" ? (a.push(r.length), r = r.concat([0, 0]), n.push(l)) : r = r.concat(l);
  }
  for (var f = 0; f < n.length; f += 1) {
    var h = a[f], p = r.length;
    E.argument(p < 65536, "Table " + e.tableName + " too big."), r[h] = p >> 8, r[h + 1] = p & 255, r = r.concat(n[f]);
  }
  return r;
};
w.TABLE = function(e) {
  for (var r = 0, t = e.fields.length, n = 0; n < t; n += 1) {
    var a = e.fields[n], s = w[a.type];
    E.argument(s !== void 0, "No sizeOf function for field type " + a.type + " (" + a.name + ")");
    var i = e[a.name];
    i === void 0 && (i = a.value), r += s(i), a.type === "TABLE" && (r += 2);
  }
  return r;
};
y.RECORD = y.TABLE;
w.RECORD = w.TABLE;
y.LITERAL = function(e) {
  return e;
};
w.LITERAL = function(e) {
  return e.length;
};
function V(e, r, t) {
  if (r.length && (r[0].name !== "coverageFormat" || r[0].value === 1))
    for (var n = 0; n < r.length; n += 1) {
      var a = r[n];
      this[a.name] = a.value;
    }
  if (this.tableName = e, this.fields = r, t)
    for (var s = Object.keys(t), i = 0; i < s.length; i += 1) {
      var u = s[i], o = t[u];
      this[u] !== void 0 && (this[u] = o);
    }
}
V.prototype.encode = function() {
  return y.TABLE(this);
};
V.prototype.sizeOf = function() {
  return w.TABLE(this);
};
function Re(e, r, t) {
  t === void 0 && (t = r.length);
  var n = new Array(r.length + 1);
  n[0] = { name: e + "Count", type: "USHORT", value: t };
  for (var a = 0; a < r.length; a++)
    n[a + 1] = { name: e + a, type: "USHORT", value: r[a] };
  return n;
}
function mr(e, r, t) {
  var n = r.length, a = new Array(n + 1);
  a[0] = { name: e + "Count", type: "USHORT", value: n };
  for (var s = 0; s < n; s++)
    a[s + 1] = { name: e + s, type: "TABLE", value: t(r[s], s) };
  return a;
}
function De(e, r, t) {
  var n = r.length, a = [];
  a[0] = { name: e + "Count", type: "USHORT", value: n };
  for (var s = 0; s < n; s++)
    a = a.concat(t(r[s], s));
  return a;
}
function Ze(e) {
  e.format === 1 ? V.call(
    this,
    "coverageTable",
    [{ name: "coverageFormat", type: "USHORT", value: 1 }].concat(Re("glyph", e.glyphs))
  ) : e.format === 2 ? V.call(
    this,
    "coverageTable",
    [{ name: "coverageFormat", type: "USHORT", value: 2 }].concat(De("rangeRecord", e.ranges, function(r) {
      return [
        { name: "startGlyphID", type: "USHORT", value: r.start },
        { name: "endGlyphID", type: "USHORT", value: r.end },
        { name: "startCoverageIndex", type: "USHORT", value: r.index }
      ];
    }))
  ) : E.assert(!1, "Coverage format must be 1 or 2.");
}
Ze.prototype = Object.create(V.prototype);
Ze.prototype.constructor = Ze;
function Qe(e) {
  V.call(
    this,
    "scriptListTable",
    De("scriptRecord", e, function(r, t) {
      var n = r.script, a = n.defaultLangSys;
      return E.assert(!!a, "Unable to write GSUB: script " + r.tag + " has no default language system."), [
        { name: "scriptTag" + t, type: "TAG", value: r.tag },
        { name: "script" + t, type: "TABLE", value: new V("scriptTable", [
          { name: "defaultLangSys", type: "TABLE", value: new V("defaultLangSys", [
            { name: "lookupOrder", type: "USHORT", value: 0 },
            { name: "reqFeatureIndex", type: "USHORT", value: a.reqFeatureIndex }
          ].concat(Re("featureIndex", a.featureIndexes))) }
        ].concat(De("langSys", n.langSysRecords, function(s, i) {
          var u = s.langSys;
          return [
            { name: "langSysTag" + i, type: "TAG", value: s.tag },
            { name: "langSys" + i, type: "TABLE", value: new V("langSys", [
              { name: "lookupOrder", type: "USHORT", value: 0 },
              { name: "reqFeatureIndex", type: "USHORT", value: u.reqFeatureIndex }
            ].concat(Re("featureIndex", u.featureIndexes))) }
          ];
        }))) }
      ];
    })
  );
}
Qe.prototype = Object.create(V.prototype);
Qe.prototype.constructor = Qe;
function Ke(e) {
  V.call(
    this,
    "featureListTable",
    De("featureRecord", e, function(r, t) {
      var n = r.feature;
      return [
        { name: "featureTag" + t, type: "TAG", value: r.tag },
        { name: "feature" + t, type: "TABLE", value: new V("featureTable", [
          { name: "featureParams", type: "USHORT", value: n.featureParams }
        ].concat(Re("lookupListIndex", n.lookupListIndexes))) }
      ];
    })
  );
}
Ke.prototype = Object.create(V.prototype);
Ke.prototype.constructor = Ke;
function Je(e, r) {
  V.call(this, "lookupListTable", mr("lookup", e, function(t) {
    var n = r[t.lookupType];
    return E.assert(!!n, "Unable to write GSUB lookup type " + t.lookupType + " tables."), new V("lookupTable", [
      { name: "lookupType", type: "USHORT", value: t.lookupType },
      { name: "lookupFlag", type: "USHORT", value: t.lookupFlag }
    ].concat(mr("subtable", t.subtables, n)));
  }));
}
Je.prototype = Object.create(V.prototype);
Je.prototype.constructor = Je;
var T = {
  Table: V,
  Record: V,
  Coverage: Ze,
  ScriptList: Qe,
  FeatureList: Ke,
  LookupList: Je,
  ushortList: Re,
  tableList: mr,
  recordList: De
};
function Wr(e, r) {
  return e.getUint8(r);
}
function je(e, r) {
  return e.getUint16(r, !1);
}
function zn(e, r) {
  return e.getInt16(r, !1);
}
function Cr(e, r) {
  return e.getUint32(r, !1);
}
function Lt(e, r) {
  var t = e.getInt16(r, !1), n = e.getUint16(r + 2, !1);
  return t + n / 65535;
}
function Wn(e, r) {
  for (var t = "", n = r; n < r + 4; n += 1)
    t += String.fromCharCode(e.getInt8(n));
  return t;
}
function _n(e, r, t) {
  for (var n = 0, a = 0; a < t; a += 1)
    n <<= 8, n += e.getUint8(r + a);
  return n;
}
function Vn(e, r, t) {
  for (var n = [], a = r; a < t; a += 1)
    n.push(e.getUint8(a));
  return n;
}
function Xn(e) {
  for (var r = "", t = 0; t < e.length; t += 1)
    r += String.fromCharCode(e[t]);
  return r;
}
var qn = {
  byte: 1,
  uShort: 2,
  short: 2,
  uLong: 4,
  fixed: 4,
  longDateTime: 8,
  tag: 4
};
function v(e, r) {
  this.data = e, this.offset = r, this.relativeOffset = 0;
}
v.prototype.parseByte = function() {
  var e = this.data.getUint8(this.offset + this.relativeOffset);
  return this.relativeOffset += 1, e;
};
v.prototype.parseChar = function() {
  var e = this.data.getInt8(this.offset + this.relativeOffset);
  return this.relativeOffset += 1, e;
};
v.prototype.parseCard8 = v.prototype.parseByte;
v.prototype.parseUShort = function() {
  var e = this.data.getUint16(this.offset + this.relativeOffset);
  return this.relativeOffset += 2, e;
};
v.prototype.parseCard16 = v.prototype.parseUShort;
v.prototype.parseSID = v.prototype.parseUShort;
v.prototype.parseOffset16 = v.prototype.parseUShort;
v.prototype.parseShort = function() {
  var e = this.data.getInt16(this.offset + this.relativeOffset);
  return this.relativeOffset += 2, e;
};
v.prototype.parseF2Dot14 = function() {
  var e = this.data.getInt16(this.offset + this.relativeOffset) / 16384;
  return this.relativeOffset += 2, e;
};
v.prototype.parseULong = function() {
  var e = Cr(this.data, this.offset + this.relativeOffset);
  return this.relativeOffset += 4, e;
};
v.prototype.parseOffset32 = v.prototype.parseULong;
v.prototype.parseFixed = function() {
  var e = Lt(this.data, this.offset + this.relativeOffset);
  return this.relativeOffset += 4, e;
};
v.prototype.parseString = function(e) {
  var r = this.data, t = this.offset + this.relativeOffset, n = "";
  this.relativeOffset += e;
  for (var a = 0; a < e; a++)
    n += String.fromCharCode(r.getUint8(t + a));
  return n;
};
v.prototype.parseTag = function() {
  return this.parseString(4);
};
v.prototype.parseLongDateTime = function() {
  var e = Cr(this.data, this.offset + this.relativeOffset + 4);
  return e -= 2082844800, this.relativeOffset += 8, e;
};
v.prototype.parseVersion = function(e) {
  var r = je(this.data, this.offset + this.relativeOffset), t = je(this.data, this.offset + this.relativeOffset + 2);
  return this.relativeOffset += 4, e === void 0 && (e = 4096), r + t / e / 10;
};
v.prototype.skip = function(e, r) {
  r === void 0 && (r = 1), this.relativeOffset += qn[e] * r;
};
v.prototype.parseULongList = function(e) {
  e === void 0 && (e = this.parseULong());
  for (var r = new Array(e), t = this.data, n = this.offset + this.relativeOffset, a = 0; a < e; a++)
    r[a] = t.getUint32(n), n += 4;
  return this.relativeOffset += e * 4, r;
};
v.prototype.parseOffset16List = v.prototype.parseUShortList = function(e) {
  e === void 0 && (e = this.parseUShort());
  for (var r = new Array(e), t = this.data, n = this.offset + this.relativeOffset, a = 0; a < e; a++)
    r[a] = t.getUint16(n), n += 2;
  return this.relativeOffset += e * 2, r;
};
v.prototype.parseShortList = function(e) {
  for (var r = new Array(e), t = this.data, n = this.offset + this.relativeOffset, a = 0; a < e; a++)
    r[a] = t.getInt16(n), n += 2;
  return this.relativeOffset += e * 2, r;
};
v.prototype.parseByteList = function(e) {
  for (var r = new Array(e), t = this.data, n = this.offset + this.relativeOffset, a = 0; a < e; a++)
    r[a] = t.getUint8(n++);
  return this.relativeOffset += e, r;
};
v.prototype.parseList = function(e, r) {
  r || (r = e, e = this.parseUShort());
  for (var t = new Array(e), n = 0; n < e; n++)
    t[n] = r.call(this);
  return t;
};
v.prototype.parseList32 = function(e, r) {
  r || (r = e, e = this.parseULong());
  for (var t = new Array(e), n = 0; n < e; n++)
    t[n] = r.call(this);
  return t;
};
v.prototype.parseRecordList = function(e, r) {
  r || (r = e, e = this.parseUShort());
  for (var t = new Array(e), n = Object.keys(r), a = 0; a < e; a++) {
    for (var s = {}, i = 0; i < n.length; i++) {
      var u = n[i], o = r[u];
      s[u] = o.call(this);
    }
    t[a] = s;
  }
  return t;
};
v.prototype.parseRecordList32 = function(e, r) {
  r || (r = e, e = this.parseULong());
  for (var t = new Array(e), n = Object.keys(r), a = 0; a < e; a++) {
    for (var s = {}, i = 0; i < n.length; i++) {
      var u = n[i], o = r[u];
      s[u] = o.call(this);
    }
    t[a] = s;
  }
  return t;
};
v.prototype.parseStruct = function(e) {
  if (typeof e == "function")
    return e.call(this);
  for (var r = Object.keys(e), t = {}, n = 0; n < r.length; n++) {
    var a = r[n], s = e[a];
    t[a] = s.call(this);
  }
  return t;
};
v.prototype.parseValueRecord = function(e) {
  if (e === void 0 && (e = this.parseUShort()), e !== 0) {
    var r = {};
    return e & 1 && (r.xPlacement = this.parseShort()), e & 2 && (r.yPlacement = this.parseShort()), e & 4 && (r.xAdvance = this.parseShort()), e & 8 && (r.yAdvance = this.parseShort()), e & 16 && (r.xPlaDevice = void 0, this.parseShort()), e & 32 && (r.yPlaDevice = void 0, this.parseShort()), e & 64 && (r.xAdvDevice = void 0, this.parseShort()), e & 128 && (r.yAdvDevice = void 0, this.parseShort()), r;
  }
};
v.prototype.parseValueRecordList = function() {
  for (var e = this.parseUShort(), r = this.parseUShort(), t = new Array(r), n = 0; n < r; n++)
    t[n] = this.parseValueRecord(e);
  return t;
};
v.prototype.parsePointer = function(e) {
  var r = this.parseOffset16();
  if (r > 0)
    return new v(this.data, this.offset + r).parseStruct(e);
};
v.prototype.parsePointer32 = function(e) {
  var r = this.parseOffset32();
  if (r > 0)
    return new v(this.data, this.offset + r).parseStruct(e);
};
v.prototype.parseListOfLists = function(e) {
  for (var r = this.parseOffset16List(), t = r.length, n = this.relativeOffset, a = new Array(t), s = 0; s < t; s++) {
    var i = r[s];
    if (i === 0) {
      a[s] = void 0;
      continue;
    }
    if (this.relativeOffset = i, e) {
      for (var u = this.parseOffset16List(), o = new Array(u.length), l = 0; l < u.length; l++)
        this.relativeOffset = i + u[l], o[l] = e.call(this);
      a[s] = o;
    } else
      a[s] = this.parseUShortList();
  }
  return this.relativeOffset = n, a;
};
v.prototype.parseCoverage = function() {
  var e = this.offset + this.relativeOffset, r = this.parseUShort(), t = this.parseUShort();
  if (r === 1)
    return {
      format: 1,
      glyphs: this.parseUShortList(t)
    };
  if (r === 2) {
    for (var n = new Array(t), a = 0; a < t; a++)
      n[a] = {
        start: this.parseUShort(),
        end: this.parseUShort(),
        index: this.parseUShort()
      };
    return {
      format: 2,
      ranges: n
    };
  }
  throw new Error("0x" + e.toString(16) + ": Coverage format must be 1 or 2.");
};
v.prototype.parseClassDef = function() {
  var e = this.offset + this.relativeOffset, r = this.parseUShort();
  if (r === 1)
    return {
      format: 1,
      startGlyph: this.parseUShort(),
      classes: this.parseUShortList()
    };
  if (r === 2)
    return {
      format: 2,
      ranges: this.parseRecordList({
        start: v.uShort,
        end: v.uShort,
        classId: v.uShort
      })
    };
  throw new Error("0x" + e.toString(16) + ": ClassDef format must be 1 or 2.");
};
v.list = function(e, r) {
  return function() {
    return this.parseList(e, r);
  };
};
v.list32 = function(e, r) {
  return function() {
    return this.parseList32(e, r);
  };
};
v.recordList = function(e, r) {
  return function() {
    return this.parseRecordList(e, r);
  };
};
v.recordList32 = function(e, r) {
  return function() {
    return this.parseRecordList32(e, r);
  };
};
v.pointer = function(e) {
  return function() {
    return this.parsePointer(e);
  };
};
v.pointer32 = function(e) {
  return function() {
    return this.parsePointer32(e);
  };
};
v.tag = v.prototype.parseTag;
v.byte = v.prototype.parseByte;
v.uShort = v.offset16 = v.prototype.parseUShort;
v.uShortList = v.prototype.parseUShortList;
v.uLong = v.offset32 = v.prototype.parseULong;
v.uLongList = v.prototype.parseULongList;
v.struct = v.prototype.parseStruct;
v.coverage = v.prototype.parseCoverage;
v.classDef = v.prototype.parseClassDef;
var _r = {
  reserved: v.uShort,
  reqFeatureIndex: v.uShort,
  featureIndexes: v.uShortList
};
v.prototype.parseScriptList = function() {
  return this.parsePointer(v.recordList({
    tag: v.tag,
    script: v.pointer({
      defaultLangSys: v.pointer(_r),
      langSysRecords: v.recordList({
        tag: v.tag,
        langSys: v.pointer(_r)
      })
    })
  })) || [];
};
v.prototype.parseFeatureList = function() {
  return this.parsePointer(v.recordList({
    tag: v.tag,
    feature: v.pointer({
      featureParams: v.offset16,
      lookupListIndexes: v.uShortList
    })
  })) || [];
};
v.prototype.parseLookupList = function(e) {
  return this.parsePointer(v.list(v.pointer(function() {
    var r = this.parseUShort();
    E.argument(1 <= r && r <= 9, "GPOS/GSUB lookup type " + r + " unknown.");
    var t = this.parseUShort(), n = t & 16;
    return {
      lookupType: r,
      lookupFlag: t,
      subtables: this.parseList(v.pointer(e[r])),
      markFilteringSet: n ? this.parseUShort() : void 0
    };
  }))) || [];
};
v.prototype.parseFeatureVariationsList = function() {
  return this.parsePointer32(function() {
    var e = this.parseUShort(), r = this.parseUShort();
    E.argument(e === 1 && r < 1, "GPOS/GSUB feature variations table unknown.");
    var t = this.parseRecordList32({
      conditionSetOffset: v.offset32,
      featureTableSubstitutionOffset: v.offset32
    });
    return t;
  }) || [];
};
var U = {
  getByte: Wr,
  getCard8: Wr,
  getUShort: je,
  getCard16: je,
  getShort: zn,
  getULong: Cr,
  getFixed: Lt,
  getTag: Wn,
  getOffset: _n,
  getBytes: Vn,
  bytesToString: Xn,
  Parser: v
};
function Yn(e, r) {
  r.parseUShort(), e.length = r.parseULong(), e.language = r.parseULong();
  var t;
  e.groupCount = t = r.parseULong(), e.glyphIndexMap = {};
  for (var n = 0; n < t; n += 1)
    for (var a = r.parseULong(), s = r.parseULong(), i = r.parseULong(), u = a; u <= s; u += 1)
      e.glyphIndexMap[u] = i, i++;
}
function Zn(e, r, t, n, a) {
  e.length = r.parseUShort(), e.language = r.parseUShort();
  var s;
  e.segCount = s = r.parseUShort() >> 1, r.skip("uShort", 3), e.glyphIndexMap = {};
  for (var i = new U.Parser(t, n + a + 14), u = new U.Parser(t, n + a + 16 + s * 2), o = new U.Parser(t, n + a + 16 + s * 4), l = new U.Parser(t, n + a + 16 + s * 6), f = n + a + 16 + s * 8, h = 0; h < s - 1; h += 1)
    for (var p = void 0, c = i.parseUShort(), d = u.parseUShort(), b = o.parseShort(), g = l.parseUShort(), x = d; x <= c; x += 1)
      g !== 0 ? (f = l.offset + l.relativeOffset - 2, f += g, f += (x - d) * 2, p = U.getUShort(t, f), p !== 0 && (p = p + b & 65535)) : p = x + b & 65535, e.glyphIndexMap[x] = p;
}
function Qn(e, r) {
  var t = {};
  t.version = U.getUShort(e, r), E.argument(t.version === 0, "cmap table version should be 0."), t.numTables = U.getUShort(e, r + 2);
  for (var n = -1, a = t.numTables - 1; a >= 0; a -= 1) {
    var s = U.getUShort(e, r + 4 + a * 8), i = U.getUShort(e, r + 4 + a * 8 + 2);
    if (s === 3 && (i === 0 || i === 1 || i === 10) || s === 0 && (i === 0 || i === 1 || i === 2 || i === 3 || i === 4)) {
      n = U.getULong(e, r + 4 + a * 8 + 4);
      break;
    }
  }
  if (n === -1)
    throw new Error("No valid cmap sub-tables found.");
  var u = new U.Parser(e, r + n);
  if (t.format = u.parseUShort(), t.format === 12)
    Yn(t, u);
  else if (t.format === 4)
    Zn(t, u, e, r, n);
  else
    throw new Error("Only format 4 and 12 cmap tables are supported (found format " + t.format + ").");
  return t;
}
function Kn(e, r, t) {
  e.segments.push({
    end: r,
    start: r,
    delta: -(r - t),
    offset: 0,
    glyphIndex: t
  });
}
function Jn(e) {
  e.segments.push({
    end: 65535,
    start: 65535,
    delta: 1,
    offset: 0
  });
}
function jn(e) {
  var r = !0, t;
  for (t = e.length - 1; t > 0; t -= 1) {
    var n = e.get(t);
    if (n.unicode > 65535) {
      console.log("Adding CMAP format 12 (needed!)"), r = !1;
      break;
    }
  }
  var a = [
    { name: "version", type: "USHORT", value: 0 },
    { name: "numTables", type: "USHORT", value: r ? 1 : 2 },
    // CMAP 4 header
    { name: "platformID", type: "USHORT", value: 3 },
    { name: "encodingID", type: "USHORT", value: 1 },
    { name: "offset", type: "ULONG", value: r ? 12 : 20 }
  ];
  r || (a = a.concat([
    // CMAP 12 header
    { name: "cmap12PlatformID", type: "USHORT", value: 3 },
    // We encode only for PlatformID = 3 (Windows) because it is supported everywhere
    { name: "cmap12EncodingID", type: "USHORT", value: 10 },
    { name: "cmap12Offset", type: "ULONG", value: 0 }
  ])), a = a.concat([
    // CMAP 4 Subtable
    { name: "format", type: "USHORT", value: 4 },
    { name: "cmap4Length", type: "USHORT", value: 0 },
    { name: "language", type: "USHORT", value: 0 },
    { name: "segCountX2", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 }
  ]);
  var s = new T.Table("cmap", a);
  for (s.segments = [], t = 0; t < e.length; t += 1) {
    for (var i = e.get(t), u = 0; u < i.unicodes.length; u += 1)
      Kn(s, i.unicodes[u], t);
    s.segments = s.segments.sort(function(C, S) {
      return C.start - S.start;
    });
  }
  Jn(s);
  var o = s.segments.length, l = 0, f = [], h = [], p = [], c = [], d = [], b = [];
  for (t = 0; t < o; t += 1) {
    var g = s.segments[t];
    g.end <= 65535 && g.start <= 65535 ? (f = f.concat({ name: "end_" + t, type: "USHORT", value: g.end }), h = h.concat({ name: "start_" + t, type: "USHORT", value: g.start }), p = p.concat({ name: "idDelta_" + t, type: "SHORT", value: g.delta }), c = c.concat({ name: "idRangeOffset_" + t, type: "USHORT", value: g.offset }), g.glyphId !== void 0 && (d = d.concat({ name: "glyph_" + t, type: "USHORT", value: g.glyphId }))) : l += 1, !r && g.glyphIndex !== void 0 && (b = b.concat({ name: "cmap12Start_" + t, type: "ULONG", value: g.start }), b = b.concat({ name: "cmap12End_" + t, type: "ULONG", value: g.end }), b = b.concat({ name: "cmap12Glyph_" + t, type: "ULONG", value: g.glyphIndex }));
  }
  if (s.segCountX2 = (o - l) * 2, s.searchRange = Math.pow(2, Math.floor(Math.log(o - l) / Math.log(2))) * 2, s.entrySelector = Math.log(s.searchRange / 2) / Math.log(2), s.rangeShift = s.segCountX2 - s.searchRange, s.fields = s.fields.concat(f), s.fields.push({ name: "reservedPad", type: "USHORT", value: 0 }), s.fields = s.fields.concat(h), s.fields = s.fields.concat(p), s.fields = s.fields.concat(c), s.fields = s.fields.concat(d), s.cmap4Length = 14 + // Subtable header
  f.length * 2 + 2 + // reservedPad
  h.length * 2 + p.length * 2 + c.length * 2 + d.length * 2, !r) {
    var x = 16 + // Subtable header
    b.length * 4;
    s.cmap12Offset = 20 + s.cmap4Length, s.fields = s.fields.concat([
      { name: "cmap12Format", type: "USHORT", value: 12 },
      { name: "cmap12Reserved", type: "USHORT", value: 0 },
      { name: "cmap12Length", type: "ULONG", value: x },
      { name: "cmap12Language", type: "ULONG", value: 0 },
      { name: "cmap12nGroups", type: "ULONG", value: b.length / 3 }
    ]), s.fields = s.fields.concat(b);
  }
  return s;
}
var Rt = { parse: Qn, make: jn }, qe = [
  ".notdef",
  "space",
  "exclam",
  "quotedbl",
  "numbersign",
  "dollar",
  "percent",
  "ampersand",
  "quoteright",
  "parenleft",
  "parenright",
  "asterisk",
  "plus",
  "comma",
  "hyphen",
  "period",
  "slash",
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "colon",
  "semicolon",
  "less",
  "equal",
  "greater",
  "question",
  "at",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  "bracketleft",
  "backslash",
  "bracketright",
  "asciicircum",
  "underscore",
  "quoteleft",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
  "braceleft",
  "bar",
  "braceright",
  "asciitilde",
  "exclamdown",
  "cent",
  "sterling",
  "fraction",
  "yen",
  "florin",
  "section",
  "currency",
  "quotesingle",
  "quotedblleft",
  "guillemotleft",
  "guilsinglleft",
  "guilsinglright",
  "fi",
  "fl",
  "endash",
  "dagger",
  "daggerdbl",
  "periodcentered",
  "paragraph",
  "bullet",
  "quotesinglbase",
  "quotedblbase",
  "quotedblright",
  "guillemotright",
  "ellipsis",
  "perthousand",
  "questiondown",
  "grave",
  "acute",
  "circumflex",
  "tilde",
  "macron",
  "breve",
  "dotaccent",
  "dieresis",
  "ring",
  "cedilla",
  "hungarumlaut",
  "ogonek",
  "caron",
  "emdash",
  "AE",
  "ordfeminine",
  "Lslash",
  "Oslash",
  "OE",
  "ordmasculine",
  "ae",
  "dotlessi",
  "lslash",
  "oslash",
  "oe",
  "germandbls",
  "onesuperior",
  "logicalnot",
  "mu",
  "trademark",
  "Eth",
  "onehalf",
  "plusminus",
  "Thorn",
  "onequarter",
  "divide",
  "brokenbar",
  "degree",
  "thorn",
  "threequarters",
  "twosuperior",
  "registered",
  "minus",
  "eth",
  "multiply",
  "threesuperior",
  "copyright",
  "Aacute",
  "Acircumflex",
  "Adieresis",
  "Agrave",
  "Aring",
  "Atilde",
  "Ccedilla",
  "Eacute",
  "Ecircumflex",
  "Edieresis",
  "Egrave",
  "Iacute",
  "Icircumflex",
  "Idieresis",
  "Igrave",
  "Ntilde",
  "Oacute",
  "Ocircumflex",
  "Odieresis",
  "Ograve",
  "Otilde",
  "Scaron",
  "Uacute",
  "Ucircumflex",
  "Udieresis",
  "Ugrave",
  "Yacute",
  "Ydieresis",
  "Zcaron",
  "aacute",
  "acircumflex",
  "adieresis",
  "agrave",
  "aring",
  "atilde",
  "ccedilla",
  "eacute",
  "ecircumflex",
  "edieresis",
  "egrave",
  "iacute",
  "icircumflex",
  "idieresis",
  "igrave",
  "ntilde",
  "oacute",
  "ocircumflex",
  "odieresis",
  "ograve",
  "otilde",
  "scaron",
  "uacute",
  "ucircumflex",
  "udieresis",
  "ugrave",
  "yacute",
  "ydieresis",
  "zcaron",
  "exclamsmall",
  "Hungarumlautsmall",
  "dollaroldstyle",
  "dollarsuperior",
  "ampersandsmall",
  "Acutesmall",
  "parenleftsuperior",
  "parenrightsuperior",
  "266 ff",
  "onedotenleader",
  "zerooldstyle",
  "oneoldstyle",
  "twooldstyle",
  "threeoldstyle",
  "fouroldstyle",
  "fiveoldstyle",
  "sixoldstyle",
  "sevenoldstyle",
  "eightoldstyle",
  "nineoldstyle",
  "commasuperior",
  "threequartersemdash",
  "periodsuperior",
  "questionsmall",
  "asuperior",
  "bsuperior",
  "centsuperior",
  "dsuperior",
  "esuperior",
  "isuperior",
  "lsuperior",
  "msuperior",
  "nsuperior",
  "osuperior",
  "rsuperior",
  "ssuperior",
  "tsuperior",
  "ff",
  "ffi",
  "ffl",
  "parenleftinferior",
  "parenrightinferior",
  "Circumflexsmall",
  "hyphensuperior",
  "Gravesmall",
  "Asmall",
  "Bsmall",
  "Csmall",
  "Dsmall",
  "Esmall",
  "Fsmall",
  "Gsmall",
  "Hsmall",
  "Ismall",
  "Jsmall",
  "Ksmall",
  "Lsmall",
  "Msmall",
  "Nsmall",
  "Osmall",
  "Psmall",
  "Qsmall",
  "Rsmall",
  "Ssmall",
  "Tsmall",
  "Usmall",
  "Vsmall",
  "Wsmall",
  "Xsmall",
  "Ysmall",
  "Zsmall",
  "colonmonetary",
  "onefitted",
  "rupiah",
  "Tildesmall",
  "exclamdownsmall",
  "centoldstyle",
  "Lslashsmall",
  "Scaronsmall",
  "Zcaronsmall",
  "Dieresissmall",
  "Brevesmall",
  "Caronsmall",
  "Dotaccentsmall",
  "Macronsmall",
  "figuredash",
  "hypheninferior",
  "Ogoneksmall",
  "Ringsmall",
  "Cedillasmall",
  "questiondownsmall",
  "oneeighth",
  "threeeighths",
  "fiveeighths",
  "seveneighths",
  "onethird",
  "twothirds",
  "zerosuperior",
  "foursuperior",
  "fivesuperior",
  "sixsuperior",
  "sevensuperior",
  "eightsuperior",
  "ninesuperior",
  "zeroinferior",
  "oneinferior",
  "twoinferior",
  "threeinferior",
  "fourinferior",
  "fiveinferior",
  "sixinferior",
  "seveninferior",
  "eightinferior",
  "nineinferior",
  "centinferior",
  "dollarinferior",
  "periodinferior",
  "commainferior",
  "Agravesmall",
  "Aacutesmall",
  "Acircumflexsmall",
  "Atildesmall",
  "Adieresissmall",
  "Aringsmall",
  "AEsmall",
  "Ccedillasmall",
  "Egravesmall",
  "Eacutesmall",
  "Ecircumflexsmall",
  "Edieresissmall",
  "Igravesmall",
  "Iacutesmall",
  "Icircumflexsmall",
  "Idieresissmall",
  "Ethsmall",
  "Ntildesmall",
  "Ogravesmall",
  "Oacutesmall",
  "Ocircumflexsmall",
  "Otildesmall",
  "Odieresissmall",
  "OEsmall",
  "Oslashsmall",
  "Ugravesmall",
  "Uacutesmall",
  "Ucircumflexsmall",
  "Udieresissmall",
  "Yacutesmall",
  "Thornsmall",
  "Ydieresissmall",
  "001.000",
  "001.001",
  "001.002",
  "001.003",
  "Black",
  "Bold",
  "Book",
  "Light",
  "Medium",
  "Regular",
  "Roman",
  "Semibold"
], $n = [
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "space",
  "exclam",
  "quotedbl",
  "numbersign",
  "dollar",
  "percent",
  "ampersand",
  "quoteright",
  "parenleft",
  "parenright",
  "asterisk",
  "plus",
  "comma",
  "hyphen",
  "period",
  "slash",
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "colon",
  "semicolon",
  "less",
  "equal",
  "greater",
  "question",
  "at",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  "bracketleft",
  "backslash",
  "bracketright",
  "asciicircum",
  "underscore",
  "quoteleft",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
  "braceleft",
  "bar",
  "braceright",
  "asciitilde",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "exclamdown",
  "cent",
  "sterling",
  "fraction",
  "yen",
  "florin",
  "section",
  "currency",
  "quotesingle",
  "quotedblleft",
  "guillemotleft",
  "guilsinglleft",
  "guilsinglright",
  "fi",
  "fl",
  "",
  "endash",
  "dagger",
  "daggerdbl",
  "periodcentered",
  "",
  "paragraph",
  "bullet",
  "quotesinglbase",
  "quotedblbase",
  "quotedblright",
  "guillemotright",
  "ellipsis",
  "perthousand",
  "",
  "questiondown",
  "",
  "grave",
  "acute",
  "circumflex",
  "tilde",
  "macron",
  "breve",
  "dotaccent",
  "dieresis",
  "",
  "ring",
  "cedilla",
  "",
  "hungarumlaut",
  "ogonek",
  "caron",
  "emdash",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "AE",
  "",
  "ordfeminine",
  "",
  "",
  "",
  "",
  "Lslash",
  "Oslash",
  "OE",
  "ordmasculine",
  "",
  "",
  "",
  "",
  "",
  "ae",
  "",
  "",
  "",
  "dotlessi",
  "",
  "",
  "lslash",
  "oslash",
  "oe",
  "germandbls"
], ea = [
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "space",
  "exclamsmall",
  "Hungarumlautsmall",
  "",
  "dollaroldstyle",
  "dollarsuperior",
  "ampersandsmall",
  "Acutesmall",
  "parenleftsuperior",
  "parenrightsuperior",
  "twodotenleader",
  "onedotenleader",
  "comma",
  "hyphen",
  "period",
  "fraction",
  "zerooldstyle",
  "oneoldstyle",
  "twooldstyle",
  "threeoldstyle",
  "fouroldstyle",
  "fiveoldstyle",
  "sixoldstyle",
  "sevenoldstyle",
  "eightoldstyle",
  "nineoldstyle",
  "colon",
  "semicolon",
  "commasuperior",
  "threequartersemdash",
  "periodsuperior",
  "questionsmall",
  "",
  "asuperior",
  "bsuperior",
  "centsuperior",
  "dsuperior",
  "esuperior",
  "",
  "",
  "isuperior",
  "",
  "",
  "lsuperior",
  "msuperior",
  "nsuperior",
  "osuperior",
  "",
  "",
  "rsuperior",
  "ssuperior",
  "tsuperior",
  "",
  "ff",
  "fi",
  "fl",
  "ffi",
  "ffl",
  "parenleftinferior",
  "",
  "parenrightinferior",
  "Circumflexsmall",
  "hyphensuperior",
  "Gravesmall",
  "Asmall",
  "Bsmall",
  "Csmall",
  "Dsmall",
  "Esmall",
  "Fsmall",
  "Gsmall",
  "Hsmall",
  "Ismall",
  "Jsmall",
  "Ksmall",
  "Lsmall",
  "Msmall",
  "Nsmall",
  "Osmall",
  "Psmall",
  "Qsmall",
  "Rsmall",
  "Ssmall",
  "Tsmall",
  "Usmall",
  "Vsmall",
  "Wsmall",
  "Xsmall",
  "Ysmall",
  "Zsmall",
  "colonmonetary",
  "onefitted",
  "rupiah",
  "Tildesmall",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "exclamdownsmall",
  "centoldstyle",
  "Lslashsmall",
  "",
  "",
  "Scaronsmall",
  "Zcaronsmall",
  "Dieresissmall",
  "Brevesmall",
  "Caronsmall",
  "",
  "Dotaccentsmall",
  "",
  "",
  "Macronsmall",
  "",
  "",
  "figuredash",
  "hypheninferior",
  "",
  "",
  "Ogoneksmall",
  "Ringsmall",
  "Cedillasmall",
  "",
  "",
  "",
  "onequarter",
  "onehalf",
  "threequarters",
  "questiondownsmall",
  "oneeighth",
  "threeeighths",
  "fiveeighths",
  "seveneighths",
  "onethird",
  "twothirds",
  "",
  "",
  "zerosuperior",
  "onesuperior",
  "twosuperior",
  "threesuperior",
  "foursuperior",
  "fivesuperior",
  "sixsuperior",
  "sevensuperior",
  "eightsuperior",
  "ninesuperior",
  "zeroinferior",
  "oneinferior",
  "twoinferior",
  "threeinferior",
  "fourinferior",
  "fiveinferior",
  "sixinferior",
  "seveninferior",
  "eightinferior",
  "nineinferior",
  "centinferior",
  "dollarinferior",
  "periodinferior",
  "commainferior",
  "Agravesmall",
  "Aacutesmall",
  "Acircumflexsmall",
  "Atildesmall",
  "Adieresissmall",
  "Aringsmall",
  "AEsmall",
  "Ccedillasmall",
  "Egravesmall",
  "Eacutesmall",
  "Ecircumflexsmall",
  "Edieresissmall",
  "Igravesmall",
  "Iacutesmall",
  "Icircumflexsmall",
  "Idieresissmall",
  "Ethsmall",
  "Ntildesmall",
  "Ogravesmall",
  "Oacutesmall",
  "Ocircumflexsmall",
  "Otildesmall",
  "Odieresissmall",
  "OEsmall",
  "Oslashsmall",
  "Ugravesmall",
  "Uacutesmall",
  "Ucircumflexsmall",
  "Udieresissmall",
  "Yacutesmall",
  "Thornsmall",
  "Ydieresissmall"
], ye = [
  ".notdef",
  ".null",
  "nonmarkingreturn",
  "space",
  "exclam",
  "quotedbl",
  "numbersign",
  "dollar",
  "percent",
  "ampersand",
  "quotesingle",
  "parenleft",
  "parenright",
  "asterisk",
  "plus",
  "comma",
  "hyphen",
  "period",
  "slash",
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "colon",
  "semicolon",
  "less",
  "equal",
  "greater",
  "question",
  "at",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  "bracketleft",
  "backslash",
  "bracketright",
  "asciicircum",
  "underscore",
  "grave",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
  "braceleft",
  "bar",
  "braceright",
  "asciitilde",
  "Adieresis",
  "Aring",
  "Ccedilla",
  "Eacute",
  "Ntilde",
  "Odieresis",
  "Udieresis",
  "aacute",
  "agrave",
  "acircumflex",
  "adieresis",
  "atilde",
  "aring",
  "ccedilla",
  "eacute",
  "egrave",
  "ecircumflex",
  "edieresis",
  "iacute",
  "igrave",
  "icircumflex",
  "idieresis",
  "ntilde",
  "oacute",
  "ograve",
  "ocircumflex",
  "odieresis",
  "otilde",
  "uacute",
  "ugrave",
  "ucircumflex",
  "udieresis",
  "dagger",
  "degree",
  "cent",
  "sterling",
  "section",
  "bullet",
  "paragraph",
  "germandbls",
  "registered",
  "copyright",
  "trademark",
  "acute",
  "dieresis",
  "notequal",
  "AE",
  "Oslash",
  "infinity",
  "plusminus",
  "lessequal",
  "greaterequal",
  "yen",
  "mu",
  "partialdiff",
  "summation",
  "product",
  "pi",
  "integral",
  "ordfeminine",
  "ordmasculine",
  "Omega",
  "ae",
  "oslash",
  "questiondown",
  "exclamdown",
  "logicalnot",
  "radical",
  "florin",
  "approxequal",
  "Delta",
  "guillemotleft",
  "guillemotright",
  "ellipsis",
  "nonbreakingspace",
  "Agrave",
  "Atilde",
  "Otilde",
  "OE",
  "oe",
  "endash",
  "emdash",
  "quotedblleft",
  "quotedblright",
  "quoteleft",
  "quoteright",
  "divide",
  "lozenge",
  "ydieresis",
  "Ydieresis",
  "fraction",
  "currency",
  "guilsinglleft",
  "guilsinglright",
  "fi",
  "fl",
  "daggerdbl",
  "periodcentered",
  "quotesinglbase",
  "quotedblbase",
  "perthousand",
  "Acircumflex",
  "Ecircumflex",
  "Aacute",
  "Edieresis",
  "Egrave",
  "Iacute",
  "Icircumflex",
  "Idieresis",
  "Igrave",
  "Oacute",
  "Ocircumflex",
  "apple",
  "Ograve",
  "Uacute",
  "Ucircumflex",
  "Ugrave",
  "dotlessi",
  "circumflex",
  "tilde",
  "macron",
  "breve",
  "dotaccent",
  "ring",
  "cedilla",
  "hungarumlaut",
  "ogonek",
  "caron",
  "Lslash",
  "lslash",
  "Scaron",
  "scaron",
  "Zcaron",
  "zcaron",
  "brokenbar",
  "Eth",
  "eth",
  "Yacute",
  "yacute",
  "Thorn",
  "thorn",
  "minus",
  "multiply",
  "onesuperior",
  "twosuperior",
  "threesuperior",
  "onehalf",
  "onequarter",
  "threequarters",
  "franc",
  "Gbreve",
  "gbreve",
  "Idotaccent",
  "Scedilla",
  "scedilla",
  "Cacute",
  "cacute",
  "Ccaron",
  "ccaron",
  "dcroat"
];
function Dt(e) {
  this.font = e;
}
Dt.prototype.charToGlyphIndex = function(e) {
  var r = e.codePointAt(0), t = this.font.glyphs;
  if (t) {
    for (var n = 0; n < t.length; n += 1)
      for (var a = t.get(n), s = 0; s < a.unicodes.length; s += 1)
        if (a.unicodes[s] === r)
          return n;
  }
  return null;
};
function At(e) {
  this.cmap = e;
}
At.prototype.charToGlyphIndex = function(e) {
  return this.cmap.glyphIndexMap[e.codePointAt(0)] || 0;
};
function $e(e, r) {
  this.encoding = e, this.charset = r;
}
$e.prototype.charToGlyphIndex = function(e) {
  var r = e.codePointAt(0), t = this.encoding[r];
  return this.charset.indexOf(t);
};
function Er(e) {
  switch (e.version) {
    case 1:
      this.names = ye.slice();
      break;
    case 2:
      this.names = new Array(e.numberOfGlyphs);
      for (var r = 0; r < e.numberOfGlyphs; r++)
        e.glyphNameIndex[r] < ye.length ? this.names[r] = ye[e.glyphNameIndex[r]] : this.names[r] = e.names[e.glyphNameIndex[r] - ye.length];
      break;
    case 2.5:
      this.names = new Array(e.numberOfGlyphs);
      for (var t = 0; t < e.numberOfGlyphs; t++)
        this.names[t] = ye[t + e.glyphNameIndex[t]];
      break;
    case 3:
      this.names = [];
      break;
    default:
      this.names = [];
      break;
  }
}
Er.prototype.nameToGlyphIndex = function(e) {
  return this.names.indexOf(e);
};
Er.prototype.glyphIndexToName = function(e) {
  return this.names[e];
};
function ra(e) {
  for (var r, t = e.tables.cmap.glyphIndexMap, n = Object.keys(t), a = 0; a < n.length; a += 1) {
    var s = n[a], i = t[s];
    r = e.glyphs.get(i), r.addUnicode(parseInt(s));
  }
  for (var u = 0; u < e.glyphs.length; u += 1)
    r = e.glyphs.get(u), e.cffEncoding ? e.isCIDFont ? r.name = "gid" + u : r.name = e.cffEncoding.charset[u] : e.glyphNames.names && (r.name = e.glyphNames.glyphIndexToName(u));
}
function ta(e) {
  e._IndexToUnicodeMap = {};
  for (var r = e.tables.cmap.glyphIndexMap, t = Object.keys(r), n = 0; n < t.length; n += 1) {
    var a = t[n], s = r[a];
    e._IndexToUnicodeMap[s] === void 0 ? e._IndexToUnicodeMap[s] = {
      unicodes: [parseInt(a)]
    } : e._IndexToUnicodeMap[s].unicodes.push(parseInt(a));
  }
}
function na(e, r) {
  r.lowMemory ? ta(e) : ra(e);
}
function aa(e, r, t, n, a) {
  e.beginPath(), e.moveTo(r, t), e.lineTo(n, a), e.stroke();
}
var xe = { line: aa };
function sa(e, r) {
  var t = r || new H();
  return {
    configurable: !0,
    get: function() {
      return typeof t == "function" && (t = t()), t;
    },
    set: function(n) {
      t = n;
    }
  };
}
function J(e) {
  this.bindConstructorValues(e);
}
J.prototype.bindConstructorValues = function(e) {
  this.index = e.index || 0, this.name = e.name || null, this.unicode = e.unicode || void 0, this.unicodes = e.unicodes || e.unicode !== void 0 ? [e.unicode] : [], "xMin" in e && (this.xMin = e.xMin), "yMin" in e && (this.yMin = e.yMin), "xMax" in e && (this.xMax = e.xMax), "yMax" in e && (this.yMax = e.yMax), "advanceWidth" in e && (this.advanceWidth = e.advanceWidth), Object.defineProperty(this, "path", sa(this, e.path));
};
J.prototype.addUnicode = function(e) {
  this.unicodes.length === 0 && (this.unicode = e), this.unicodes.push(e);
};
J.prototype.getBoundingBox = function() {
  return this.path.getBoundingBox();
};
J.prototype.getPath = function(e, r, t, n, a) {
  e = e !== void 0 ? e : 0, r = r !== void 0 ? r : 0, t = t !== void 0 ? t : 72;
  var s, i;
  n || (n = {});
  var u = n.xScale, o = n.yScale;
  if (n.hinting && a && a.hinting && (i = this.path && a.hinting.exec(this, t)), i)
    s = a.hinting.getCommands(i), e = Math.round(e), r = Math.round(r), u = o = 1;
  else {
    s = this.path.commands;
    var l = 1 / (this.path.unitsPerEm || 1e3) * t;
    u === void 0 && (u = l), o === void 0 && (o = l);
  }
  for (var f = new H(), h = 0; h < s.length; h += 1) {
    var p = s[h];
    p.type === "M" ? f.moveTo(e + p.x * u, r + -p.y * o) : p.type === "L" ? f.lineTo(e + p.x * u, r + -p.y * o) : p.type === "Q" ? f.quadraticCurveTo(
      e + p.x1 * u,
      r + -p.y1 * o,
      e + p.x * u,
      r + -p.y * o
    ) : p.type === "C" ? f.curveTo(
      e + p.x1 * u,
      r + -p.y1 * o,
      e + p.x2 * u,
      r + -p.y2 * o,
      e + p.x * u,
      r + -p.y * o
    ) : p.type === "Z" && f.closePath();
  }
  return f;
};
J.prototype.getContours = function() {
  if (this.points === void 0)
    return [];
  for (var e = [], r = [], t = 0; t < this.points.length; t += 1) {
    var n = this.points[t];
    r.push(n), n.lastPointOfContour && (e.push(r), r = []);
  }
  return E.argument(r.length === 0, "There are still points left in the current contour."), e;
};
J.prototype.getMetrics = function() {
  for (var e = this.path.commands, r = [], t = [], n = 0; n < e.length; n += 1) {
    var a = e[n];
    a.type !== "Z" && (r.push(a.x), t.push(a.y)), (a.type === "Q" || a.type === "C") && (r.push(a.x1), t.push(a.y1)), a.type === "C" && (r.push(a.x2), t.push(a.y2));
  }
  var s = {
    xMin: Math.min.apply(null, r),
    yMin: Math.min.apply(null, t),
    xMax: Math.max.apply(null, r),
    yMax: Math.max.apply(null, t),
    leftSideBearing: this.leftSideBearing
  };
  return isFinite(s.xMin) || (s.xMin = 0), isFinite(s.xMax) || (s.xMax = this.advanceWidth), isFinite(s.yMin) || (s.yMin = 0), isFinite(s.yMax) || (s.yMax = 0), s.rightSideBearing = this.advanceWidth - s.leftSideBearing - (s.xMax - s.xMin), s;
};
J.prototype.draw = function(e, r, t, n, a) {
  this.getPath(r, t, n, a).draw(e);
};
J.prototype.drawPoints = function(e, r, t, n) {
  function a(h, p, c, d) {
    e.beginPath();
    for (var b = 0; b < h.length; b += 1)
      e.moveTo(p + h[b].x * d, c + h[b].y * d), e.arc(p + h[b].x * d, c + h[b].y * d, 2, 0, Math.PI * 2, !1);
    e.closePath(), e.fill();
  }
  r = r !== void 0 ? r : 0, t = t !== void 0 ? t : 0, n = n !== void 0 ? n : 24;
  for (var s = 1 / this.path.unitsPerEm * n, i = [], u = [], o = this.path, l = 0; l < o.commands.length; l += 1) {
    var f = o.commands[l];
    f.x !== void 0 && i.push({ x: f.x, y: -f.y }), f.x1 !== void 0 && u.push({ x: f.x1, y: -f.y1 }), f.x2 !== void 0 && u.push({ x: f.x2, y: -f.y2 });
  }
  e.fillStyle = "blue", a(i, r, t, s), e.fillStyle = "red", a(u, r, t, s);
};
J.prototype.drawMetrics = function(e, r, t, n) {
  var a;
  r = r !== void 0 ? r : 0, t = t !== void 0 ? t : 0, n = n !== void 0 ? n : 24, a = 1 / this.path.unitsPerEm * n, e.lineWidth = 1, e.strokeStyle = "black", xe.line(e, r, -1e4, r, 1e4), xe.line(e, -1e4, t, 1e4, t);
  var s = this.xMin || 0, i = this.yMin || 0, u = this.xMax || 0, o = this.yMax || 0, l = this.advanceWidth || 0;
  e.strokeStyle = "blue", xe.line(e, r + s * a, -1e4, r + s * a, 1e4), xe.line(e, r + u * a, -1e4, r + u * a, 1e4), xe.line(e, -1e4, t + -i * a, 1e4, t + -i * a), xe.line(e, -1e4, t + -o * a, 1e4, t + -o * a), e.strokeStyle = "green", xe.line(e, r + l * a, -1e4, r + l * a, 1e4);
};
function _e(e, r, t) {
  Object.defineProperty(e, r, {
    get: function() {
      return e.path, e[t];
    },
    set: function(n) {
      e[t] = n;
    },
    enumerable: !0,
    configurable: !0
  });
}
function Or(e, r) {
  if (this.font = e, this.glyphs = {}, Array.isArray(r))
    for (var t = 0; t < r.length; t++) {
      var n = r[t];
      n.path.unitsPerEm = e.unitsPerEm, this.glyphs[t] = n;
    }
  this.length = r && r.length || 0;
}
Or.prototype.get = function(e) {
  if (this.glyphs[e] === void 0) {
    this.font._push(e), typeof this.glyphs[e] == "function" && (this.glyphs[e] = this.glyphs[e]());
    var r = this.glyphs[e], t = this.font._IndexToUnicodeMap[e];
    if (t)
      for (var n = 0; n < t.unicodes.length; n++)
        r.addUnicode(t.unicodes[n]);
    this.font.cffEncoding ? this.font.isCIDFont ? r.name = "gid" + e : r.name = this.font.cffEncoding.charset[e] : this.font.glyphNames.names && (r.name = this.font.glyphNames.glyphIndexToName(e)), this.glyphs[e].advanceWidth = this.font._hmtxTableData[e].advanceWidth, this.glyphs[e].leftSideBearing = this.font._hmtxTableData[e].leftSideBearing;
  } else
    typeof this.glyphs[e] == "function" && (this.glyphs[e] = this.glyphs[e]());
  return this.glyphs[e];
};
Or.prototype.push = function(e, r) {
  this.glyphs[e] = r, this.length++;
};
function ia(e, r) {
  return new J({ index: r, font: e });
}
function oa(e, r, t, n, a, s) {
  return function() {
    var i = new J({ index: r, font: e });
    return i.path = function() {
      t(i, n, a);
      var u = s(e.glyphs, i);
      return u.unitsPerEm = e.unitsPerEm, u;
    }, _e(i, "xMin", "_xMin"), _e(i, "xMax", "_xMax"), _e(i, "yMin", "_yMin"), _e(i, "yMax", "_yMax"), i;
  };
}
function ua(e, r, t, n) {
  return function() {
    var a = new J({ index: r, font: e });
    return a.path = function() {
      var s = t(e, a, n);
      return s.unitsPerEm = e.unitsPerEm, s;
    }, a;
  };
}
var ue = { GlyphSet: Or, glyphLoader: ia, ttfGlyphLoader: oa, cffGlyphLoader: ua };
function It(e, r) {
  if (e === r)
    return !0;
  if (Array.isArray(e) && Array.isArray(r)) {
    if (e.length !== r.length)
      return !1;
    for (var t = 0; t < e.length; t += 1)
      if (!It(e[t], r[t]))
        return !1;
    return !0;
  } else
    return !1;
}
function xr(e) {
  var r;
  return e.length < 1240 ? r = 107 : e.length < 33900 ? r = 1131 : r = 32768, r;
}
function ve(e, r, t) {
  var n = [], a = [], s = U.getCard16(e, r), i, u;
  if (s !== 0) {
    var o = U.getByte(e, r + 2);
    i = r + (s + 1) * o + 2;
    for (var l = r + 3, f = 0; f < s + 1; f += 1)
      n.push(U.getOffset(e, l, o)), l += o;
    u = i + n[s];
  } else
    u = r + 2;
  for (var h = 0; h < n.length - 1; h += 1) {
    var p = U.getBytes(e, i + n[h], i + n[h + 1]);
    t && (p = t(p)), a.push(p);
  }
  return { objects: a, startOffset: r, endOffset: u };
}
function la(e, r) {
  var t = [], n = U.getCard16(e, r), a, s;
  if (n !== 0) {
    var i = U.getByte(e, r + 2);
    a = r + (n + 1) * i + 2;
    for (var u = r + 3, o = 0; o < n + 1; o += 1)
      t.push(U.getOffset(e, u, i)), u += i;
    s = a + t[n];
  } else
    s = r + 2;
  return { offsets: t, startOffset: r, endOffset: s };
}
function fa(e, r, t, n, a) {
  var s = U.getCard16(t, n), i = 0;
  if (s !== 0) {
    var u = U.getByte(t, n + 2);
    i = n + (s + 1) * u + 2;
  }
  var o = U.getBytes(t, i + r[e], i + r[e + 1]);
  return o;
}
function pa(e) {
  for (var r = "", t = 15, n = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "E", "E-", null, "-"]; ; ) {
    var a = e.parseByte(), s = a >> 4, i = a & 15;
    if (s === t || (r += n[s], i === t))
      break;
    r += n[i];
  }
  return parseFloat(r);
}
function ha(e, r) {
  var t, n, a, s;
  if (r === 28)
    return t = e.parseByte(), n = e.parseByte(), t << 8 | n;
  if (r === 29)
    return t = e.parseByte(), n = e.parseByte(), a = e.parseByte(), s = e.parseByte(), t << 24 | n << 16 | a << 8 | s;
  if (r === 30)
    return pa(e);
  if (r >= 32 && r <= 246)
    return r - 139;
  if (r >= 247 && r <= 250)
    return t = e.parseByte(), (r - 247) * 256 + t + 108;
  if (r >= 251 && r <= 254)
    return t = e.parseByte(), -(r - 251) * 256 - t - 108;
  throw new Error("Invalid b0 " + r);
}
function ca(e) {
  for (var r = {}, t = 0; t < e.length; t += 1) {
    var n = e[t][0], a = e[t][1], s = void 0;
    if (a.length === 1 ? s = a[0] : s = a, r.hasOwnProperty(n) && !isNaN(r[n]))
      throw new Error("Object " + r + " already has key " + n);
    r[n] = s;
  }
  return r;
}
function Bt(e, r, t) {
  r = r !== void 0 ? r : 0;
  var n = new U.Parser(e, r), a = [], s = [];
  for (t = t !== void 0 ? t : e.length; n.relativeOffset < t; ) {
    var i = n.parseByte();
    i <= 21 ? (i === 12 && (i = 1200 + n.parseByte()), a.push([i, s]), s = []) : s.push(ha(n, i));
  }
  return ca(a);
}
function we(e, r) {
  return r <= 390 ? r = qe[r] : r = e[r - 391], r;
}
function Mt(e, r, t) {
  for (var n = {}, a, s = 0; s < r.length; s += 1) {
    var i = r[s];
    if (Array.isArray(i.type)) {
      var u = [];
      u.length = i.type.length;
      for (var o = 0; o < i.type.length; o++)
        a = e[i.op] !== void 0 ? e[i.op][o] : void 0, a === void 0 && (a = i.value !== void 0 && i.value[o] !== void 0 ? i.value[o] : null), i.type[o] === "SID" && (a = we(t, a)), u[o] = a;
      n[i.name] = u;
    } else
      a = e[i.op], a === void 0 && (a = i.value !== void 0 ? i.value : null), i.type === "SID" && (a = we(t, a)), n[i.name] = a;
  }
  return n;
}
function va(e, r) {
  var t = {};
  return t.formatMajor = U.getCard8(e, r), t.formatMinor = U.getCard8(e, r + 1), t.size = U.getCard8(e, r + 2), t.offsetSize = U.getCard8(e, r + 3), t.startOffset = r, t.endOffset = r + 4, t;
}
var Pt = [
  { name: "version", op: 0, type: "SID" },
  { name: "notice", op: 1, type: "SID" },
  { name: "copyright", op: 1200, type: "SID" },
  { name: "fullName", op: 2, type: "SID" },
  { name: "familyName", op: 3, type: "SID" },
  { name: "weight", op: 4, type: "SID" },
  { name: "isFixedPitch", op: 1201, type: "number", value: 0 },
  { name: "italicAngle", op: 1202, type: "number", value: 0 },
  { name: "underlinePosition", op: 1203, type: "number", value: -100 },
  { name: "underlineThickness", op: 1204, type: "number", value: 50 },
  { name: "paintType", op: 1205, type: "number", value: 0 },
  { name: "charstringType", op: 1206, type: "number", value: 2 },
  {
    name: "fontMatrix",
    op: 1207,
    type: ["real", "real", "real", "real", "real", "real"],
    value: [1e-3, 0, 0, 1e-3, 0, 0]
  },
  { name: "uniqueId", op: 13, type: "number" },
  { name: "fontBBox", op: 5, type: ["number", "number", "number", "number"], value: [0, 0, 0, 0] },
  { name: "strokeWidth", op: 1208, type: "number", value: 0 },
  { name: "xuid", op: 14, type: [], value: null },
  { name: "charset", op: 15, type: "offset", value: 0 },
  { name: "encoding", op: 16, type: "offset", value: 0 },
  { name: "charStrings", op: 17, type: "offset", value: 0 },
  { name: "private", op: 18, type: ["number", "offset"], value: [0, 0] },
  { name: "ros", op: 1230, type: ["SID", "SID", "number"] },
  { name: "cidFontVersion", op: 1231, type: "number", value: 0 },
  { name: "cidFontRevision", op: 1232, type: "number", value: 0 },
  { name: "cidFontType", op: 1233, type: "number", value: 0 },
  { name: "cidCount", op: 1234, type: "number", value: 8720 },
  { name: "uidBase", op: 1235, type: "number" },
  { name: "fdArray", op: 1236, type: "offset" },
  { name: "fdSelect", op: 1237, type: "offset" },
  { name: "fontName", op: 1238, type: "SID" }
], Gt = [
  { name: "subrs", op: 19, type: "offset", value: 0 },
  { name: "defaultWidthX", op: 20, type: "number", value: 0 },
  { name: "nominalWidthX", op: 21, type: "number", value: 0 }
];
function da(e, r) {
  var t = Bt(e, 0, e.byteLength);
  return Mt(t, Pt, r);
}
function Nt(e, r, t, n) {
  var a = Bt(e, r, t);
  return Mt(a, Gt, n);
}
function Vr(e, r, t, n) {
  for (var a = [], s = 0; s < t.length; s += 1) {
    var i = new DataView(new Uint8Array(t[s]).buffer), u = da(i, n);
    u._subrs = [], u._subrsBias = 0, u._defaultWidthX = 0, u._nominalWidthX = 0;
    var o = u.private[0], l = u.private[1];
    if (o !== 0 && l !== 0) {
      var f = Nt(e, l + r, o, n);
      if (u._defaultWidthX = f.defaultWidthX, u._nominalWidthX = f.nominalWidthX, f.subrs !== 0) {
        var h = l + f.subrs, p = ve(e, h + r);
        u._subrs = p.objects, u._subrsBias = xr(u._subrs);
      }
      u._privateDict = f;
    }
    a.push(u);
  }
  return a;
}
function ga(e, r, t, n) {
  var a, s, i = new U.Parser(e, r);
  t -= 1;
  var u = [".notdef"], o = i.parseCard8();
  if (o === 0)
    for (var l = 0; l < t; l += 1)
      a = i.parseSID(), u.push(we(n, a));
  else if (o === 1)
    for (; u.length <= t; ) {
      a = i.parseSID(), s = i.parseCard8();
      for (var f = 0; f <= s; f += 1)
        u.push(we(n, a)), a += 1;
    }
  else if (o === 2)
    for (; u.length <= t; ) {
      a = i.parseSID(), s = i.parseCard16();
      for (var h = 0; h <= s; h += 1)
        u.push(we(n, a)), a += 1;
    }
  else
    throw new Error("Unknown charset format " + o);
  return u;
}
function ma(e, r, t) {
  var n, a = {}, s = new U.Parser(e, r), i = s.parseCard8();
  if (i === 0)
    for (var u = s.parseCard8(), o = 0; o < u; o += 1)
      n = s.parseCard8(), a[n] = o;
  else if (i === 1) {
    var l = s.parseCard8();
    n = 1;
    for (var f = 0; f < l; f += 1)
      for (var h = s.parseCard8(), p = s.parseCard8(), c = h; c <= h + p; c += 1)
        a[c] = n, n += 1;
  } else
    throw new Error("Unknown encoding format " + i);
  return new $e(a, t);
}
function Xr(e, r, t) {
  var n, a, s, i, u = new H(), o = [], l = 0, f = !1, h = !1, p = 0, c = 0, d, b, g, x;
  if (e.isCIDFont) {
    var C = e.tables.cff.topDict._fdSelect[r.index], S = e.tables.cff.topDict._fdArray[C];
    d = S._subrs, b = S._subrsBias, g = S._defaultWidthX, x = S._nominalWidthX;
  } else
    d = e.tables.cff.topDict._subrs, b = e.tables.cff.topDict._subrsBias, g = e.tables.cff.topDict._defaultWidthX, x = e.tables.cff.topDict._nominalWidthX;
  var L = g;
  function O(m, M) {
    h && u.closePath(), u.moveTo(m, M), h = !0;
  }
  function R() {
    var m;
    m = o.length % 2 !== 0, m && !f && (L = o.shift() + x), l += o.length >> 1, o.length = 0, f = !0;
  }
  function k(m) {
    for (var M, W, z, K, Z, B, A, N, X, q, _, Q, I = 0; I < m.length; ) {
      var Y = m[I];
      switch (I += 1, Y) {
        case 1:
          R();
          break;
        case 3:
          R();
          break;
        case 4:
          o.length > 1 && !f && (L = o.shift() + x, f = !0), c += o.pop(), O(p, c);
          break;
        case 5:
          for (; o.length > 0; )
            p += o.shift(), c += o.shift(), u.lineTo(p, c);
          break;
        case 6:
          for (; o.length > 0 && (p += o.shift(), u.lineTo(p, c), o.length !== 0); )
            c += o.shift(), u.lineTo(p, c);
          break;
        case 7:
          for (; o.length > 0 && (c += o.shift(), u.lineTo(p, c), o.length !== 0); )
            p += o.shift(), u.lineTo(p, c);
          break;
        case 8:
          for (; o.length > 0; )
            n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i + o.shift(), u.curveTo(n, a, s, i, p, c);
          break;
        case 10:
          Z = o.pop() + b, B = d[Z], B && k(B);
          break;
        case 11:
          return;
        case 12:
          switch (Y = m[I], I += 1, Y) {
            case 35:
              n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), A = s + o.shift(), N = i + o.shift(), X = A + o.shift(), q = N + o.shift(), _ = X + o.shift(), Q = q + o.shift(), p = _ + o.shift(), c = Q + o.shift(), o.shift(), u.curveTo(n, a, s, i, A, N), u.curveTo(X, q, _, Q, p, c);
              break;
            case 34:
              n = p + o.shift(), a = c, s = n + o.shift(), i = a + o.shift(), A = s + o.shift(), N = i, X = A + o.shift(), q = i, _ = X + o.shift(), Q = c, p = _ + o.shift(), u.curveTo(n, a, s, i, A, N), u.curveTo(X, q, _, Q, p, c);
              break;
            case 36:
              n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), A = s + o.shift(), N = i, X = A + o.shift(), q = i, _ = X + o.shift(), Q = q + o.shift(), p = _ + o.shift(), u.curveTo(n, a, s, i, A, N), u.curveTo(X, q, _, Q, p, c);
              break;
            case 37:
              n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), A = s + o.shift(), N = i + o.shift(), X = A + o.shift(), q = N + o.shift(), _ = X + o.shift(), Q = q + o.shift(), Math.abs(_ - p) > Math.abs(Q - c) ? p = _ + o.shift() : c = Q + o.shift(), u.curveTo(n, a, s, i, A, N), u.curveTo(X, q, _, Q, p, c);
              break;
            default:
              console.log("Glyph " + r.index + ": unknown operator 1200" + Y), o.length = 0;
          }
          break;
        case 14:
          o.length > 0 && !f && (L = o.shift() + x, f = !0), h && (u.closePath(), h = !1);
          break;
        case 18:
          R();
          break;
        case 19:
        // hintmask
        case 20:
          R(), I += l + 7 >> 3;
          break;
        case 21:
          o.length > 2 && !f && (L = o.shift() + x, f = !0), c += o.pop(), p += o.pop(), O(p, c);
          break;
        case 22:
          o.length > 1 && !f && (L = o.shift() + x, f = !0), p += o.pop(), O(p, c);
          break;
        case 23:
          R();
          break;
        case 24:
          for (; o.length > 2; )
            n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i + o.shift(), u.curveTo(n, a, s, i, p, c);
          p += o.shift(), c += o.shift(), u.lineTo(p, c);
          break;
        case 25:
          for (; o.length > 6; )
            p += o.shift(), c += o.shift(), u.lineTo(p, c);
          n = p + o.shift(), a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i + o.shift(), u.curveTo(n, a, s, i, p, c);
          break;
        case 26:
          for (o.length % 2 && (p += o.shift()); o.length > 0; )
            n = p, a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s, c = i + o.shift(), u.curveTo(n, a, s, i, p, c);
          break;
        case 27:
          for (o.length % 2 && (c += o.shift()); o.length > 0; )
            n = p + o.shift(), a = c, s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i, u.curveTo(n, a, s, i, p, c);
          break;
        case 28:
          M = m[I], W = m[I + 1], o.push((M << 24 | W << 16) >> 16), I += 2;
          break;
        case 29:
          Z = o.pop() + e.gsubrsBias, B = e.gsubrs[Z], B && k(B);
          break;
        case 30:
          for (; o.length > 0 && (n = p, a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i + (o.length === 1 ? o.shift() : 0), u.curveTo(n, a, s, i, p, c), o.length !== 0); )
            n = p + o.shift(), a = c, s = n + o.shift(), i = a + o.shift(), c = i + o.shift(), p = s + (o.length === 1 ? o.shift() : 0), u.curveTo(n, a, s, i, p, c);
          break;
        case 31:
          for (; o.length > 0 && (n = p + o.shift(), a = c, s = n + o.shift(), i = a + o.shift(), c = i + o.shift(), p = s + (o.length === 1 ? o.shift() : 0), u.curveTo(n, a, s, i, p, c), o.length !== 0); )
            n = p, a = c + o.shift(), s = n + o.shift(), i = a + o.shift(), p = s + o.shift(), c = i + (o.length === 1 ? o.shift() : 0), u.curveTo(n, a, s, i, p, c);
          break;
        default:
          Y < 32 ? console.log("Glyph " + r.index + ": unknown operator " + Y) : Y < 247 ? o.push(Y - 139) : Y < 251 ? (M = m[I], I += 1, o.push((Y - 247) * 256 + M + 108)) : Y < 255 ? (M = m[I], I += 1, o.push(-(Y - 251) * 256 - M - 108)) : (M = m[I], W = m[I + 1], z = m[I + 2], K = m[I + 3], I += 4, o.push((M << 24 | W << 16 | z << 8 | K) / 65536));
      }
    }
  }
  return k(t), r.advanceWidth = L, u;
}
function xa(e, r, t, n) {
  var a = [], s, i = new U.Parser(e, r), u = i.parseCard8();
  if (u === 0)
    for (var o = 0; o < t; o++) {
      if (s = i.parseCard8(), s >= n)
        throw new Error("CFF table CID Font FDSelect has bad FD index value " + s + " (FD count " + n + ")");
      a.push(s);
    }
  else if (u === 3) {
    var l = i.parseCard16(), f = i.parseCard16();
    if (f !== 0)
      throw new Error("CFF Table CID Font FDSelect format 3 range has bad initial GID " + f);
    for (var h, p = 0; p < l; p++) {
      if (s = i.parseCard8(), h = i.parseCard16(), s >= n)
        throw new Error("CFF table CID Font FDSelect has bad FD index value " + s + " (FD count " + n + ")");
      if (h > t)
        throw new Error("CFF Table CID Font FDSelect format 3 range has bad GID " + h);
      for (; f < h; f++)
        a.push(s);
      f = h;
    }
    if (h !== t)
      throw new Error("CFF Table CID Font FDSelect format 3 range has bad final GID " + h);
  } else
    throw new Error("CFF Table CID Font FDSelect table has unsupported format " + u);
  return a;
}
function ya(e, r, t, n) {
  t.tables.cff = {};
  var a = va(e, r), s = ve(e, a.endOffset, U.bytesToString), i = ve(e, s.endOffset), u = ve(e, i.endOffset, U.bytesToString), o = ve(e, u.endOffset);
  t.gsubrs = o.objects, t.gsubrsBias = xr(t.gsubrs);
  var l = Vr(e, r, i.objects, u.objects);
  if (l.length !== 1)
    throw new Error("CFF table has too many fonts in 'FontSet' - count of fonts NameIndex.length = " + l.length);
  var f = l[0];
  if (t.tables.cff.topDict = f, f._privateDict && (t.defaultWidthX = f._privateDict.defaultWidthX, t.nominalWidthX = f._privateDict.nominalWidthX), f.ros[0] !== void 0 && f.ros[1] !== void 0 && (t.isCIDFont = !0), t.isCIDFont) {
    var h = f.fdArray, p = f.fdSelect;
    if (h === 0 || p === 0)
      throw new Error("Font is marked as a CID font, but FDArray and/or FDSelect information is missing");
    h += r;
    var c = ve(e, h), d = Vr(e, r, c.objects, u.objects);
    f._fdArray = d, p += r, f._fdSelect = xa(e, p, t.numGlyphs, d.length);
  }
  var b = r + f.private[1], g = Nt(e, b, f.private[0], u.objects);
  if (t.defaultWidthX = g.defaultWidthX, t.nominalWidthX = g.nominalWidthX, g.subrs !== 0) {
    var x = b + g.subrs, C = ve(e, x);
    t.subrs = C.objects, t.subrsBias = xr(t.subrs);
  } else
    t.subrs = [], t.subrsBias = 0;
  var S;
  n.lowMemory ? (S = la(e, r + f.charStrings), t.nGlyphs = S.offsets.length) : (S = ve(e, r + f.charStrings), t.nGlyphs = S.objects.length);
  var L = ga(e, r + f.charset, t.nGlyphs, u.objects);
  if (f.encoding === 0 ? t.cffEncoding = new $e($n, L) : f.encoding === 1 ? t.cffEncoding = new $e(ea, L) : t.cffEncoding = ma(e, r + f.encoding, L), t.encoding = t.encoding || t.cffEncoding, t.glyphs = new ue.GlyphSet(t), n.lowMemory)
    t._push = function(k) {
      var m = fa(k, S.offsets, e, r + f.charStrings);
      t.glyphs.push(k, ue.cffGlyphLoader(t, k, Xr, m));
    };
  else
    for (var O = 0; O < t.nGlyphs; O += 1) {
      var R = S.objects[O];
      t.glyphs.push(O, ue.cffGlyphLoader(t, O, Xr, R));
    }
}
function Ht(e, r) {
  var t, n = qe.indexOf(e);
  return n >= 0 && (t = n), n = r.indexOf(e), n >= 0 ? t = n + qe.length : (t = qe.length + r.length, r.push(e)), t;
}
function ba() {
  return new T.Record("Header", [
    { name: "major", type: "Card8", value: 1 },
    { name: "minor", type: "Card8", value: 0 },
    { name: "hdrSize", type: "Card8", value: 4 },
    { name: "major", type: "Card8", value: 1 }
  ]);
}
function Sa(e) {
  var r = new T.Record("Name INDEX", [
    { name: "names", type: "INDEX", value: [] }
  ]);
  r.names = [];
  for (var t = 0; t < e.length; t += 1)
    r.names.push({ name: "name_" + t, type: "NAME", value: e[t] });
  return r;
}
function zt(e, r, t) {
  for (var n = {}, a = 0; a < e.length; a += 1) {
    var s = e[a], i = r[s.name];
    i !== void 0 && !It(i, s.value) && (s.type === "SID" && (i = Ht(i, t)), n[s.op] = { name: s.name, type: s.type, value: i });
  }
  return n;
}
function qr(e, r) {
  var t = new T.Record("Top DICT", [
    { name: "dict", type: "DICT", value: {} }
  ]);
  return t.dict = zt(Pt, e, r), t;
}
function Yr(e) {
  var r = new T.Record("Top DICT INDEX", [
    { name: "topDicts", type: "INDEX", value: [] }
  ]);
  return r.topDicts = [{ name: "topDict_0", type: "TABLE", value: e }], r;
}
function Ta(e) {
  var r = new T.Record("String INDEX", [
    { name: "strings", type: "INDEX", value: [] }
  ]);
  r.strings = [];
  for (var t = 0; t < e.length; t += 1)
    r.strings.push({ name: "string_" + t, type: "STRING", value: e[t] });
  return r;
}
function ka() {
  return new T.Record("Global Subr INDEX", [
    { name: "subrs", type: "INDEX", value: [] }
  ]);
}
function Fa(e, r) {
  for (var t = new T.Record("Charsets", [
    { name: "format", type: "Card8", value: 0 }
  ]), n = 0; n < e.length; n += 1) {
    var a = e[n], s = Ht(a, r);
    t.fields.push({ name: "glyph_" + n, type: "SID", value: s });
  }
  return t;
}
function Ua(e) {
  var r = [], t = e.path;
  r.push({ name: "width", type: "NUMBER", value: e.advanceWidth });
  for (var n = 0, a = 0, s = 0; s < t.commands.length; s += 1) {
    var i = void 0, u = void 0, o = t.commands[s];
    if (o.type === "Q") {
      var l = 0.3333333333333333, f = 2 / 3;
      o = {
        type: "C",
        x: o.x,
        y: o.y,
        x1: Math.round(l * n + f * o.x1),
        y1: Math.round(l * a + f * o.y1),
        x2: Math.round(l * o.x + f * o.x1),
        y2: Math.round(l * o.y + f * o.y1)
      };
    }
    if (o.type === "M")
      i = Math.round(o.x - n), u = Math.round(o.y - a), r.push({ name: "dx", type: "NUMBER", value: i }), r.push({ name: "dy", type: "NUMBER", value: u }), r.push({ name: "rmoveto", type: "OP", value: 21 }), n = Math.round(o.x), a = Math.round(o.y);
    else if (o.type === "L")
      i = Math.round(o.x - n), u = Math.round(o.y - a), r.push({ name: "dx", type: "NUMBER", value: i }), r.push({ name: "dy", type: "NUMBER", value: u }), r.push({ name: "rlineto", type: "OP", value: 5 }), n = Math.round(o.x), a = Math.round(o.y);
    else if (o.type === "C") {
      var h = Math.round(o.x1 - n), p = Math.round(o.y1 - a), c = Math.round(o.x2 - o.x1), d = Math.round(o.y2 - o.y1);
      i = Math.round(o.x - o.x2), u = Math.round(o.y - o.y2), r.push({ name: "dx1", type: "NUMBER", value: h }), r.push({ name: "dy1", type: "NUMBER", value: p }), r.push({ name: "dx2", type: "NUMBER", value: c }), r.push({ name: "dy2", type: "NUMBER", value: d }), r.push({ name: "dx", type: "NUMBER", value: i }), r.push({ name: "dy", type: "NUMBER", value: u }), r.push({ name: "rrcurveto", type: "OP", value: 8 }), n = Math.round(o.x), a = Math.round(o.y);
    }
  }
  return r.push({ name: "endchar", type: "OP", value: 14 }), r;
}
function Ca(e) {
  for (var r = new T.Record("CharStrings INDEX", [
    { name: "charStrings", type: "INDEX", value: [] }
  ]), t = 0; t < e.length; t += 1) {
    var n = e.get(t), a = Ua(n);
    r.charStrings.push({ name: n.name, type: "CHARSTRING", value: a });
  }
  return r;
}
function Ea(e, r) {
  var t = new T.Record("Private DICT", [
    { name: "dict", type: "DICT", value: {} }
  ]);
  return t.dict = zt(Gt, e, r), t;
}
function Oa(e, r) {
  for (var t = new T.Table("CFF ", [
    { name: "header", type: "RECORD" },
    { name: "nameIndex", type: "RECORD" },
    { name: "topDictIndex", type: "RECORD" },
    { name: "stringIndex", type: "RECORD" },
    { name: "globalSubrIndex", type: "RECORD" },
    { name: "charsets", type: "RECORD" },
    { name: "charStringsIndex", type: "RECORD" },
    { name: "privateDict", type: "RECORD" }
  ]), n = 1 / r.unitsPerEm, a = {
    version: r.version,
    fullName: r.fullName,
    familyName: r.familyName,
    weight: r.weightName,
    fontBBox: r.fontBBox || [0, 0, 0, 0],
    fontMatrix: [n, 0, 0, n, 0, 0],
    charset: 999,
    encoding: 0,
    charStrings: 999,
    private: [0, 999]
  }, s = {}, i = [], u, o = 1; o < e.length; o += 1)
    u = e.get(o), i.push(u.name);
  var l = [];
  t.header = ba(), t.nameIndex = Sa([r.postScriptName]);
  var f = qr(a, l);
  t.topDictIndex = Yr(f), t.globalSubrIndex = ka(), t.charsets = Fa(i, l), t.charStringsIndex = Ca(e), t.privateDict = Ea(s, l), t.stringIndex = Ta(l);
  var h = t.header.sizeOf() + t.nameIndex.sizeOf() + t.topDictIndex.sizeOf() + t.stringIndex.sizeOf() + t.globalSubrIndex.sizeOf();
  return a.charset = h, a.encoding = 0, a.charStrings = a.charset + t.charsets.sizeOf(), a.private[1] = a.charStrings + t.charStringsIndex.sizeOf(), f = qr(a, l), t.topDictIndex = Yr(f), t;
}
var Wt = { parse: ya, make: Oa };
function wa(e, r) {
  var t = {}, n = new U.Parser(e, r);
  return t.version = n.parseVersion(), t.fontRevision = Math.round(n.parseFixed() * 1e3) / 1e3, t.checkSumAdjustment = n.parseULong(), t.magicNumber = n.parseULong(), E.argument(t.magicNumber === 1594834165, "Font header has wrong magic number."), t.flags = n.parseUShort(), t.unitsPerEm = n.parseUShort(), t.created = n.parseLongDateTime(), t.modified = n.parseLongDateTime(), t.xMin = n.parseShort(), t.yMin = n.parseShort(), t.xMax = n.parseShort(), t.yMax = n.parseShort(), t.macStyle = n.parseUShort(), t.lowestRecPPEM = n.parseUShort(), t.fontDirectionHint = n.parseShort(), t.indexToLocFormat = n.parseShort(), t.glyphDataFormat = n.parseShort(), t;
}
function La(e) {
  var r = Math.round((/* @__PURE__ */ new Date()).getTime() / 1e3) + 2082844800, t = r;
  return e.createdTimestamp && (t = e.createdTimestamp + 2082844800), new T.Table("head", [
    { name: "version", type: "FIXED", value: 65536 },
    { name: "fontRevision", type: "FIXED", value: 65536 },
    { name: "checkSumAdjustment", type: "ULONG", value: 0 },
    { name: "magicNumber", type: "ULONG", value: 1594834165 },
    { name: "flags", type: "USHORT", value: 0 },
    { name: "unitsPerEm", type: "USHORT", value: 1e3 },
    { name: "created", type: "LONGDATETIME", value: t },
    { name: "modified", type: "LONGDATETIME", value: r },
    { name: "xMin", type: "SHORT", value: 0 },
    { name: "yMin", type: "SHORT", value: 0 },
    { name: "xMax", type: "SHORT", value: 0 },
    { name: "yMax", type: "SHORT", value: 0 },
    { name: "macStyle", type: "USHORT", value: 0 },
    { name: "lowestRecPPEM", type: "USHORT", value: 0 },
    { name: "fontDirectionHint", type: "SHORT", value: 2 },
    { name: "indexToLocFormat", type: "SHORT", value: 0 },
    { name: "glyphDataFormat", type: "SHORT", value: 0 }
  ], e);
}
var _t = { parse: wa, make: La };
function Ra(e, r) {
  var t = {}, n = new U.Parser(e, r);
  return t.version = n.parseVersion(), t.ascender = n.parseShort(), t.descender = n.parseShort(), t.lineGap = n.parseShort(), t.advanceWidthMax = n.parseUShort(), t.minLeftSideBearing = n.parseShort(), t.minRightSideBearing = n.parseShort(), t.xMaxExtent = n.parseShort(), t.caretSlopeRise = n.parseShort(), t.caretSlopeRun = n.parseShort(), t.caretOffset = n.parseShort(), n.relativeOffset += 8, t.metricDataFormat = n.parseShort(), t.numberOfHMetrics = n.parseUShort(), t;
}
function Da(e) {
  return new T.Table("hhea", [
    { name: "version", type: "FIXED", value: 65536 },
    { name: "ascender", type: "FWORD", value: 0 },
    { name: "descender", type: "FWORD", value: 0 },
    { name: "lineGap", type: "FWORD", value: 0 },
    { name: "advanceWidthMax", type: "UFWORD", value: 0 },
    { name: "minLeftSideBearing", type: "FWORD", value: 0 },
    { name: "minRightSideBearing", type: "FWORD", value: 0 },
    { name: "xMaxExtent", type: "FWORD", value: 0 },
    { name: "caretSlopeRise", type: "SHORT", value: 1 },
    { name: "caretSlopeRun", type: "SHORT", value: 0 },
    { name: "caretOffset", type: "SHORT", value: 0 },
    { name: "reserved1", type: "SHORT", value: 0 },
    { name: "reserved2", type: "SHORT", value: 0 },
    { name: "reserved3", type: "SHORT", value: 0 },
    { name: "reserved4", type: "SHORT", value: 0 },
    { name: "metricDataFormat", type: "SHORT", value: 0 },
    { name: "numberOfHMetrics", type: "USHORT", value: 0 }
  ], e);
}
var Vt = { parse: Ra, make: Da };
function Aa(e, r, t, n, a) {
  for (var s, i, u = new U.Parser(e, r), o = 0; o < n; o += 1) {
    o < t && (s = u.parseUShort(), i = u.parseShort());
    var l = a.get(o);
    l.advanceWidth = s, l.leftSideBearing = i;
  }
}
function Ia(e, r, t, n, a) {
  e._hmtxTableData = {};
  for (var s, i, u = new U.Parser(r, t), o = 0; o < a; o += 1)
    o < n && (s = u.parseUShort(), i = u.parseShort()), e._hmtxTableData[o] = {
      advanceWidth: s,
      leftSideBearing: i
    };
}
function Ba(e, r, t, n, a, s, i) {
  i.lowMemory ? Ia(e, r, t, n, a) : Aa(r, t, n, a, s);
}
function Ma(e) {
  for (var r = new T.Table("hmtx", []), t = 0; t < e.length; t += 1) {
    var n = e.get(t), a = n.advanceWidth || 0, s = n.leftSideBearing || 0;
    r.fields.push({ name: "advanceWidth_" + t, type: "USHORT", value: a }), r.fields.push({ name: "leftSideBearing_" + t, type: "SHORT", value: s });
  }
  return r;
}
var Xt = { parse: Ba, make: Ma };
function Pa(e) {
  for (var r = new T.Table("ltag", [
    { name: "version", type: "ULONG", value: 1 },
    { name: "flags", type: "ULONG", value: 0 },
    { name: "numTags", type: "ULONG", value: e.length }
  ]), t = "", n = 12 + e.length * 4, a = 0; a < e.length; ++a) {
    var s = t.indexOf(e[a]);
    s < 0 && (s = t.length, t += e[a]), r.fields.push({ name: "offset " + a, type: "USHORT", value: n + s }), r.fields.push({ name: "length " + a, type: "USHORT", value: e[a].length });
  }
  return r.fields.push({ name: "stringPool", type: "CHARARRAY", value: t }), r;
}
function Ga(e, r) {
  var t = new U.Parser(e, r), n = t.parseULong();
  E.argument(n === 1, "Unsupported ltag table version."), t.skip("uLong", 1);
  for (var a = t.parseULong(), s = [], i = 0; i < a; i++) {
    for (var u = "", o = r + t.parseUShort(), l = t.parseUShort(), f = o; f < o + l; ++f)
      u += String.fromCharCode(e.getInt8(f));
    s.push(u);
  }
  return s;
}
var qt = { make: Pa, parse: Ga };
function Na(e, r) {
  var t = {}, n = new U.Parser(e, r);
  return t.version = n.parseVersion(), t.numGlyphs = n.parseUShort(), t.version === 1 && (t.maxPoints = n.parseUShort(), t.maxContours = n.parseUShort(), t.maxCompositePoints = n.parseUShort(), t.maxCompositeContours = n.parseUShort(), t.maxZones = n.parseUShort(), t.maxTwilightPoints = n.parseUShort(), t.maxStorage = n.parseUShort(), t.maxFunctionDefs = n.parseUShort(), t.maxInstructionDefs = n.parseUShort(), t.maxStackElements = n.parseUShort(), t.maxSizeOfInstructions = n.parseUShort(), t.maxComponentElements = n.parseUShort(), t.maxComponentDepth = n.parseUShort()), t;
}
function Ha(e) {
  return new T.Table("maxp", [
    { name: "version", type: "FIXED", value: 20480 },
    { name: "numGlyphs", type: "USHORT", value: e }
  ]);
}
var Yt = { parse: Na, make: Ha }, Zt = [
  "copyright",
  // 0
  "fontFamily",
  // 1
  "fontSubfamily",
  // 2
  "uniqueID",
  // 3
  "fullName",
  // 4
  "version",
  // 5
  "postScriptName",
  // 6
  "trademark",
  // 7
  "manufacturer",
  // 8
  "designer",
  // 9
  "description",
  // 10
  "manufacturerURL",
  // 11
  "designerURL",
  // 12
  "license",
  // 13
  "licenseURL",
  // 14
  "reserved",
  // 15
  "preferredFamily",
  // 16
  "preferredSubfamily",
  // 17
  "compatibleFullName",
  // 18
  "sampleText",
  // 19
  "postScriptFindFontName",
  // 20
  "wwsFamily",
  // 21
  "wwsSubfamily"
  // 22
], Qt = {
  0: "en",
  1: "fr",
  2: "de",
  3: "it",
  4: "nl",
  5: "sv",
  6: "es",
  7: "da",
  8: "pt",
  9: "no",
  10: "he",
  11: "ja",
  12: "ar",
  13: "fi",
  14: "el",
  15: "is",
  16: "mt",
  17: "tr",
  18: "hr",
  19: "zh-Hant",
  20: "ur",
  21: "hi",
  22: "th",
  23: "ko",
  24: "lt",
  25: "pl",
  26: "hu",
  27: "es",
  28: "lv",
  29: "se",
  30: "fo",
  31: "fa",
  32: "ru",
  33: "zh",
  34: "nl-BE",
  35: "ga",
  36: "sq",
  37: "ro",
  38: "cz",
  39: "sk",
  40: "si",
  41: "yi",
  42: "sr",
  43: "mk",
  44: "bg",
  45: "uk",
  46: "be",
  47: "uz",
  48: "kk",
  49: "az-Cyrl",
  50: "az-Arab",
  51: "hy",
  52: "ka",
  53: "mo",
  54: "ky",
  55: "tg",
  56: "tk",
  57: "mn-CN",
  58: "mn",
  59: "ps",
  60: "ks",
  61: "ku",
  62: "sd",
  63: "bo",
  64: "ne",
  65: "sa",
  66: "mr",
  67: "bn",
  68: "as",
  69: "gu",
  70: "pa",
  71: "or",
  72: "ml",
  73: "kn",
  74: "ta",
  75: "te",
  76: "si",
  77: "my",
  78: "km",
  79: "lo",
  80: "vi",
  81: "id",
  82: "tl",
  83: "ms",
  84: "ms-Arab",
  85: "am",
  86: "ti",
  87: "om",
  88: "so",
  89: "sw",
  90: "rw",
  91: "rn",
  92: "ny",
  93: "mg",
  94: "eo",
  128: "cy",
  129: "eu",
  130: "ca",
  131: "la",
  132: "qu",
  133: "gn",
  134: "ay",
  135: "tt",
  136: "ug",
  137: "dz",
  138: "jv",
  139: "su",
  140: "gl",
  141: "af",
  142: "br",
  143: "iu",
  144: "gd",
  145: "gv",
  146: "ga",
  147: "to",
  148: "el-polyton",
  149: "kl",
  150: "az",
  151: "nn"
}, za = {
  0: 0,
  // langEnglish → smRoman
  1: 0,
  // langFrench → smRoman
  2: 0,
  // langGerman → smRoman
  3: 0,
  // langItalian → smRoman
  4: 0,
  // langDutch → smRoman
  5: 0,
  // langSwedish → smRoman
  6: 0,
  // langSpanish → smRoman
  7: 0,
  // langDanish → smRoman
  8: 0,
  // langPortuguese → smRoman
  9: 0,
  // langNorwegian → smRoman
  10: 5,
  // langHebrew → smHebrew
  11: 1,
  // langJapanese → smJapanese
  12: 4,
  // langArabic → smArabic
  13: 0,
  // langFinnish → smRoman
  14: 6,
  // langGreek → smGreek
  15: 0,
  // langIcelandic → smRoman (modified)
  16: 0,
  // langMaltese → smRoman
  17: 0,
  // langTurkish → smRoman (modified)
  18: 0,
  // langCroatian → smRoman (modified)
  19: 2,
  // langTradChinese → smTradChinese
  20: 4,
  // langUrdu → smArabic
  21: 9,
  // langHindi → smDevanagari
  22: 21,
  // langThai → smThai
  23: 3,
  // langKorean → smKorean
  24: 29,
  // langLithuanian → smCentralEuroRoman
  25: 29,
  // langPolish → smCentralEuroRoman
  26: 29,
  // langHungarian → smCentralEuroRoman
  27: 29,
  // langEstonian → smCentralEuroRoman
  28: 29,
  // langLatvian → smCentralEuroRoman
  29: 0,
  // langSami → smRoman
  30: 0,
  // langFaroese → smRoman (modified)
  31: 4,
  // langFarsi → smArabic (modified)
  32: 7,
  // langRussian → smCyrillic
  33: 25,
  // langSimpChinese → smSimpChinese
  34: 0,
  // langFlemish → smRoman
  35: 0,
  // langIrishGaelic → smRoman (modified)
  36: 0,
  // langAlbanian → smRoman
  37: 0,
  // langRomanian → smRoman (modified)
  38: 29,
  // langCzech → smCentralEuroRoman
  39: 29,
  // langSlovak → smCentralEuroRoman
  40: 0,
  // langSlovenian → smRoman (modified)
  41: 5,
  // langYiddish → smHebrew
  42: 7,
  // langSerbian → smCyrillic
  43: 7,
  // langMacedonian → smCyrillic
  44: 7,
  // langBulgarian → smCyrillic
  45: 7,
  // langUkrainian → smCyrillic (modified)
  46: 7,
  // langByelorussian → smCyrillic
  47: 7,
  // langUzbek → smCyrillic
  48: 7,
  // langKazakh → smCyrillic
  49: 7,
  // langAzerbaijani → smCyrillic
  50: 4,
  // langAzerbaijanAr → smArabic
  51: 24,
  // langArmenian → smArmenian
  52: 23,
  // langGeorgian → smGeorgian
  53: 7,
  // langMoldavian → smCyrillic
  54: 7,
  // langKirghiz → smCyrillic
  55: 7,
  // langTajiki → smCyrillic
  56: 7,
  // langTurkmen → smCyrillic
  57: 27,
  // langMongolian → smMongolian
  58: 7,
  // langMongolianCyr → smCyrillic
  59: 4,
  // langPashto → smArabic
  60: 4,
  // langKurdish → smArabic
  61: 4,
  // langKashmiri → smArabic
  62: 4,
  // langSindhi → smArabic
  63: 26,
  // langTibetan → smTibetan
  64: 9,
  // langNepali → smDevanagari
  65: 9,
  // langSanskrit → smDevanagari
  66: 9,
  // langMarathi → smDevanagari
  67: 13,
  // langBengali → smBengali
  68: 13,
  // langAssamese → smBengali
  69: 11,
  // langGujarati → smGujarati
  70: 10,
  // langPunjabi → smGurmukhi
  71: 12,
  // langOriya → smOriya
  72: 17,
  // langMalayalam → smMalayalam
  73: 16,
  // langKannada → smKannada
  74: 14,
  // langTamil → smTamil
  75: 15,
  // langTelugu → smTelugu
  76: 18,
  // langSinhalese → smSinhalese
  77: 19,
  // langBurmese → smBurmese
  78: 20,
  // langKhmer → smKhmer
  79: 22,
  // langLao → smLao
  80: 30,
  // langVietnamese → smVietnamese
  81: 0,
  // langIndonesian → smRoman
  82: 0,
  // langTagalog → smRoman
  83: 0,
  // langMalayRoman → smRoman
  84: 4,
  // langMalayArabic → smArabic
  85: 28,
  // langAmharic → smEthiopic
  86: 28,
  // langTigrinya → smEthiopic
  87: 28,
  // langOromo → smEthiopic
  88: 0,
  // langSomali → smRoman
  89: 0,
  // langSwahili → smRoman
  90: 0,
  // langKinyarwanda → smRoman
  91: 0,
  // langRundi → smRoman
  92: 0,
  // langNyanja → smRoman
  93: 0,
  // langMalagasy → smRoman
  94: 0,
  // langEsperanto → smRoman
  128: 0,
  // langWelsh → smRoman (modified)
  129: 0,
  // langBasque → smRoman
  130: 0,
  // langCatalan → smRoman
  131: 0,
  // langLatin → smRoman
  132: 0,
  // langQuechua → smRoman
  133: 0,
  // langGuarani → smRoman
  134: 0,
  // langAymara → smRoman
  135: 7,
  // langTatar → smCyrillic
  136: 4,
  // langUighur → smArabic
  137: 26,
  // langDzongkha → smTibetan
  138: 0,
  // langJavaneseRom → smRoman
  139: 0,
  // langSundaneseRom → smRoman
  140: 0,
  // langGalician → smRoman
  141: 0,
  // langAfrikaans → smRoman
  142: 0,
  // langBreton → smRoman (modified)
  143: 28,
  // langInuktitut → smEthiopic (modified)
  144: 0,
  // langScottishGaelic → smRoman (modified)
  145: 0,
  // langManxGaelic → smRoman (modified)
  146: 0,
  // langIrishGaelicScript → smRoman (modified)
  147: 0,
  // langTongan → smRoman
  148: 6,
  // langGreekAncient → smRoman
  149: 0,
  // langGreenlandic → smRoman
  150: 0,
  // langAzerbaijanRoman → smRoman
  151: 0
  // langNynorsk → smRoman
}, Kt = {
  1078: "af",
  1052: "sq",
  1156: "gsw",
  1118: "am",
  5121: "ar-DZ",
  15361: "ar-BH",
  3073: "ar",
  2049: "ar-IQ",
  11265: "ar-JO",
  13313: "ar-KW",
  12289: "ar-LB",
  4097: "ar-LY",
  6145: "ary",
  8193: "ar-OM",
  16385: "ar-QA",
  1025: "ar-SA",
  10241: "ar-SY",
  7169: "aeb",
  14337: "ar-AE",
  9217: "ar-YE",
  1067: "hy",
  1101: "as",
  2092: "az-Cyrl",
  1068: "az",
  1133: "ba",
  1069: "eu",
  1059: "be",
  2117: "bn",
  1093: "bn-IN",
  8218: "bs-Cyrl",
  5146: "bs",
  1150: "br",
  1026: "bg",
  1027: "ca",
  3076: "zh-HK",
  5124: "zh-MO",
  2052: "zh",
  4100: "zh-SG",
  1028: "zh-TW",
  1155: "co",
  1050: "hr",
  4122: "hr-BA",
  1029: "cs",
  1030: "da",
  1164: "prs",
  1125: "dv",
  2067: "nl-BE",
  1043: "nl",
  3081: "en-AU",
  10249: "en-BZ",
  4105: "en-CA",
  9225: "en-029",
  16393: "en-IN",
  6153: "en-IE",
  8201: "en-JM",
  17417: "en-MY",
  5129: "en-NZ",
  13321: "en-PH",
  18441: "en-SG",
  7177: "en-ZA",
  11273: "en-TT",
  2057: "en-GB",
  1033: "en",
  12297: "en-ZW",
  1061: "et",
  1080: "fo",
  1124: "fil",
  1035: "fi",
  2060: "fr-BE",
  3084: "fr-CA",
  1036: "fr",
  5132: "fr-LU",
  6156: "fr-MC",
  4108: "fr-CH",
  1122: "fy",
  1110: "gl",
  1079: "ka",
  3079: "de-AT",
  1031: "de",
  5127: "de-LI",
  4103: "de-LU",
  2055: "de-CH",
  1032: "el",
  1135: "kl",
  1095: "gu",
  1128: "ha",
  1037: "he",
  1081: "hi",
  1038: "hu",
  1039: "is",
  1136: "ig",
  1057: "id",
  1117: "iu",
  2141: "iu-Latn",
  2108: "ga",
  1076: "xh",
  1077: "zu",
  1040: "it",
  2064: "it-CH",
  1041: "ja",
  1099: "kn",
  1087: "kk",
  1107: "km",
  1158: "quc",
  1159: "rw",
  1089: "sw",
  1111: "kok",
  1042: "ko",
  1088: "ky",
  1108: "lo",
  1062: "lv",
  1063: "lt",
  2094: "dsb",
  1134: "lb",
  1071: "mk",
  2110: "ms-BN",
  1086: "ms",
  1100: "ml",
  1082: "mt",
  1153: "mi",
  1146: "arn",
  1102: "mr",
  1148: "moh",
  1104: "mn",
  2128: "mn-CN",
  1121: "ne",
  1044: "nb",
  2068: "nn",
  1154: "oc",
  1096: "or",
  1123: "ps",
  1045: "pl",
  1046: "pt",
  2070: "pt-PT",
  1094: "pa",
  1131: "qu-BO",
  2155: "qu-EC",
  3179: "qu",
  1048: "ro",
  1047: "rm",
  1049: "ru",
  9275: "smn",
  4155: "smj-NO",
  5179: "smj",
  3131: "se-FI",
  1083: "se",
  2107: "se-SE",
  8251: "sms",
  6203: "sma-NO",
  7227: "sms",
  1103: "sa",
  7194: "sr-Cyrl-BA",
  3098: "sr",
  6170: "sr-Latn-BA",
  2074: "sr-Latn",
  1132: "nso",
  1074: "tn",
  1115: "si",
  1051: "sk",
  1060: "sl",
  11274: "es-AR",
  16394: "es-BO",
  13322: "es-CL",
  9226: "es-CO",
  5130: "es-CR",
  7178: "es-DO",
  12298: "es-EC",
  17418: "es-SV",
  4106: "es-GT",
  18442: "es-HN",
  2058: "es-MX",
  19466: "es-NI",
  6154: "es-PA",
  15370: "es-PY",
  10250: "es-PE",
  20490: "es-PR",
  // Microsoft has defined two different language codes for
  // “Spanish with modern sorting” and “Spanish with traditional
  // sorting”. This makes sense for collation APIs, and it would be
  // possible to express this in BCP 47 language tags via Unicode
  // extensions (eg., es-u-co-trad is Spanish with traditional
  // sorting). However, for storing names in fonts, the distinction
  // does not make sense, so we give “es” in both cases.
  3082: "es",
  1034: "es",
  21514: "es-US",
  14346: "es-UY",
  8202: "es-VE",
  2077: "sv-FI",
  1053: "sv",
  1114: "syr",
  1064: "tg",
  2143: "tzm",
  1097: "ta",
  1092: "tt",
  1098: "te",
  1054: "th",
  1105: "bo",
  1055: "tr",
  1090: "tk",
  1152: "ug",
  1058: "uk",
  1070: "hsb",
  1056: "ur",
  2115: "uz-Cyrl",
  1091: "uz",
  1066: "vi",
  1106: "cy",
  1160: "wo",
  1157: "sah",
  1144: "ii",
  1130: "yo"
};
function Wa(e, r, t) {
  switch (e) {
    case 0:
      if (r === 65535)
        return "und";
      if (t)
        return t[r];
      break;
    case 1:
      return Qt[r];
    case 3:
      return Kt[r];
  }
}
var yr = "utf-16", _a = {
  0: "macintosh",
  // smRoman
  1: "x-mac-japanese",
  // smJapanese
  2: "x-mac-chinesetrad",
  // smTradChinese
  3: "x-mac-korean",
  // smKorean
  6: "x-mac-greek",
  // smGreek
  7: "x-mac-cyrillic",
  // smCyrillic
  9: "x-mac-devanagai",
  // smDevanagari
  10: "x-mac-gurmukhi",
  // smGurmukhi
  11: "x-mac-gujarati",
  // smGujarati
  12: "x-mac-oriya",
  // smOriya
  13: "x-mac-bengali",
  // smBengali
  14: "x-mac-tamil",
  // smTamil
  15: "x-mac-telugu",
  // smTelugu
  16: "x-mac-kannada",
  // smKannada
  17: "x-mac-malayalam",
  // smMalayalam
  18: "x-mac-sinhalese",
  // smSinhalese
  19: "x-mac-burmese",
  // smBurmese
  20: "x-mac-khmer",
  // smKhmer
  21: "x-mac-thai",
  // smThai
  22: "x-mac-lao",
  // smLao
  23: "x-mac-georgian",
  // smGeorgian
  24: "x-mac-armenian",
  // smArmenian
  25: "x-mac-chinesesimp",
  // smSimpChinese
  26: "x-mac-tibetan",
  // smTibetan
  27: "x-mac-mongolian",
  // smMongolian
  28: "x-mac-ethiopic",
  // smEthiopic
  29: "x-mac-ce",
  // smCentralEuroRoman
  30: "x-mac-vietnamese",
  // smVietnamese
  31: "x-mac-extarabic"
  // smExtArabic
}, Va = {
  15: "x-mac-icelandic",
  // langIcelandic
  17: "x-mac-turkish",
  // langTurkish
  18: "x-mac-croatian",
  // langCroatian
  24: "x-mac-ce",
  // langLithuanian
  25: "x-mac-ce",
  // langPolish
  26: "x-mac-ce",
  // langHungarian
  27: "x-mac-ce",
  // langEstonian
  28: "x-mac-ce",
  // langLatvian
  30: "x-mac-icelandic",
  // langFaroese
  37: "x-mac-romanian",
  // langRomanian
  38: "x-mac-ce",
  // langCzech
  39: "x-mac-ce",
  // langSlovak
  40: "x-mac-ce",
  // langSlovenian
  143: "x-mac-inuit",
  // langInuktitut
  146: "x-mac-gaelic"
  // langIrishGaelicScript
};
function Jt(e, r, t) {
  switch (e) {
    case 0:
      return yr;
    case 1:
      return Va[t] || _a[r];
    case 3:
      if (r === 1 || r === 10)
        return yr;
      break;
  }
}
function Xa(e, r, t) {
  for (var n = {}, a = new U.Parser(e, r), s = a.parseUShort(), i = a.parseUShort(), u = a.offset + a.parseUShort(), o = 0; o < i; o++) {
    var l = a.parseUShort(), f = a.parseUShort(), h = a.parseUShort(), p = a.parseUShort(), c = Zt[p] || p, d = a.parseUShort(), b = a.parseUShort(), g = Wa(l, h, t), x = Jt(l, f, h);
    if (x !== void 0 && g !== void 0) {
      var C = void 0;
      if (x === yr ? C = Ue.UTF16(e, u + b, d) : C = Ue.MACSTRING(e, u + b, d, x), C) {
        var S = n[c];
        S === void 0 && (S = n[c] = {}), S[g] = C;
      }
    }
  }
  return s === 1 && a.parseUShort(), n;
}
function ir(e) {
  var r = {};
  for (var t in e)
    r[e[t]] = parseInt(t);
  return r;
}
function Zr(e, r, t, n, a, s) {
  return new T.Record("NameRecord", [
    { name: "platformID", type: "USHORT", value: e },
    { name: "encodingID", type: "USHORT", value: r },
    { name: "languageID", type: "USHORT", value: t },
    { name: "nameID", type: "USHORT", value: n },
    { name: "length", type: "USHORT", value: a },
    { name: "offset", type: "USHORT", value: s }
  ]);
}
function qa(e, r) {
  var t = e.length, n = r.length - t + 1;
  e:
    for (var a = 0; a < n; a++)
      for (; a < n; a++) {
        for (var s = 0; s < t; s++)
          if (r[a + s] !== e[s])
            continue e;
        return a;
      }
  return -1;
}
function Qr(e, r) {
  var t = qa(e, r);
  if (t < 0) {
    t = r.length;
    for (var n = 0, a = e.length; n < a; ++n)
      r.push(e[n]);
  }
  return t;
}
function Ya(e, r) {
  var t, n = [], a = {}, s = ir(Zt);
  for (var i in e) {
    var u = s[i];
    if (u === void 0 && (u = i), t = parseInt(u), isNaN(t))
      throw new Error('Name table entry "' + i + '" does not exist, see nameTableNames for complete list.');
    a[t] = e[i], n.push(t);
  }
  for (var o = ir(Qt), l = ir(Kt), f = [], h = [], p = 0; p < n.length; p++) {
    t = n[p];
    var c = a[t];
    for (var d in c) {
      var b = c[d], g = 1, x = o[d], C = za[x], S = Jt(g, C, x), L = y.MACSTRING(b, S);
      L === void 0 && (g = 0, x = r.indexOf(d), x < 0 && (x = r.length, r.push(d)), C = 4, L = y.UTF16(b));
      var O = Qr(L, h);
      f.push(Zr(
        g,
        C,
        x,
        t,
        L.length,
        O
      ));
      var R = l[d];
      if (R !== void 0) {
        var k = y.UTF16(b), m = Qr(k, h);
        f.push(Zr(
          3,
          1,
          R,
          t,
          k.length,
          m
        ));
      }
    }
  }
  f.sort(function(z, K) {
    return z.platformID - K.platformID || z.encodingID - K.encodingID || z.languageID - K.languageID || z.nameID - K.nameID;
  });
  for (var M = new T.Table("name", [
    { name: "format", type: "USHORT", value: 0 },
    { name: "count", type: "USHORT", value: f.length },
    { name: "stringOffset", type: "USHORT", value: 6 + f.length * 12 }
  ]), W = 0; W < f.length; W++)
    M.fields.push({ name: "record_" + W, type: "RECORD", value: f[W] });
  return M.fields.push({ name: "strings", type: "LITERAL", value: h }), M;
}
var jt = { parse: Xa, make: Ya }, br = [
  { begin: 0, end: 127 },
  // Basic Latin
  { begin: 128, end: 255 },
  // Latin-1 Supplement
  { begin: 256, end: 383 },
  // Latin Extended-A
  { begin: 384, end: 591 },
  // Latin Extended-B
  { begin: 592, end: 687 },
  // IPA Extensions
  { begin: 688, end: 767 },
  // Spacing Modifier Letters
  { begin: 768, end: 879 },
  // Combining Diacritical Marks
  { begin: 880, end: 1023 },
  // Greek and Coptic
  { begin: 11392, end: 11519 },
  // Coptic
  { begin: 1024, end: 1279 },
  // Cyrillic
  { begin: 1328, end: 1423 },
  // Armenian
  { begin: 1424, end: 1535 },
  // Hebrew
  { begin: 42240, end: 42559 },
  // Vai
  { begin: 1536, end: 1791 },
  // Arabic
  { begin: 1984, end: 2047 },
  // NKo
  { begin: 2304, end: 2431 },
  // Devanagari
  { begin: 2432, end: 2559 },
  // Bengali
  { begin: 2560, end: 2687 },
  // Gurmukhi
  { begin: 2688, end: 2815 },
  // Gujarati
  { begin: 2816, end: 2943 },
  // Oriya
  { begin: 2944, end: 3071 },
  // Tamil
  { begin: 3072, end: 3199 },
  // Telugu
  { begin: 3200, end: 3327 },
  // Kannada
  { begin: 3328, end: 3455 },
  // Malayalam
  { begin: 3584, end: 3711 },
  // Thai
  { begin: 3712, end: 3839 },
  // Lao
  { begin: 4256, end: 4351 },
  // Georgian
  { begin: 6912, end: 7039 },
  // Balinese
  { begin: 4352, end: 4607 },
  // Hangul Jamo
  { begin: 7680, end: 7935 },
  // Latin Extended Additional
  { begin: 7936, end: 8191 },
  // Greek Extended
  { begin: 8192, end: 8303 },
  // General Punctuation
  { begin: 8304, end: 8351 },
  // Superscripts And Subscripts
  { begin: 8352, end: 8399 },
  // Currency Symbol
  { begin: 8400, end: 8447 },
  // Combining Diacritical Marks For Symbols
  { begin: 8448, end: 8527 },
  // Letterlike Symbols
  { begin: 8528, end: 8591 },
  // Number Forms
  { begin: 8592, end: 8703 },
  // Arrows
  { begin: 8704, end: 8959 },
  // Mathematical Operators
  { begin: 8960, end: 9215 },
  // Miscellaneous Technical
  { begin: 9216, end: 9279 },
  // Control Pictures
  { begin: 9280, end: 9311 },
  // Optical Character Recognition
  { begin: 9312, end: 9471 },
  // Enclosed Alphanumerics
  { begin: 9472, end: 9599 },
  // Box Drawing
  { begin: 9600, end: 9631 },
  // Block Elements
  { begin: 9632, end: 9727 },
  // Geometric Shapes
  { begin: 9728, end: 9983 },
  // Miscellaneous Symbols
  { begin: 9984, end: 10175 },
  // Dingbats
  { begin: 12288, end: 12351 },
  // CJK Symbols And Punctuation
  { begin: 12352, end: 12447 },
  // Hiragana
  { begin: 12448, end: 12543 },
  // Katakana
  { begin: 12544, end: 12591 },
  // Bopomofo
  { begin: 12592, end: 12687 },
  // Hangul Compatibility Jamo
  { begin: 43072, end: 43135 },
  // Phags-pa
  { begin: 12800, end: 13055 },
  // Enclosed CJK Letters And Months
  { begin: 13056, end: 13311 },
  // CJK Compatibility
  { begin: 44032, end: 55215 },
  // Hangul Syllables
  { begin: 55296, end: 57343 },
  // Non-Plane 0 *
  { begin: 67840, end: 67871 },
  // Phoenicia
  { begin: 19968, end: 40959 },
  // CJK Unified Ideographs
  { begin: 57344, end: 63743 },
  // Private Use Area (plane 0)
  { begin: 12736, end: 12783 },
  // CJK Strokes
  { begin: 64256, end: 64335 },
  // Alphabetic Presentation Forms
  { begin: 64336, end: 65023 },
  // Arabic Presentation Forms-A
  { begin: 65056, end: 65071 },
  // Combining Half Marks
  { begin: 65040, end: 65055 },
  // Vertical Forms
  { begin: 65104, end: 65135 },
  // Small Form Variants
  { begin: 65136, end: 65279 },
  // Arabic Presentation Forms-B
  { begin: 65280, end: 65519 },
  // Halfwidth And Fullwidth Forms
  { begin: 65520, end: 65535 },
  // Specials
  { begin: 3840, end: 4095 },
  // Tibetan
  { begin: 1792, end: 1871 },
  // Syriac
  { begin: 1920, end: 1983 },
  // Thaana
  { begin: 3456, end: 3583 },
  // Sinhala
  { begin: 4096, end: 4255 },
  // Myanmar
  { begin: 4608, end: 4991 },
  // Ethiopic
  { begin: 5024, end: 5119 },
  // Cherokee
  { begin: 5120, end: 5759 },
  // Unified Canadian Aboriginal Syllabics
  { begin: 5760, end: 5791 },
  // Ogham
  { begin: 5792, end: 5887 },
  // Runic
  { begin: 6016, end: 6143 },
  // Khmer
  { begin: 6144, end: 6319 },
  // Mongolian
  { begin: 10240, end: 10495 },
  // Braille Patterns
  { begin: 40960, end: 42127 },
  // Yi Syllables
  { begin: 5888, end: 5919 },
  // Tagalog
  { begin: 66304, end: 66351 },
  // Old Italic
  { begin: 66352, end: 66383 },
  // Gothic
  { begin: 66560, end: 66639 },
  // Deseret
  { begin: 118784, end: 119039 },
  // Byzantine Musical Symbols
  { begin: 119808, end: 120831 },
  // Mathematical Alphanumeric Symbols
  { begin: 1044480, end: 1048573 },
  // Private Use (plane 15)
  { begin: 65024, end: 65039 },
  // Variation Selectors
  { begin: 917504, end: 917631 },
  // Tags
  { begin: 6400, end: 6479 },
  // Limbu
  { begin: 6480, end: 6527 },
  // Tai Le
  { begin: 6528, end: 6623 },
  // New Tai Lue
  { begin: 6656, end: 6687 },
  // Buginese
  { begin: 11264, end: 11359 },
  // Glagolitic
  { begin: 11568, end: 11647 },
  // Tifinagh
  { begin: 19904, end: 19967 },
  // Yijing Hexagram Symbols
  { begin: 43008, end: 43055 },
  // Syloti Nagri
  { begin: 65536, end: 65663 },
  // Linear B Syllabary
  { begin: 65856, end: 65935 },
  // Ancient Greek Numbers
  { begin: 66432, end: 66463 },
  // Ugaritic
  { begin: 66464, end: 66527 },
  // Old Persian
  { begin: 66640, end: 66687 },
  // Shavian
  { begin: 66688, end: 66735 },
  // Osmanya
  { begin: 67584, end: 67647 },
  // Cypriot Syllabary
  { begin: 68096, end: 68191 },
  // Kharoshthi
  { begin: 119552, end: 119647 },
  // Tai Xuan Jing Symbols
  { begin: 73728, end: 74751 },
  // Cuneiform
  { begin: 119648, end: 119679 },
  // Counting Rod Numerals
  { begin: 7040, end: 7103 },
  // Sundanese
  { begin: 7168, end: 7247 },
  // Lepcha
  { begin: 7248, end: 7295 },
  // Ol Chiki
  { begin: 43136, end: 43231 },
  // Saurashtra
  { begin: 43264, end: 43311 },
  // Kayah Li
  { begin: 43312, end: 43359 },
  // Rejang
  { begin: 43520, end: 43615 },
  // Cham
  { begin: 65936, end: 65999 },
  // Ancient Symbols
  { begin: 66e3, end: 66047 },
  // Phaistos Disc
  { begin: 66208, end: 66271 },
  // Carian
  { begin: 127024, end: 127135 }
  // Domino Tiles
];
function Za(e) {
  for (var r = 0; r < br.length; r += 1) {
    var t = br[r];
    if (e >= t.begin && e < t.end)
      return r;
  }
  return -1;
}
function Qa(e, r) {
  var t = {}, n = new U.Parser(e, r);
  t.version = n.parseUShort(), t.xAvgCharWidth = n.parseShort(), t.usWeightClass = n.parseUShort(), t.usWidthClass = n.parseUShort(), t.fsType = n.parseUShort(), t.ySubscriptXSize = n.parseShort(), t.ySubscriptYSize = n.parseShort(), t.ySubscriptXOffset = n.parseShort(), t.ySubscriptYOffset = n.parseShort(), t.ySuperscriptXSize = n.parseShort(), t.ySuperscriptYSize = n.parseShort(), t.ySuperscriptXOffset = n.parseShort(), t.ySuperscriptYOffset = n.parseShort(), t.yStrikeoutSize = n.parseShort(), t.yStrikeoutPosition = n.parseShort(), t.sFamilyClass = n.parseShort(), t.panose = [];
  for (var a = 0; a < 10; a++)
    t.panose[a] = n.parseByte();
  return t.ulUnicodeRange1 = n.parseULong(), t.ulUnicodeRange2 = n.parseULong(), t.ulUnicodeRange3 = n.parseULong(), t.ulUnicodeRange4 = n.parseULong(), t.achVendID = String.fromCharCode(n.parseByte(), n.parseByte(), n.parseByte(), n.parseByte()), t.fsSelection = n.parseUShort(), t.usFirstCharIndex = n.parseUShort(), t.usLastCharIndex = n.parseUShort(), t.sTypoAscender = n.parseShort(), t.sTypoDescender = n.parseShort(), t.sTypoLineGap = n.parseShort(), t.usWinAscent = n.parseUShort(), t.usWinDescent = n.parseUShort(), t.version >= 1 && (t.ulCodePageRange1 = n.parseULong(), t.ulCodePageRange2 = n.parseULong()), t.version >= 2 && (t.sxHeight = n.parseShort(), t.sCapHeight = n.parseShort(), t.usDefaultChar = n.parseUShort(), t.usBreakChar = n.parseUShort(), t.usMaxContent = n.parseUShort()), t;
}
function Ka(e) {
  return new T.Table("OS/2", [
    { name: "version", type: "USHORT", value: 3 },
    { name: "xAvgCharWidth", type: "SHORT", value: 0 },
    { name: "usWeightClass", type: "USHORT", value: 0 },
    { name: "usWidthClass", type: "USHORT", value: 0 },
    { name: "fsType", type: "USHORT", value: 0 },
    { name: "ySubscriptXSize", type: "SHORT", value: 650 },
    { name: "ySubscriptYSize", type: "SHORT", value: 699 },
    { name: "ySubscriptXOffset", type: "SHORT", value: 0 },
    { name: "ySubscriptYOffset", type: "SHORT", value: 140 },
    { name: "ySuperscriptXSize", type: "SHORT", value: 650 },
    { name: "ySuperscriptYSize", type: "SHORT", value: 699 },
    { name: "ySuperscriptXOffset", type: "SHORT", value: 0 },
    { name: "ySuperscriptYOffset", type: "SHORT", value: 479 },
    { name: "yStrikeoutSize", type: "SHORT", value: 49 },
    { name: "yStrikeoutPosition", type: "SHORT", value: 258 },
    { name: "sFamilyClass", type: "SHORT", value: 0 },
    { name: "bFamilyType", type: "BYTE", value: 0 },
    { name: "bSerifStyle", type: "BYTE", value: 0 },
    { name: "bWeight", type: "BYTE", value: 0 },
    { name: "bProportion", type: "BYTE", value: 0 },
    { name: "bContrast", type: "BYTE", value: 0 },
    { name: "bStrokeVariation", type: "BYTE", value: 0 },
    { name: "bArmStyle", type: "BYTE", value: 0 },
    { name: "bLetterform", type: "BYTE", value: 0 },
    { name: "bMidline", type: "BYTE", value: 0 },
    { name: "bXHeight", type: "BYTE", value: 0 },
    { name: "ulUnicodeRange1", type: "ULONG", value: 0 },
    { name: "ulUnicodeRange2", type: "ULONG", value: 0 },
    { name: "ulUnicodeRange3", type: "ULONG", value: 0 },
    { name: "ulUnicodeRange4", type: "ULONG", value: 0 },
    { name: "achVendID", type: "CHARARRAY", value: "XXXX" },
    { name: "fsSelection", type: "USHORT", value: 0 },
    { name: "usFirstCharIndex", type: "USHORT", value: 0 },
    { name: "usLastCharIndex", type: "USHORT", value: 0 },
    { name: "sTypoAscender", type: "SHORT", value: 0 },
    { name: "sTypoDescender", type: "SHORT", value: 0 },
    { name: "sTypoLineGap", type: "SHORT", value: 0 },
    { name: "usWinAscent", type: "USHORT", value: 0 },
    { name: "usWinDescent", type: "USHORT", value: 0 },
    { name: "ulCodePageRange1", type: "ULONG", value: 0 },
    { name: "ulCodePageRange2", type: "ULONG", value: 0 },
    { name: "sxHeight", type: "SHORT", value: 0 },
    { name: "sCapHeight", type: "SHORT", value: 0 },
    { name: "usDefaultChar", type: "USHORT", value: 0 },
    { name: "usBreakChar", type: "USHORT", value: 0 },
    { name: "usMaxContext", type: "USHORT", value: 0 }
  ], e);
}
var Sr = { parse: Qa, make: Ka, unicodeRanges: br, getUnicodeRange: Za };
function Ja(e, r) {
  var t = {}, n = new U.Parser(e, r);
  switch (t.version = n.parseVersion(), t.italicAngle = n.parseFixed(), t.underlinePosition = n.parseShort(), t.underlineThickness = n.parseShort(), t.isFixedPitch = n.parseULong(), t.minMemType42 = n.parseULong(), t.maxMemType42 = n.parseULong(), t.minMemType1 = n.parseULong(), t.maxMemType1 = n.parseULong(), t.version) {
    case 1:
      t.names = ye.slice();
      break;
    case 2:
      t.numberOfGlyphs = n.parseUShort(), t.glyphNameIndex = new Array(t.numberOfGlyphs);
      for (var a = 0; a < t.numberOfGlyphs; a++)
        t.glyphNameIndex[a] = n.parseUShort();
      t.names = [];
      for (var s = 0; s < t.numberOfGlyphs; s++)
        if (t.glyphNameIndex[s] >= ye.length) {
          var i = n.parseChar();
          t.names.push(n.parseString(i));
        }
      break;
    case 2.5:
      t.numberOfGlyphs = n.parseUShort(), t.offset = new Array(t.numberOfGlyphs);
      for (var u = 0; u < t.numberOfGlyphs; u++)
        t.offset[u] = n.parseChar();
      break;
  }
  return t;
}
function ja() {
  return new T.Table("post", [
    { name: "version", type: "FIXED", value: 196608 },
    { name: "italicAngle", type: "FIXED", value: 0 },
    { name: "underlinePosition", type: "FWORD", value: 0 },
    { name: "underlineThickness", type: "FWORD", value: 0 },
    { name: "isFixedPitch", type: "ULONG", value: 0 },
    { name: "minMemType42", type: "ULONG", value: 0 },
    { name: "maxMemType42", type: "ULONG", value: 0 },
    { name: "minMemType1", type: "ULONG", value: 0 },
    { name: "maxMemType1", type: "ULONG", value: 0 }
  ]);
}
var $t = { parse: Ja, make: ja }, ee = new Array(9);
ee[1] = function() {
  var r = this.offset + this.relativeOffset, t = this.parseUShort();
  if (t === 1)
    return {
      substFormat: 1,
      coverage: this.parsePointer(v.coverage),
      deltaGlyphId: this.parseUShort()
    };
  if (t === 2)
    return {
      substFormat: 2,
      coverage: this.parsePointer(v.coverage),
      substitute: this.parseOffset16List()
    };
  E.assert(!1, "0x" + r.toString(16) + ": lookup type 1 format must be 1 or 2.");
};
ee[2] = function() {
  var r = this.parseUShort();
  return E.argument(r === 1, "GSUB Multiple Substitution Subtable identifier-format must be 1"), {
    substFormat: r,
    coverage: this.parsePointer(v.coverage),
    sequences: this.parseListOfLists()
  };
};
ee[3] = function() {
  var r = this.parseUShort();
  return E.argument(r === 1, "GSUB Alternate Substitution Subtable identifier-format must be 1"), {
    substFormat: r,
    coverage: this.parsePointer(v.coverage),
    alternateSets: this.parseListOfLists()
  };
};
ee[4] = function() {
  var r = this.parseUShort();
  return E.argument(r === 1, "GSUB ligature table identifier-format must be 1"), {
    substFormat: r,
    coverage: this.parsePointer(v.coverage),
    ligatureSets: this.parseListOfLists(function() {
      return {
        ligGlyph: this.parseUShort(),
        components: this.parseUShortList(this.parseUShort() - 1)
      };
    })
  };
};
var Fe = {
  sequenceIndex: v.uShort,
  lookupListIndex: v.uShort
};
ee[5] = function() {
  var r = this.offset + this.relativeOffset, t = this.parseUShort();
  if (t === 1)
    return {
      substFormat: t,
      coverage: this.parsePointer(v.coverage),
      ruleSets: this.parseListOfLists(function() {
        var s = this.parseUShort(), i = this.parseUShort();
        return {
          input: this.parseUShortList(s - 1),
          lookupRecords: this.parseRecordList(i, Fe)
        };
      })
    };
  if (t === 2)
    return {
      substFormat: t,
      coverage: this.parsePointer(v.coverage),
      classDef: this.parsePointer(v.classDef),
      classSets: this.parseListOfLists(function() {
        var s = this.parseUShort(), i = this.parseUShort();
        return {
          classes: this.parseUShortList(s - 1),
          lookupRecords: this.parseRecordList(i, Fe)
        };
      })
    };
  if (t === 3) {
    var n = this.parseUShort(), a = this.parseUShort();
    return {
      substFormat: t,
      coverages: this.parseList(n, v.pointer(v.coverage)),
      lookupRecords: this.parseRecordList(a, Fe)
    };
  }
  E.assert(!1, "0x" + r.toString(16) + ": lookup type 5 format must be 1, 2 or 3.");
};
ee[6] = function() {
  var r = this.offset + this.relativeOffset, t = this.parseUShort();
  if (t === 1)
    return {
      substFormat: 1,
      coverage: this.parsePointer(v.coverage),
      chainRuleSets: this.parseListOfLists(function() {
        return {
          backtrack: this.parseUShortList(),
          input: this.parseUShortList(this.parseShort() - 1),
          lookahead: this.parseUShortList(),
          lookupRecords: this.parseRecordList(Fe)
        };
      })
    };
  if (t === 2)
    return {
      substFormat: 2,
      coverage: this.parsePointer(v.coverage),
      backtrackClassDef: this.parsePointer(v.classDef),
      inputClassDef: this.parsePointer(v.classDef),
      lookaheadClassDef: this.parsePointer(v.classDef),
      chainClassSet: this.parseListOfLists(function() {
        return {
          backtrack: this.parseUShortList(),
          input: this.parseUShortList(this.parseShort() - 1),
          lookahead: this.parseUShortList(),
          lookupRecords: this.parseRecordList(Fe)
        };
      })
    };
  if (t === 3)
    return {
      substFormat: 3,
      backtrackCoverage: this.parseList(v.pointer(v.coverage)),
      inputCoverage: this.parseList(v.pointer(v.coverage)),
      lookaheadCoverage: this.parseList(v.pointer(v.coverage)),
      lookupRecords: this.parseRecordList(Fe)
    };
  E.assert(!1, "0x" + r.toString(16) + ": lookup type 6 format must be 1, 2 or 3.");
};
ee[7] = function() {
  var r = this.parseUShort();
  E.argument(r === 1, "GSUB Extension Substitution subtable identifier-format must be 1");
  var t = this.parseUShort(), n = new v(this.data, this.offset + this.parseULong());
  return {
    substFormat: 1,
    lookupType: t,
    extension: ee[t].call(n)
  };
};
ee[8] = function() {
  var r = this.parseUShort();
  return E.argument(r === 1, "GSUB Reverse Chaining Contextual Single Substitution Subtable identifier-format must be 1"), {
    substFormat: r,
    coverage: this.parsePointer(v.coverage),
    backtrackCoverage: this.parseList(v.pointer(v.coverage)),
    lookaheadCoverage: this.parseList(v.pointer(v.coverage)),
    substitutes: this.parseUShortList()
  };
};
function $a(e, r) {
  r = r || 0;
  var t = new v(e, r), n = t.parseVersion(1);
  return E.argument(n === 1 || n === 1.1, "Unsupported GSUB table version."), n === 1 ? {
    version: n,
    scripts: t.parseScriptList(),
    features: t.parseFeatureList(),
    lookups: t.parseLookupList(ee)
  } : {
    version: n,
    scripts: t.parseScriptList(),
    features: t.parseFeatureList(),
    lookups: t.parseLookupList(ee),
    variations: t.parseFeatureVariationsList()
  };
}
var Ce = new Array(9);
Ce[1] = function(r) {
  return r.substFormat === 1 ? new T.Table("substitutionTable", [
    { name: "substFormat", type: "USHORT", value: 1 },
    { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) },
    { name: "deltaGlyphID", type: "USHORT", value: r.deltaGlyphId }
  ]) : new T.Table("substitutionTable", [
    { name: "substFormat", type: "USHORT", value: 2 },
    { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) }
  ].concat(T.ushortList("substitute", r.substitute)));
};
Ce[2] = function(r) {
  return E.assert(r.substFormat === 1, "Lookup type 2 substFormat must be 1."), new T.Table("substitutionTable", [
    { name: "substFormat", type: "USHORT", value: 1 },
    { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) }
  ].concat(T.tableList("seqSet", r.sequences, function(t) {
    return new T.Table("sequenceSetTable", T.ushortList("sequence", t));
  })));
};
Ce[3] = function(r) {
  return E.assert(r.substFormat === 1, "Lookup type 3 substFormat must be 1."), new T.Table("substitutionTable", [
    { name: "substFormat", type: "USHORT", value: 1 },
    { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) }
  ].concat(T.tableList("altSet", r.alternateSets, function(t) {
    return new T.Table("alternateSetTable", T.ushortList("alternate", t));
  })));
};
Ce[4] = function(r) {
  return E.assert(r.substFormat === 1, "Lookup type 4 substFormat must be 1."), new T.Table("substitutionTable", [
    { name: "substFormat", type: "USHORT", value: 1 },
    { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) }
  ].concat(T.tableList("ligSet", r.ligatureSets, function(t) {
    return new T.Table("ligatureSetTable", T.tableList("ligature", t, function(n) {
      return new T.Table(
        "ligatureTable",
        [{ name: "ligGlyph", type: "USHORT", value: n.ligGlyph }].concat(T.ushortList("component", n.components, n.components.length + 1))
      );
    }));
  })));
};
Ce[6] = function(r) {
  if (r.substFormat === 1) {
    var t = new T.Table("chainContextTable", [
      { name: "substFormat", type: "USHORT", value: r.substFormat },
      { name: "coverage", type: "TABLE", value: new T.Coverage(r.coverage) }
    ].concat(T.tableList("chainRuleSet", r.chainRuleSets, function(s) {
      return new T.Table("chainRuleSetTable", T.tableList("chainRule", s, function(i) {
        var u = T.ushortList("backtrackGlyph", i.backtrack, i.backtrack.length).concat(T.ushortList("inputGlyph", i.input, i.input.length + 1)).concat(T.ushortList("lookaheadGlyph", i.lookahead, i.lookahead.length)).concat(T.ushortList("substitution", [], i.lookupRecords.length));
        return i.lookupRecords.forEach(function(o, l) {
          u = u.concat({ name: "sequenceIndex" + l, type: "USHORT", value: o.sequenceIndex }).concat({ name: "lookupListIndex" + l, type: "USHORT", value: o.lookupListIndex });
        }), new T.Table("chainRuleTable", u);
      }));
    })));
    return t;
  } else if (r.substFormat === 2)
    E.assert(!1, "lookup type 6 format 2 is not yet supported.");
  else if (r.substFormat === 3) {
    var n = [
      { name: "substFormat", type: "USHORT", value: r.substFormat }
    ];
    n.push({ name: "backtrackGlyphCount", type: "USHORT", value: r.backtrackCoverage.length }), r.backtrackCoverage.forEach(function(s, i) {
      n.push({ name: "backtrackCoverage" + i, type: "TABLE", value: new T.Coverage(s) });
    }), n.push({ name: "inputGlyphCount", type: "USHORT", value: r.inputCoverage.length }), r.inputCoverage.forEach(function(s, i) {
      n.push({ name: "inputCoverage" + i, type: "TABLE", value: new T.Coverage(s) });
    }), n.push({ name: "lookaheadGlyphCount", type: "USHORT", value: r.lookaheadCoverage.length }), r.lookaheadCoverage.forEach(function(s, i) {
      n.push({ name: "lookaheadCoverage" + i, type: "TABLE", value: new T.Coverage(s) });
    }), n.push({ name: "substitutionCount", type: "USHORT", value: r.lookupRecords.length }), r.lookupRecords.forEach(function(s, i) {
      n = n.concat({ name: "sequenceIndex" + i, type: "USHORT", value: s.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: s.lookupListIndex });
    });
    var a = new T.Table("chainContextTable", n);
    return a;
  }
  E.assert(!1, "lookup type 6 format must be 1, 2 or 3.");
};
function es(e) {
  return new T.Table("GSUB", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "scripts", type: "TABLE", value: new T.ScriptList(e.scripts) },
    { name: "features", type: "TABLE", value: new T.FeatureList(e.features) },
    { name: "lookups", type: "TABLE", value: new T.LookupList(e.lookups, Ce) }
  ]);
}
var en = { parse: $a, make: es };
function rs(e, r) {
  var t = new U.Parser(e, r), n = t.parseULong();
  E.argument(n === 1, "Unsupported META table version."), t.parseULong(), t.parseULong();
  for (var a = t.parseULong(), s = {}, i = 0; i < a; i++) {
    var u = t.parseTag(), o = t.parseULong(), l = t.parseULong(), f = Ue.UTF8(e, r + o, l);
    s[u] = f;
  }
  return s;
}
function ts(e) {
  var r = Object.keys(e).length, t = "", n = 16 + r * 12, a = new T.Table("meta", [
    { name: "version", type: "ULONG", value: 1 },
    { name: "flags", type: "ULONG", value: 0 },
    { name: "offset", type: "ULONG", value: n },
    { name: "numTags", type: "ULONG", value: r }
  ]);
  for (var s in e) {
    var i = t.length;
    t += e[s], a.fields.push({ name: "tag " + s, type: "TAG", value: s }), a.fields.push({ name: "offset " + s, type: "ULONG", value: n + i }), a.fields.push({ name: "length " + s, type: "ULONG", value: e[s].length });
  }
  return a.fields.push({ name: "stringPool", type: "CHARARRAY", value: t }), a;
}
var rn = { parse: rs, make: ts };
function Kr(e) {
  return Math.log(e) / Math.log(2) | 0;
}
function wr(e) {
  for (; e.length % 4 !== 0; )
    e.push(0);
  for (var r = 0, t = 0; t < e.length; t += 4)
    r += (e[t] << 24) + (e[t + 1] << 16) + (e[t + 2] << 8) + e[t + 3];
  return r %= Math.pow(2, 32), r;
}
function Jr(e, r, t, n) {
  return new T.Record("Table Record", [
    { name: "tag", type: "TAG", value: e !== void 0 ? e : "" },
    { name: "checkSum", type: "ULONG", value: r !== void 0 ? r : 0 },
    { name: "offset", type: "ULONG", value: t !== void 0 ? t : 0 },
    { name: "length", type: "ULONG", value: n !== void 0 ? n : 0 }
  ]);
}
function tn(e) {
  var r = new T.Table("sfnt", [
    { name: "version", type: "TAG", value: "OTTO" },
    { name: "numTables", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 }
  ]);
  r.tables = e, r.numTables = e.length;
  var t = Math.pow(2, Kr(r.numTables));
  r.searchRange = 16 * t, r.entrySelector = Kr(t), r.rangeShift = r.numTables * 16 - r.searchRange;
  for (var n = [], a = [], s = r.sizeOf() + Jr().sizeOf() * r.numTables; s % 4 !== 0; )
    s += 1, a.push({ name: "padding", type: "BYTE", value: 0 });
  for (var i = 0; i < e.length; i += 1) {
    var u = e[i];
    E.argument(u.tableName.length === 4, "Table name" + u.tableName + " is invalid.");
    var o = u.sizeOf(), l = Jr(u.tableName, wr(u.encode()), s, o);
    for (n.push({ name: l.tag + " Table Record", type: "RECORD", value: l }), a.push({ name: u.tableName + " table", type: "RECORD", value: u }), s += o, E.argument(!isNaN(s), "Something went wrong calculating the offset."); s % 4 !== 0; )
      s += 1, a.push({ name: "padding", type: "BYTE", value: 0 });
  }
  return n.sort(function(f, h) {
    return f.value.tag > h.value.tag ? 1 : -1;
  }), r.fields = r.fields.concat(n), r.fields = r.fields.concat(a), r;
}
function jr(e, r, t) {
  for (var n = 0; n < r.length; n += 1) {
    var a = e.charToGlyphIndex(r[n]);
    if (a > 0) {
      var s = e.glyphs.get(a);
      return s.getMetrics();
    }
  }
  return t;
}
function ns(e) {
  for (var r = 0, t = 0; t < e.length; t += 1)
    r += e[t];
  return r / e.length;
}
function as(e) {
  for (var r = [], t = [], n = [], a = [], s = [], i = [], u = [], o, l = 0, f = 0, h = 0, p = 0, c = 0, d = 0; d < e.glyphs.length; d += 1) {
    var b = e.glyphs.get(d), g = b.unicode | 0;
    if (isNaN(b.advanceWidth))
      throw new Error("Glyph " + b.name + " (" + d + "): advanceWidth is not a number.");
    (o > g || o === void 0) && g > 0 && (o = g), l < g && (l = g);
    var x = Sr.getUnicodeRange(g);
    if (x < 32)
      f |= 1 << x;
    else if (x < 64)
      h |= 1 << x - 32;
    else if (x < 96)
      p |= 1 << x - 64;
    else if (x < 123)
      c |= 1 << x - 96;
    else
      throw new Error("Unicode ranges bits > 123 are reserved for internal usage");
    if (b.name !== ".notdef") {
      var C = b.getMetrics();
      r.push(C.xMin), t.push(C.yMin), n.push(C.xMax), a.push(C.yMax), i.push(C.leftSideBearing), u.push(C.rightSideBearing), s.push(b.advanceWidth);
    }
  }
  var S = {
    xMin: Math.min.apply(null, r),
    yMin: Math.min.apply(null, t),
    xMax: Math.max.apply(null, n),
    yMax: Math.max.apply(null, a),
    advanceWidthMax: Math.max.apply(null, s),
    advanceWidthAvg: ns(s),
    minLeftSideBearing: Math.min.apply(null, i),
    maxLeftSideBearing: Math.max.apply(null, i),
    minRightSideBearing: Math.min.apply(null, u)
  };
  S.ascender = e.ascender, S.descender = e.descender;
  var L = _t.make({
    flags: 3,
    // 00000011 (baseline for font at y=0; left sidebearing point at x=0)
    unitsPerEm: e.unitsPerEm,
    xMin: S.xMin,
    yMin: S.yMin,
    xMax: S.xMax,
    yMax: S.yMax,
    lowestRecPPEM: 3,
    createdTimestamp: e.createdTimestamp
  }), O = Vt.make({
    ascender: S.ascender,
    descender: S.descender,
    advanceWidthMax: S.advanceWidthMax,
    minLeftSideBearing: S.minLeftSideBearing,
    minRightSideBearing: S.minRightSideBearing,
    xMaxExtent: S.maxLeftSideBearing + (S.xMax - S.xMin),
    numberOfHMetrics: e.glyphs.length
  }), R = Yt.make(e.glyphs.length), k = Sr.make(Object.assign({
    xAvgCharWidth: Math.round(S.advanceWidthAvg),
    usFirstCharIndex: o,
    usLastCharIndex: l,
    ulUnicodeRange1: f,
    ulUnicodeRange2: h,
    ulUnicodeRange3: p,
    ulUnicodeRange4: c,
    // See http://typophile.com/node/13081 for more info on vertical metrics.
    // We get metrics for typical characters (such as "x" for xHeight).
    // We provide some fallback characters if characters are unavailable: their
    // ordering was chosen experimentally.
    sTypoAscender: S.ascender,
    sTypoDescender: S.descender,
    sTypoLineGap: 0,
    usWinAscent: S.yMax,
    usWinDescent: Math.abs(S.yMin),
    ulCodePageRange1: 1,
    // FIXME: hard-code Latin 1 support for now
    sxHeight: jr(e, "xyvw", { yMax: Math.round(S.ascender / 2) }).yMax,
    sCapHeight: jr(e, "HIKLEFJMNTZBDPRAGOQSUVWXY", S).yMax,
    usDefaultChar: e.hasChar(" ") ? 32 : 0,
    // Use space as the default character, if available.
    usBreakChar: e.hasChar(" ") ? 32 : 0
    // Use space as the break character, if available.
  }, e.tables.os2)), m = Xt.make(e.glyphs), M = Rt.make(e.glyphs), W = e.getEnglishName("fontFamily"), z = e.getEnglishName("fontSubfamily"), K = W + " " + z, Z = e.getEnglishName("postScriptName");
  Z || (Z = W.replace(/\s/g, "") + "-" + z);
  var B = {};
  for (var A in e.names)
    B[A] = e.names[A];
  B.uniqueID || (B.uniqueID = { en: e.getEnglishName("manufacturer") + ":" + K }), B.postScriptName || (B.postScriptName = { en: Z }), B.preferredFamily || (B.preferredFamily = e.names.fontFamily), B.preferredSubfamily || (B.preferredSubfamily = e.names.fontSubfamily);
  var N = [], X = jt.make(B, N), q = N.length > 0 ? qt.make(N) : void 0, _ = $t.make(), Q = Wt.make(e.glyphs, {
    version: e.getEnglishName("version"),
    fullName: K,
    familyName: W,
    weightName: z,
    postScriptName: Z,
    unitsPerEm: e.unitsPerEm,
    fontBBox: [0, S.yMin, S.ascender, S.advanceWidthMax]
  }), I = e.metas && Object.keys(e.metas).length > 0 ? rn.make(e.metas) : void 0, Y = [L, O, R, k, X, M, _, Q, m];
  q && Y.push(q), e.tables.gsub && Y.push(en.make(e.tables.gsub)), I && Y.push(I);
  for (var tr = tn(Y), bn = tr.encode(), Sn = wr(bn), nr = tr.fields, Br = !1, Ne = 0; Ne < nr.length; Ne += 1)
    if (nr[Ne].name === "head table") {
      nr[Ne].value.checkSumAdjustment = 2981146554 - Sn, Br = !0;
      break;
    }
  if (!Br)
    throw new Error("Could not find head table with checkSum to adjust.");
  return tr;
}
var ss = { make: tn, fontToTable: as, computeCheckSum: wr };
function or(e, r) {
  for (var t = 0, n = e.length - 1; t <= n; ) {
    var a = t + n >>> 1, s = e[a].tag;
    if (s === r)
      return a;
    s < r ? t = a + 1 : n = a - 1;
  }
  return -t - 1;
}
function $r(e, r) {
  for (var t = 0, n = e.length - 1; t <= n; ) {
    var a = t + n >>> 1, s = e[a];
    if (s === r)
      return a;
    s < r ? t = a + 1 : n = a - 1;
  }
  return -t - 1;
}
function et(e, r) {
  for (var t, n = 0, a = e.length - 1; n <= a; ) {
    var s = n + a >>> 1;
    t = e[s];
    var i = t.start;
    if (i === r)
      return t;
    i < r ? n = s + 1 : a = s - 1;
  }
  if (n > 0)
    return t = e[n - 1], r > t.end ? 0 : t;
}
function Ie(e, r) {
  this.font = e, this.tableName = r;
}
Ie.prototype = {
  /**
   * Binary search an object by "tag" property
   * @instance
   * @function searchTag
   * @memberof opentype.Layout
   * @param  {Array} arr
   * @param  {string} tag
   * @return {number}
   */
  searchTag: or,
  /**
   * Binary search in a list of numbers
   * @instance
   * @function binSearch
   * @memberof opentype.Layout
   * @param  {Array} arr
   * @param  {number} value
   * @return {number}
   */
  binSearch: $r,
  /**
   * Get or create the Layout table (GSUB, GPOS etc).
   * @param  {boolean} create - Whether to create a new one.
   * @return {Object} The GSUB or GPOS table.
   */
  getTable: function(e) {
    var r = this.font.tables[this.tableName];
    return !r && e && (r = this.font.tables[this.tableName] = this.createDefaultTable()), r;
  },
  /**
   * Returns all scripts in the substitution table.
   * @instance
   * @return {Array}
   */
  getScriptNames: function() {
    var e = this.getTable();
    return e ? e.scripts.map(function(r) {
      return r.tag;
    }) : [];
  },
  /**
   * Returns the best bet for a script name.
   * Returns 'DFLT' if it exists.
   * If not, returns 'latn' if it exists.
   * If neither exist, returns undefined.
   */
  getDefaultScriptName: function() {
    var e = this.getTable();
    if (e) {
      for (var r = !1, t = 0; t < e.scripts.length; t++) {
        var n = e.scripts[t].tag;
        if (n === "DFLT")
          return n;
        n === "latn" && (r = !0);
      }
      if (r)
        return "latn";
    }
  },
  /**
   * Returns all LangSysRecords in the given script.
   * @instance
   * @param {string} [script='DFLT']
   * @param {boolean} create - forces the creation of this script table if it doesn't exist.
   * @return {Object} An object with tag and script properties.
   */
  getScriptTable: function(e, r) {
    var t = this.getTable(r);
    if (t) {
      e = e || "DFLT";
      var n = t.scripts, a = or(t.scripts, e);
      if (a >= 0)
        return n[a].script;
      if (r) {
        var s = {
          tag: e,
          script: {
            defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] },
            langSysRecords: []
          }
        };
        return n.splice(-1 - a, 0, s), s.script;
      }
    }
  },
  /**
   * Returns a language system table
   * @instance
   * @param {string} [script='DFLT']
   * @param {string} [language='dlft']
   * @param {boolean} create - forces the creation of this langSysTable if it doesn't exist.
   * @return {Object}
   */
  getLangSysTable: function(e, r, t) {
    var n = this.getScriptTable(e, t);
    if (n) {
      if (!r || r === "dflt" || r === "DFLT")
        return n.defaultLangSys;
      var a = or(n.langSysRecords, r);
      if (a >= 0)
        return n.langSysRecords[a].langSys;
      if (t) {
        var s = {
          tag: r,
          langSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] }
        };
        return n.langSysRecords.splice(-1 - a, 0, s), s.langSys;
      }
    }
  },
  /**
   * Get a specific feature table.
   * @instance
   * @param {string} [script='DFLT']
   * @param {string} [language='dlft']
   * @param {string} feature - One of the codes listed at https://www.microsoft.com/typography/OTSPEC/featurelist.htm
   * @param {boolean} create - forces the creation of the feature table if it doesn't exist.
   * @return {Object}
   */
  getFeatureTable: function(e, r, t, n) {
    var a = this.getLangSysTable(e, r, n);
    if (a) {
      for (var s, i = a.featureIndexes, u = this.font.tables[this.tableName].features, o = 0; o < i.length; o++)
        if (s = u[i[o]], s.tag === t)
          return s.feature;
      if (n) {
        var l = u.length;
        return E.assert(l === 0 || t >= u[l - 1].tag, "Features must be added in alphabetical order."), s = {
          tag: t,
          feature: { params: 0, lookupListIndexes: [] }
        }, u.push(s), i.push(l), s.feature;
      }
    }
  },
  /**
   * Get the lookup tables of a given type for a script/language/feature.
   * @instance
   * @param {string} [script='DFLT']
   * @param {string} [language='dlft']
   * @param {string} feature - 4-letter feature code
   * @param {number} lookupType - 1 to 9
   * @param {boolean} create - forces the creation of the lookup table if it doesn't exist, with no subtables.
   * @return {Object[]}
   */
  getLookupTables: function(e, r, t, n, a) {
    var s = this.getFeatureTable(e, r, t, a), i = [];
    if (s) {
      for (var u, o = s.lookupListIndexes, l = this.font.tables[this.tableName].lookups, f = 0; f < o.length; f++)
        u = l[o[f]], u.lookupType === n && i.push(u);
      if (i.length === 0 && a) {
        u = {
          lookupType: n,
          lookupFlag: 0,
          subtables: [],
          markFilteringSet: void 0
        };
        var h = l.length;
        return l.push(u), o.push(h), [u];
      }
    }
    return i;
  },
  /**
   * Find a glyph in a class definition table
   * https://docs.microsoft.com/en-us/typography/opentype/spec/chapter2#class-definition-table
   * @param {object} classDefTable - an OpenType Layout class definition table
   * @param {number} glyphIndex - the index of the glyph to find
   * @returns {number} -1 if not found
   */
  getGlyphClass: function(e, r) {
    switch (e.format) {
      case 1:
        return e.startGlyph <= r && r < e.startGlyph + e.classes.length ? e.classes[r - e.startGlyph] : 0;
      case 2:
        var t = et(e.ranges, r);
        return t ? t.classId : 0;
    }
  },
  /**
   * Find a glyph in a coverage table
   * https://docs.microsoft.com/en-us/typography/opentype/spec/chapter2#coverage-table
   * @param {object} coverageTable - an OpenType Layout coverage table
   * @param {number} glyphIndex - the index of the glyph to find
   * @returns {number} -1 if not found
   */
  getCoverageIndex: function(e, r) {
    switch (e.format) {
      case 1:
        var t = $r(e.glyphs, r);
        return t >= 0 ? t : -1;
      case 2:
        var n = et(e.ranges, r);
        return n ? n.index + r - n.start : -1;
    }
  },
  /**
   * Returns the list of glyph indexes of a coverage table.
   * Format 1: the list is stored raw
   * Format 2: compact list as range records.
   * @instance
   * @param  {Object} coverageTable
   * @return {Array}
   */
  expandCoverage: function(e) {
    if (e.format === 1)
      return e.glyphs;
    for (var r = [], t = e.ranges, n = 0; n < t.length; n++)
      for (var a = t[n], s = a.start, i = a.end, u = s; u <= i; u++)
        r.push(u);
    return r;
  }
};
function Be(e) {
  Ie.call(this, e, "gpos");
}
Be.prototype = Ie.prototype;
Be.prototype.init = function() {
  var e = this.getDefaultScriptName();
  this.defaultKerningTables = this.getKerningTables(e);
};
Be.prototype.getKerningValue = function(e, r, t) {
  for (var n = 0; n < e.length; n++)
    for (var a = e[n].subtables, s = 0; s < a.length; s++) {
      var i = a[s], u = this.getCoverageIndex(i.coverage, r);
      if (!(u < 0))
        switch (i.posFormat) {
          case 1:
            for (var o = i.pairSets[u], l = 0; l < o.length; l++) {
              var f = o[l];
              if (f.secondGlyph === t)
                return f.value1 && f.value1.xAdvance || 0;
            }
            break;
          // left glyph found, not right glyph - try next subtable
          case 2:
            var h = this.getGlyphClass(i.classDef1, r), p = this.getGlyphClass(i.classDef2, t), c = i.classRecords[h][p];
            return c.value1 && c.value1.xAdvance || 0;
        }
    }
  return 0;
};
Be.prototype.getKerningTables = function(e, r) {
  if (this.font.tables.gpos)
    return this.getLookupTables(e, r, "kern", 2);
};
function j(e) {
  Ie.call(this, e, "gsub");
}
function is(e, r) {
  var t = e.length;
  if (t !== r.length)
    return !1;
  for (var n = 0; n < t; n++)
    if (e[n] !== r[n])
      return !1;
  return !0;
}
function Lr(e, r, t) {
  for (var n = e.subtables, a = 0; a < n.length; a++) {
    var s = n[a];
    if (s.substFormat === r)
      return s;
  }
  if (t)
    return n.push(t), t;
}
j.prototype = Ie.prototype;
j.prototype.createDefaultTable = function() {
  return {
    version: 1,
    scripts: [{
      tag: "DFLT",
      script: {
        defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] },
        langSysRecords: []
      }
    }],
    features: [],
    lookups: []
  };
};
j.prototype.getSingle = function(e, r, t) {
  for (var n = [], a = this.getLookupTables(r, t, e, 1), s = 0; s < a.length; s++)
    for (var i = a[s].subtables, u = 0; u < i.length; u++) {
      var o = i[u], l = this.expandCoverage(o.coverage), f = void 0;
      if (o.substFormat === 1) {
        var h = o.deltaGlyphId;
        for (f = 0; f < l.length; f++) {
          var p = l[f];
          n.push({ sub: p, by: p + h });
        }
      } else {
        var c = o.substitute;
        for (f = 0; f < l.length; f++)
          n.push({ sub: l[f], by: c[f] });
      }
    }
  return n;
};
j.prototype.getMultiple = function(e, r, t) {
  for (var n = [], a = this.getLookupTables(r, t, e, 2), s = 0; s < a.length; s++)
    for (var i = a[s].subtables, u = 0; u < i.length; u++) {
      var o = i[u], l = this.expandCoverage(o.coverage), f = void 0;
      for (f = 0; f < l.length; f++) {
        var h = l[f], p = o.sequences[f];
        n.push({ sub: h, by: p });
      }
    }
  return n;
};
j.prototype.getAlternates = function(e, r, t) {
  for (var n = [], a = this.getLookupTables(r, t, e, 3), s = 0; s < a.length; s++)
    for (var i = a[s].subtables, u = 0; u < i.length; u++)
      for (var o = i[u], l = this.expandCoverage(o.coverage), f = o.alternateSets, h = 0; h < l.length; h++)
        n.push({ sub: l[h], by: f[h] });
  return n;
};
j.prototype.getLigatures = function(e, r, t) {
  for (var n = [], a = this.getLookupTables(r, t, e, 4), s = 0; s < a.length; s++)
    for (var i = a[s].subtables, u = 0; u < i.length; u++)
      for (var o = i[u], l = this.expandCoverage(o.coverage), f = o.ligatureSets, h = 0; h < l.length; h++)
        for (var p = l[h], c = f[h], d = 0; d < c.length; d++) {
          var b = c[d];
          n.push({
            sub: [p].concat(b.components),
            by: b.ligGlyph
          });
        }
  return n;
};
j.prototype.addSingle = function(e, r, t, n) {
  var a = this.getLookupTables(t, n, e, 1, !0)[0], s = Lr(a, 2, {
    // lookup type 1 subtable, format 2, coverage format 1
    substFormat: 2,
    coverage: { format: 1, glyphs: [] },
    substitute: []
  });
  E.assert(s.coverage.format === 1, "Single: unable to modify coverage table format " + s.coverage.format);
  var i = r.sub, u = this.binSearch(s.coverage.glyphs, i);
  u < 0 && (u = -1 - u, s.coverage.glyphs.splice(u, 0, i), s.substitute.splice(u, 0, 0)), s.substitute[u] = r.by;
};
j.prototype.addMultiple = function(e, r, t, n) {
  E.assert(r.by instanceof Array && r.by.length > 1, 'Multiple: "by" must be an array of two or more ids');
  var a = this.getLookupTables(t, n, e, 2, !0)[0], s = Lr(a, 1, {
    // lookup type 2 subtable, format 1, coverage format 1
    substFormat: 1,
    coverage: { format: 1, glyphs: [] },
    sequences: []
  });
  E.assert(s.coverage.format === 1, "Multiple: unable to modify coverage table format " + s.coverage.format);
  var i = r.sub, u = this.binSearch(s.coverage.glyphs, i);
  u < 0 && (u = -1 - u, s.coverage.glyphs.splice(u, 0, i), s.sequences.splice(u, 0, 0)), s.sequences[u] = r.by;
};
j.prototype.addAlternate = function(e, r, t, n) {
  var a = this.getLookupTables(t, n, e, 3, !0)[0], s = Lr(a, 1, {
    // lookup type 3 subtable, format 1, coverage format 1
    substFormat: 1,
    coverage: { format: 1, glyphs: [] },
    alternateSets: []
  });
  E.assert(s.coverage.format === 1, "Alternate: unable to modify coverage table format " + s.coverage.format);
  var i = r.sub, u = this.binSearch(s.coverage.glyphs, i);
  u < 0 && (u = -1 - u, s.coverage.glyphs.splice(u, 0, i), s.alternateSets.splice(u, 0, 0)), s.alternateSets[u] = r.by;
};
j.prototype.addLigature = function(e, r, t, n) {
  var a = this.getLookupTables(t, n, e, 4, !0)[0], s = a.subtables[0];
  s || (s = {
    // lookup type 4 subtable, format 1, coverage format 1
    substFormat: 1,
    coverage: { format: 1, glyphs: [] },
    ligatureSets: []
  }, a.subtables[0] = s), E.assert(s.coverage.format === 1, "Ligature: unable to modify coverage table format " + s.coverage.format);
  var i = r.sub[0], u = r.sub.slice(1), o = {
    ligGlyph: r.by,
    components: u
  }, l = this.binSearch(s.coverage.glyphs, i);
  if (l >= 0) {
    for (var f = s.ligatureSets[l], h = 0; h < f.length; h++)
      if (is(f[h].components, u))
        return;
    f.push(o);
  } else
    l = -1 - l, s.coverage.glyphs.splice(l, 0, i), s.ligatureSets.splice(l, 0, [o]);
};
j.prototype.getFeature = function(e, r, t) {
  if (/ss\d\d/.test(e))
    return this.getSingle(e, r, t);
  switch (e) {
    case "aalt":
    case "salt":
      return this.getSingle(e, r, t).concat(this.getAlternates(e, r, t));
    case "dlig":
    case "liga":
    case "rlig":
      return this.getLigatures(e, r, t);
    case "ccmp":
      return this.getMultiple(e, r, t).concat(this.getLigatures(e, r, t));
    case "stch":
      return this.getMultiple(e, r, t);
  }
};
j.prototype.add = function(e, r, t, n) {
  if (/ss\d\d/.test(e))
    return this.addSingle(e, r, t, n);
  switch (e) {
    case "aalt":
    case "salt":
      return typeof r.by == "number" ? this.addSingle(e, r, t, n) : this.addAlternate(e, r, t, n);
    case "dlig":
    case "liga":
    case "rlig":
      return this.addLigature(e, r, t, n);
    case "ccmp":
      return r.by instanceof Array ? this.addMultiple(e, r, t, n) : this.addLigature(e, r, t, n);
  }
};
function os() {
  return typeof window < "u";
}
function nn(e) {
  for (var r = new ArrayBuffer(e.length), t = new Uint8Array(r), n = 0; n < e.length; ++n)
    t[n] = e[n];
  return r;
}
function us(e) {
  for (var r = new Buffer(e.byteLength), t = new Uint8Array(e), n = 0; n < r.length; ++n)
    r[n] = t[n];
  return r;
}
function Oe(e, r) {
  if (!e)
    throw r;
}
function rt(e, r, t, n, a) {
  var s;
  return (r & n) > 0 ? (s = e.parseByte(), (r & a) === 0 && (s = -s), s = t + s) : (r & a) > 0 ? s = t : s = t + e.parseShort(), s;
}
function an(e, r, t) {
  var n = new U.Parser(r, t);
  e.numberOfContours = n.parseShort(), e._xMin = n.parseShort(), e._yMin = n.parseShort(), e._xMax = n.parseShort(), e._yMax = n.parseShort();
  var a, s;
  if (e.numberOfContours > 0) {
    for (var i = e.endPointIndices = [], u = 0; u < e.numberOfContours; u += 1)
      i.push(n.parseUShort());
    e.instructionLength = n.parseUShort(), e.instructions = [];
    for (var o = 0; o < e.instructionLength; o += 1)
      e.instructions.push(n.parseByte());
    var l = i[i.length - 1] + 1;
    a = [];
    for (var f = 0; f < l; f += 1)
      if (s = n.parseByte(), a.push(s), (s & 8) > 0)
        for (var h = n.parseByte(), p = 0; p < h; p += 1)
          a.push(s), f += 1;
    if (E.argument(a.length === l, "Bad flags."), i.length > 0) {
      var c = [], d;
      if (l > 0) {
        for (var b = 0; b < l; b += 1)
          s = a[b], d = {}, d.onCurve = !!(s & 1), d.lastPointOfContour = i.indexOf(b) >= 0, c.push(d);
        for (var g = 0, x = 0; x < l; x += 1)
          s = a[x], d = c[x], d.x = rt(n, s, g, 2, 16), g = d.x;
        for (var C = 0, S = 0; S < l; S += 1)
          s = a[S], d = c[S], d.y = rt(n, s, C, 4, 32), C = d.y;
      }
      e.points = c;
    } else
      e.points = [];
  } else if (e.numberOfContours === 0)
    e.points = [];
  else {
    e.isComposite = !0, e.points = [], e.components = [];
    for (var L = !0; L; ) {
      a = n.parseUShort();
      var O = {
        glyphIndex: n.parseUShort(),
        xScale: 1,
        scale01: 0,
        scale10: 0,
        yScale: 1,
        dx: 0,
        dy: 0
      };
      (a & 1) > 0 ? (a & 2) > 0 ? (O.dx = n.parseShort(), O.dy = n.parseShort()) : O.matchedPoints = [n.parseUShort(), n.parseUShort()] : (a & 2) > 0 ? (O.dx = n.parseChar(), O.dy = n.parseChar()) : O.matchedPoints = [n.parseByte(), n.parseByte()], (a & 8) > 0 ? O.xScale = O.yScale = n.parseF2Dot14() : (a & 64) > 0 ? (O.xScale = n.parseF2Dot14(), O.yScale = n.parseF2Dot14()) : (a & 128) > 0 && (O.xScale = n.parseF2Dot14(), O.scale01 = n.parseF2Dot14(), O.scale10 = n.parseF2Dot14(), O.yScale = n.parseF2Dot14()), e.components.push(O), L = !!(a & 32);
    }
    if (a & 256) {
      e.instructionLength = n.parseUShort(), e.instructions = [];
      for (var R = 0; R < e.instructionLength; R += 1)
        e.instructions.push(n.parseByte());
    }
  }
}
function ur(e, r) {
  for (var t = [], n = 0; n < e.length; n += 1) {
    var a = e[n], s = {
      x: r.xScale * a.x + r.scale01 * a.y + r.dx,
      y: r.scale10 * a.x + r.yScale * a.y + r.dy,
      onCurve: a.onCurve,
      lastPointOfContour: a.lastPointOfContour
    };
    t.push(s);
  }
  return t;
}
function ls(e) {
  for (var r = [], t = [], n = 0; n < e.length; n += 1) {
    var a = e[n];
    t.push(a), a.lastPointOfContour && (r.push(t), t = []);
  }
  return E.argument(t.length === 0, "There are still points left in the current contour."), r;
}
function sn(e) {
  var r = new H();
  if (!e)
    return r;
  for (var t = ls(e), n = 0; n < t.length; ++n) {
    var a = t[n], s = null, i = a[a.length - 1], u = a[0];
    if (i.onCurve)
      r.moveTo(i.x, i.y);
    else if (u.onCurve)
      r.moveTo(u.x, u.y);
    else {
      var o = { x: (i.x + u.x) * 0.5, y: (i.y + u.y) * 0.5 };
      r.moveTo(o.x, o.y);
    }
    for (var l = 0; l < a.length; ++l)
      if (s = i, i = u, u = a[(l + 1) % a.length], i.onCurve)
        r.lineTo(i.x, i.y);
      else {
        var f = u;
        s.onCurve || ((i.x + s.x) * 0.5, (i.y + s.y) * 0.5), u.onCurve || (f = { x: (i.x + u.x) * 0.5, y: (i.y + u.y) * 0.5 }), r.quadraticCurveTo(i.x, i.y, f.x, f.y);
      }
    r.closePath();
  }
  return r;
}
function on(e, r) {
  if (r.isComposite)
    for (var t = 0; t < r.components.length; t += 1) {
      var n = r.components[t], a = e.get(n.glyphIndex);
      if (a.getPath(), a.points) {
        var s = void 0;
        if (n.matchedPoints === void 0)
          s = ur(a.points, n);
        else {
          if (n.matchedPoints[0] > r.points.length - 1 || n.matchedPoints[1] > a.points.length - 1)
            throw Error("Matched points out of range in " + r.name);
          var i = r.points[n.matchedPoints[0]], u = a.points[n.matchedPoints[1]], o = {
            xScale: n.xScale,
            scale01: n.scale01,
            scale10: n.scale10,
            yScale: n.yScale,
            dx: 0,
            dy: 0
          };
          u = ur([u], o)[0], o.dx = i.x - u.x, o.dy = i.y - u.y, s = ur(a.points, o);
        }
        r.points = r.points.concat(s);
      }
    }
  return sn(r.points);
}
function fs(e, r, t, n) {
  for (var a = new ue.GlyphSet(n), s = 0; s < t.length - 1; s += 1) {
    var i = t[s], u = t[s + 1];
    i !== u ? a.push(s, ue.ttfGlyphLoader(n, s, an, e, r + i, on)) : a.push(s, ue.glyphLoader(n, s));
  }
  return a;
}
function ps(e, r, t, n) {
  var a = new ue.GlyphSet(n);
  return n._push = function(s) {
    var i = t[s], u = t[s + 1];
    i !== u ? a.push(s, ue.ttfGlyphLoader(n, s, an, e, r + i, on)) : a.push(s, ue.glyphLoader(n, s));
  }, a;
}
function hs(e, r, t, n, a) {
  return a.lowMemory ? ps(e, r, t, n) : fs(e, r, t, n);
}
var un = { getPath: sn, parse: hs }, ln, Te, fn, Tr;
function pn(e) {
  this.font = e, this.getCommands = function(r) {
    return un.getPath(r).commands;
  }, this._fpgmState = this._prepState = void 0, this._errorState = 0;
}
function cs(e) {
  return e;
}
function hn(e) {
  return Math.sign(e) * Math.round(Math.abs(e));
}
function vs(e) {
  return Math.sign(e) * Math.round(Math.abs(e * 2)) / 2;
}
function ds(e) {
  return Math.sign(e) * (Math.round(Math.abs(e) + 0.5) - 0.5);
}
function gs(e) {
  return Math.sign(e) * Math.ceil(Math.abs(e));
}
function ms(e) {
  return Math.sign(e) * Math.floor(Math.abs(e));
}
var cn = function(e) {
  var r = this.srPeriod, t = this.srPhase, n = this.srThreshold, a = 1;
  return e < 0 && (e = -e, a = -1), e += n - t, e = Math.trunc(e / r) * r, e += t, e < 0 ? t * a : e * a;
}, oe = {
  x: 1,
  y: 0,
  axis: "x",
  // Gets the projected distance between two points.
  // o1/o2 ... if true, respective original position is used.
  distance: function(e, r, t, n) {
    return (t ? e.xo : e.x) - (n ? r.xo : r.x);
  },
  // Moves point p so the moved position has the same relative
  // position to the moved positions of rp1 and rp2 than the
  // original positions had.
  //
  // See APPENDIX on INTERPOLATE at the bottom of this file.
  interpolate: function(e, r, t, n) {
    var a, s, i, u, o, l, f;
    if (!n || n === this) {
      if (a = e.xo - r.xo, s = e.xo - t.xo, o = r.x - r.xo, l = t.x - t.xo, i = Math.abs(a), u = Math.abs(s), f = i + u, f === 0) {
        e.x = e.xo + (o + l) / 2;
        return;
      }
      e.x = e.xo + (o * u + l * i) / f;
      return;
    }
    if (a = n.distance(e, r, !0, !0), s = n.distance(e, t, !0, !0), o = n.distance(r, r, !1, !0), l = n.distance(t, t, !1, !0), i = Math.abs(a), u = Math.abs(s), f = i + u, f === 0) {
      oe.setRelative(e, e, (o + l) / 2, n, !0);
      return;
    }
    oe.setRelative(e, e, (o * u + l * i) / f, n, !0);
  },
  // Slope of line normal to this
  normalSlope: Number.NEGATIVE_INFINITY,
  // Sets the point 'p' relative to point 'rp'
  // by the distance 'd'.
  //
  // See APPENDIX on SETRELATIVE at the bottom of this file.
  //
  // p   ... point to set
  // rp  ... reference point
  // d   ... distance on projection vector
  // pv  ... projection vector (undefined = this)
  // org ... if true, uses the original position of rp as reference.
  setRelative: function(e, r, t, n, a) {
    if (!n || n === this) {
      e.x = (a ? r.xo : r.x) + t;
      return;
    }
    var s = a ? r.xo : r.x, i = a ? r.yo : r.y, u = s + t * n.x, o = i + t * n.y;
    e.x = u + (e.y - o) / n.normalSlope;
  },
  // Slope of vector line.
  slope: 0,
  // Touches the point p.
  touch: function(e) {
    e.xTouched = !0;
  },
  // Tests if a point p is touched.
  touched: function(e) {
    return e.xTouched;
  },
  // Untouches the point p.
  untouch: function(e) {
    e.xTouched = !1;
  }
}, le = {
  x: 0,
  y: 1,
  axis: "y",
  // Gets the projected distance between two points.
  // o1/o2 ... if true, respective original position is used.
  distance: function(e, r, t, n) {
    return (t ? e.yo : e.y) - (n ? r.yo : r.y);
  },
  // Moves point p so the moved position has the same relative
  // position to the moved positions of rp1 and rp2 than the
  // original positions had.
  //
  // See APPENDIX on INTERPOLATE at the bottom of this file.
  interpolate: function(e, r, t, n) {
    var a, s, i, u, o, l, f;
    if (!n || n === this) {
      if (a = e.yo - r.yo, s = e.yo - t.yo, o = r.y - r.yo, l = t.y - t.yo, i = Math.abs(a), u = Math.abs(s), f = i + u, f === 0) {
        e.y = e.yo + (o + l) / 2;
        return;
      }
      e.y = e.yo + (o * u + l * i) / f;
      return;
    }
    if (a = n.distance(e, r, !0, !0), s = n.distance(e, t, !0, !0), o = n.distance(r, r, !1, !0), l = n.distance(t, t, !1, !0), i = Math.abs(a), u = Math.abs(s), f = i + u, f === 0) {
      le.setRelative(e, e, (o + l) / 2, n, !0);
      return;
    }
    le.setRelative(e, e, (o * u + l * i) / f, n, !0);
  },
  // Slope of line normal to this.
  normalSlope: 0,
  // Sets the point 'p' relative to point 'rp'
  // by the distance 'd'
  //
  // See APPENDIX on SETRELATIVE at the bottom of this file.
  //
  // p   ... point to set
  // rp  ... reference point
  // d   ... distance on projection vector
  // pv  ... projection vector (undefined = this)
  // org ... if true, uses the original position of rp as reference.
  setRelative: function(e, r, t, n, a) {
    if (!n || n === this) {
      e.y = (a ? r.yo : r.y) + t;
      return;
    }
    var s = a ? r.xo : r.x, i = a ? r.yo : r.y, u = s + t * n.x, o = i + t * n.y;
    e.y = o + n.normalSlope * (e.x - u);
  },
  // Slope of vector line.
  slope: Number.POSITIVE_INFINITY,
  // Touches the point p.
  touch: function(e) {
    e.yTouched = !0;
  },
  // Tests if a point p is touched.
  touched: function(e) {
    return e.yTouched;
  },
  // Untouches the point p.
  untouch: function(e) {
    e.yTouched = !1;
  }
};
Object.freeze(oe);
Object.freeze(le);
function Me(e, r) {
  this.x = e, this.y = r, this.axis = void 0, this.slope = r / e, this.normalSlope = -e / r, Object.freeze(this);
}
Me.prototype.distance = function(e, r, t, n) {
  return this.x * oe.distance(e, r, t, n) + this.y * le.distance(e, r, t, n);
};
Me.prototype.interpolate = function(e, r, t, n) {
  var a, s, i, u, o, l, f;
  if (i = n.distance(e, r, !0, !0), u = n.distance(e, t, !0, !0), a = n.distance(r, r, !1, !0), s = n.distance(t, t, !1, !0), o = Math.abs(i), l = Math.abs(u), f = o + l, f === 0) {
    this.setRelative(e, e, (a + s) / 2, n, !0);
    return;
  }
  this.setRelative(e, e, (a * l + s * o) / f, n, !0);
};
Me.prototype.setRelative = function(e, r, t, n, a) {
  n = n || this;
  var s = a ? r.xo : r.x, i = a ? r.yo : r.y, u = s + t * n.x, o = i + t * n.y, l = n.normalSlope, f = this.slope, h = e.x, p = e.y;
  e.x = (f * h - l * u + o - p) / (f - l), e.y = f * (e.x - h) + p;
};
Me.prototype.touch = function(e) {
  e.xTouched = !0, e.yTouched = !0;
};
function Pe(e, r) {
  var t = Math.sqrt(e * e + r * r);
  return e /= t, r /= t, e === 1 && r === 0 ? oe : e === 0 && r === 1 ? le : new Me(e, r);
}
function fe(e, r, t, n) {
  this.x = this.xo = Math.round(e * 64) / 64, this.y = this.yo = Math.round(r * 64) / 64, this.lastPointOfContour = t, this.onCurve = n, this.prevPointOnContour = void 0, this.nextPointOnContour = void 0, this.xTouched = !1, this.yTouched = !1, Object.preventExtensions(this);
}
fe.prototype.nextTouched = function(e) {
  for (var r = this.nextPointOnContour; !e.touched(r) && r !== this; )
    r = r.nextPointOnContour;
  return r;
};
fe.prototype.prevTouched = function(e) {
  for (var r = this.prevPointOnContour; !e.touched(r) && r !== this; )
    r = r.prevPointOnContour;
  return r;
};
var Ae = Object.freeze(new fe(0, 0)), xs = {
  cvCutIn: 17 / 16,
  // control value cut in
  deltaBase: 9,
  deltaShift: 0.125,
  loop: 1,
  // loops some instructions
  minDis: 1,
  // minimum distance
  autoFlip: !0
};
function de(e, r) {
  switch (this.env = e, this.stack = [], this.prog = r, e) {
    case "glyf":
      this.zp0 = this.zp1 = this.zp2 = 1, this.rp0 = this.rp1 = this.rp2 = 0;
    /* fall through */
    case "prep":
      this.fv = this.pv = this.dpv = oe, this.round = hn;
  }
}
pn.prototype.exec = function(e, r) {
  if (typeof r != "number")
    throw new Error("Point size is not a number!");
  if (!(this._errorState > 2)) {
    var t = this.font, n = this._prepState;
    if (!n || n.ppem !== r) {
      var a = this._fpgmState;
      if (!a) {
        de.prototype = xs, a = this._fpgmState = new de("fpgm", t.tables.fpgm), a.funcs = [], a.font = t, exports.DEBUG && (console.log("---EXEC FPGM---"), a.step = -1);
        try {
          Te(a);
        } catch (l) {
          console.log("Hinting error in FPGM:" + l), this._errorState = 3;
          return;
        }
      }
      de.prototype = a, n = this._prepState = new de("prep", t.tables.prep), n.ppem = r;
      var s = t.tables.cvt;
      if (s)
        for (var i = n.cvt = new Array(s.length), u = r / t.unitsPerEm, o = 0; o < s.length; o++)
          i[o] = s[o] * u;
      else
        n.cvt = [];
      exports.DEBUG && (console.log("---EXEC PREP---"), n.step = -1);
      try {
        Te(n);
      } catch (l) {
        this._errorState < 2 && console.log("Hinting error in PREP:" + l), this._errorState = 2;
      }
    }
    if (!(this._errorState > 1))
      try {
        return fn(e, n);
      } catch (l) {
        this._errorState < 1 && (console.log("Hinting error:" + l), console.log("Note: further hinting errors are silenced")), this._errorState = 1;
        return;
      }
  }
};
fn = function(e, r) {
  var t = r.ppem / r.font.unitsPerEm, n = t, a = e.components, s, i, u;
  if (de.prototype = r, !a)
    u = new de("glyf", e.instructions), exports.DEBUG && (console.log("---EXEC GLYPH---"), u.step = -1), Tr(e, u, t, n), i = u.gZone;
  else {
    var o = r.font;
    i = [], s = [];
    for (var l = 0; l < a.length; l++) {
      var f = a[l], h = o.glyphs.get(f.glyphIndex);
      u = new de("glyf", h.instructions), exports.DEBUG && (console.log("---EXEC COMP " + l + "---"), u.step = -1), Tr(h, u, t, n);
      for (var p = Math.round(f.dx * t), c = Math.round(f.dy * n), d = u.gZone, b = u.contours, g = 0; g < d.length; g++) {
        var x = d[g];
        x.xTouched = x.yTouched = !1, x.xo = x.x = x.x + p, x.yo = x.y = x.y + c;
      }
      var C = i.length;
      i.push.apply(i, d);
      for (var S = 0; S < b.length; S++)
        s.push(b[S] + C);
    }
    e.instructions && !u.inhibitGridFit && (u = new de("glyf", e.instructions), u.gZone = u.z0 = u.z1 = u.z2 = i, u.contours = s, i.push(
      new fe(0, 0),
      new fe(Math.round(e.advanceWidth * t), 0)
    ), exports.DEBUG && (console.log("---EXEC COMPOSITE---"), u.step = -1), Te(u), i.length -= 2);
  }
  return i;
};
Tr = function(e, r, t, n) {
  for (var a = e.points || [], s = a.length, i = r.gZone = r.z0 = r.z1 = r.z2 = [], u = r.contours = [], o, l = 0; l < s; l++)
    o = a[l], i[l] = new fe(
      o.x * t,
      o.y * n,
      o.lastPointOfContour,
      o.onCurve
    );
  for (var f, h, p = 0; p < s; p++)
    o = i[p], f || (f = o, u.push(p)), o.lastPointOfContour ? (o.nextPointOnContour = f, f.prevPointOnContour = o, f = void 0) : (h = i[p + 1], o.nextPointOnContour = h, h.prevPointOnContour = o);
  if (!r.inhibitGridFit) {
    if (exports.DEBUG) {
      console.log("PROCESSING GLYPH", r.stack);
      for (var c = 0; c < s; c++)
        console.log(c, i[c].x, i[c].y);
    }
    if (i.push(
      new fe(0, 0),
      new fe(Math.round(e.advanceWidth * t), 0)
    ), Te(r), i.length -= 2, exports.DEBUG) {
      console.log("FINISHED GLYPH", r.stack);
      for (var d = 0; d < s; d++)
        console.log(d, i[d].x, i[d].y);
    }
  }
};
Te = function(e) {
  var r = e.prog;
  if (r) {
    var t = r.length, n;
    for (e.ip = 0; e.ip < t; e.ip++) {
      if (exports.DEBUG && e.step++, n = ln[r[e.ip]], !n)
        throw new Error(
          "unknown instruction: 0x" + Number(r[e.ip]).toString(16)
        );
      n(e);
    }
  }
};
function er(e) {
  for (var r = e.tZone = new Array(e.gZone.length), t = 0; t < r.length; t++)
    r[t] = new fe(0, 0);
}
function vn(e, r) {
  var t = e.prog, n = e.ip, a = 1, s;
  do
    if (s = t[++n], s === 88)
      a++;
    else if (s === 89)
      a--;
    else if (s === 64)
      n += t[n + 1] + 1;
    else if (s === 65)
      n += 2 * t[n + 1] + 1;
    else if (s >= 176 && s <= 183)
      n += s - 176 + 1;
    else if (s >= 184 && s <= 191)
      n += (s - 184 + 1) * 2;
    else if (r && a === 1 && s === 27)
      break;
  while (a > 0);
  e.ip = n;
}
function tt(e, r) {
  exports.DEBUG && console.log(r.step, "SVTCA[" + e.axis + "]"), r.fv = r.pv = r.dpv = e;
}
function nt(e, r) {
  exports.DEBUG && console.log(r.step, "SPVTCA[" + e.axis + "]"), r.pv = r.dpv = e;
}
function at(e, r) {
  exports.DEBUG && console.log(r.step, "SFVTCA[" + e.axis + "]"), r.fv = e;
}
function st(e, r) {
  var t = r.stack, n = t.pop(), a = t.pop(), s = r.z2[n], i = r.z1[a];
  exports.DEBUG && console.log("SPVTL[" + e + "]", n, a);
  var u, o;
  e ? (u = s.y - i.y, o = i.x - s.x) : (u = i.x - s.x, o = i.y - s.y), r.pv = r.dpv = Pe(u, o);
}
function it(e, r) {
  var t = r.stack, n = t.pop(), a = t.pop(), s = r.z2[n], i = r.z1[a];
  exports.DEBUG && console.log("SFVTL[" + e + "]", n, a);
  var u, o;
  e ? (u = s.y - i.y, o = i.x - s.x) : (u = i.x - s.x, o = i.y - s.y), r.fv = Pe(u, o);
}
function ys(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "SPVFS[]", t, n), e.pv = e.dpv = Pe(n, t);
}
function bs(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "SPVFS[]", t, n), e.fv = Pe(n, t);
}
function Ss(e) {
  var r = e.stack, t = e.pv;
  exports.DEBUG && console.log(e.step, "GPV[]"), r.push(t.x * 16384), r.push(t.y * 16384);
}
function Ts(e) {
  var r = e.stack, t = e.fv;
  exports.DEBUG && console.log(e.step, "GFV[]"), r.push(t.x * 16384), r.push(t.y * 16384);
}
function ks(e) {
  e.fv = e.pv, exports.DEBUG && console.log(e.step, "SFVTPV[]");
}
function Fs(e) {
  var r = e.stack, t = r.pop(), n = r.pop(), a = r.pop(), s = r.pop(), i = r.pop(), u = e.z0, o = e.z1, l = u[t], f = u[n], h = o[a], p = o[s], c = e.z2[i];
  exports.DEBUG && console.log("ISECT[], ", t, n, a, s, i);
  var d = l.x, b = l.y, g = f.x, x = f.y, C = h.x, S = h.y, L = p.x, O = p.y, R = (d - g) * (S - O) - (b - x) * (C - L), k = d * x - b * g, m = C * O - S * L;
  c.x = (k * (C - L) - m * (d - g)) / R, c.y = (k * (S - O) - m * (b - x)) / R;
}
function Us(e) {
  e.rp0 = e.stack.pop(), exports.DEBUG && console.log(e.step, "SRP0[]", e.rp0);
}
function Cs(e) {
  e.rp1 = e.stack.pop(), exports.DEBUG && console.log(e.step, "SRP1[]", e.rp1);
}
function Es(e) {
  e.rp2 = e.stack.pop(), exports.DEBUG && console.log(e.step, "SRP2[]", e.rp2);
}
function Os(e) {
  var r = e.stack.pop();
  switch (exports.DEBUG && console.log(e.step, "SZP0[]", r), e.zp0 = r, r) {
    case 0:
      e.tZone || er(e), e.z0 = e.tZone;
      break;
    case 1:
      e.z0 = e.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
function ws(e) {
  var r = e.stack.pop();
  switch (exports.DEBUG && console.log(e.step, "SZP1[]", r), e.zp1 = r, r) {
    case 0:
      e.tZone || er(e), e.z1 = e.tZone;
      break;
    case 1:
      e.z1 = e.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
function Ls(e) {
  var r = e.stack.pop();
  switch (exports.DEBUG && console.log(e.step, "SZP2[]", r), e.zp2 = r, r) {
    case 0:
      e.tZone || er(e), e.z2 = e.tZone;
      break;
    case 1:
      e.z2 = e.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
function Rs(e) {
  var r = e.stack.pop();
  switch (exports.DEBUG && console.log(e.step, "SZPS[]", r), e.zp0 = e.zp1 = e.zp2 = r, r) {
    case 0:
      e.tZone || er(e), e.z0 = e.z1 = e.z2 = e.tZone;
      break;
    case 1:
      e.z0 = e.z1 = e.z2 = e.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
function Ds(e) {
  e.loop = e.stack.pop(), exports.DEBUG && console.log(e.step, "SLOOP[]", e.loop);
}
function As(e) {
  exports.DEBUG && console.log(e.step, "RTG[]"), e.round = hn;
}
function Is(e) {
  exports.DEBUG && console.log(e.step, "RTHG[]"), e.round = ds;
}
function Bs(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "SMD[]", r), e.minDis = r / 64;
}
function Ms(e) {
  exports.DEBUG && console.log(e.step, "ELSE[]"), vn(e, !1);
}
function Ps(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "JMPR[]", r), e.ip += r - 1;
}
function Gs(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "SCVTCI[]", r), e.cvCutIn = r / 64;
}
function Ns(e) {
  var r = e.stack;
  exports.DEBUG && console.log(e.step, "DUP[]"), r.push(r[r.length - 1]);
}
function lr(e) {
  exports.DEBUG && console.log(e.step, "POP[]"), e.stack.pop();
}
function Hs(e) {
  exports.DEBUG && console.log(e.step, "CLEAR[]"), e.stack.length = 0;
}
function zs(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "SWAP[]"), r.push(t), r.push(n);
}
function Ws(e) {
  var r = e.stack;
  exports.DEBUG && console.log(e.step, "DEPTH[]"), r.push(r.length);
}
function _s(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "LOOPCALL[]", t, n);
  var a = e.ip, s = e.prog;
  e.prog = e.funcs[t];
  for (var i = 0; i < n; i++)
    Te(e), exports.DEBUG && console.log(
      ++e.step,
      i + 1 < n ? "next loopcall" : "done loopcall",
      i
    );
  e.ip = a, e.prog = s;
}
function Vs(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "CALL[]", r);
  var t = e.ip, n = e.prog;
  e.prog = e.funcs[r], Te(e), e.ip = t, e.prog = n, exports.DEBUG && console.log(++e.step, "returning from", r);
}
function Xs(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "CINDEX[]", t), r.push(r[r.length - t]);
}
function qs(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "MINDEX[]", t), r.push(r.splice(r.length - t, 1)[0]);
}
function Ys(e) {
  if (e.env !== "fpgm")
    throw new Error("FDEF not allowed here");
  var r = e.stack, t = e.prog, n = e.ip, a = r.pop(), s = n;
  for (exports.DEBUG && console.log(e.step, "FDEF[]", a); t[++n] !== 45; )
    ;
  e.ip = n, e.funcs[a] = t.slice(s + 1, n);
}
function ot(e, r) {
  var t = r.stack.pop(), n = r.z0[t], a = r.fv, s = r.pv;
  exports.DEBUG && console.log(r.step, "MDAP[" + e + "]", t);
  var i = s.distance(n, Ae);
  e && (i = r.round(i)), a.setRelative(n, Ae, i, s), a.touch(n), r.rp0 = r.rp1 = t;
}
function ut(e, r) {
  var t = r.z2, n = t.length - 2, a, s, i;
  exports.DEBUG && console.log(r.step, "IUP[" + e.axis + "]");
  for (var u = 0; u < n; u++)
    a = t[u], !e.touched(a) && (s = a.prevTouched(e), s !== a && (i = a.nextTouched(e), s === i && e.setRelative(a, a, e.distance(s, s, !1, !0), e, !0), e.interpolate(a, s, i, e)));
}
function lt(e, r) {
  for (var t = r.stack, n = e ? r.rp1 : r.rp2, a = (e ? r.z0 : r.z1)[n], s = r.fv, i = r.pv, u = r.loop, o = r.z2; u--; ) {
    var l = t.pop(), f = o[l], h = i.distance(a, a, !1, !0);
    s.setRelative(f, f, h, i), s.touch(f), exports.DEBUG && console.log(
      r.step,
      (r.loop > 1 ? "loop " + (r.loop - u) + ": " : "") + "SHP[" + (e ? "rp1" : "rp2") + "]",
      l
    );
  }
  r.loop = 1;
}
function ft(e, r) {
  var t = r.stack, n = e ? r.rp1 : r.rp2, a = (e ? r.z0 : r.z1)[n], s = r.fv, i = r.pv, u = t.pop(), o = r.z2[r.contours[u]], l = o;
  exports.DEBUG && console.log(r.step, "SHC[" + e + "]", u);
  var f = i.distance(a, a, !1, !0);
  do
    l !== a && s.setRelative(l, l, f, i), l = l.nextPointOnContour;
  while (l !== o);
}
function pt(e, r) {
  var t = r.stack, n = e ? r.rp1 : r.rp2, a = (e ? r.z0 : r.z1)[n], s = r.fv, i = r.pv, u = t.pop();
  exports.DEBUG && console.log(r.step, "SHZ[" + e + "]", u);
  var o;
  switch (u) {
    case 0:
      o = r.tZone;
      break;
    case 1:
      o = r.gZone;
      break;
    default:
      throw new Error("Invalid zone");
  }
  for (var l, f = i.distance(a, a, !1, !0), h = o.length - 2, p = 0; p < h; p++)
    l = o[p], s.setRelative(l, l, f, i);
}
function Zs(e) {
  for (var r = e.stack, t = e.loop, n = e.fv, a = r.pop() / 64, s = e.z2; t--; ) {
    var i = r.pop(), u = s[i];
    exports.DEBUG && console.log(
      e.step,
      (e.loop > 1 ? "loop " + (e.loop - t) + ": " : "") + "SHPIX[]",
      i,
      a
    ), n.setRelative(u, u, a), n.touch(u);
  }
  e.loop = 1;
}
function Qs(e) {
  for (var r = e.stack, t = e.rp1, n = e.rp2, a = e.loop, s = e.z0[t], i = e.z1[n], u = e.fv, o = e.dpv, l = e.z2; a--; ) {
    var f = r.pop(), h = l[f];
    exports.DEBUG && console.log(
      e.step,
      (e.loop > 1 ? "loop " + (e.loop - a) + ": " : "") + "IP[]",
      f,
      t,
      "<->",
      n
    ), u.interpolate(h, s, i, o), u.touch(h);
  }
  e.loop = 1;
}
function ht(e, r) {
  var t = r.stack, n = t.pop() / 64, a = t.pop(), s = r.z1[a], i = r.z0[r.rp0], u = r.fv, o = r.pv;
  u.setRelative(s, i, n, o), u.touch(s), exports.DEBUG && console.log(r.step, "MSIRP[" + e + "]", n, a), r.rp1 = r.rp0, r.rp2 = a, e && (r.rp0 = a);
}
function Ks(e) {
  for (var r = e.stack, t = e.rp0, n = e.z0[t], a = e.loop, s = e.fv, i = e.pv, u = e.z1; a--; ) {
    var o = r.pop(), l = u[o];
    exports.DEBUG && console.log(
      e.step,
      (e.loop > 1 ? "loop " + (e.loop - a) + ": " : "") + "ALIGNRP[]",
      o
    ), s.setRelative(l, n, 0, i), s.touch(l);
  }
  e.loop = 1;
}
function Js(e) {
  exports.DEBUG && console.log(e.step, "RTDG[]"), e.round = vs;
}
function ct(e, r) {
  var t = r.stack, n = t.pop(), a = t.pop(), s = r.z0[a], i = r.fv, u = r.pv, o = r.cvt[n];
  exports.DEBUG && console.log(
    r.step,
    "MIAP[" + e + "]",
    n,
    "(",
    o,
    ")",
    a
  );
  var l = u.distance(s, Ae);
  e && (Math.abs(l - o) < r.cvCutIn && (l = o), l = r.round(l)), i.setRelative(s, Ae, l, u), r.zp0 === 0 && (s.xo = s.x, s.yo = s.y), i.touch(s), r.rp0 = r.rp1 = a;
}
function js(e) {
  var r = e.prog, t = e.ip, n = e.stack, a = r[++t];
  exports.DEBUG && console.log(e.step, "NPUSHB[]", a);
  for (var s = 0; s < a; s++)
    n.push(r[++t]);
  e.ip = t;
}
function $s(e) {
  var r = e.ip, t = e.prog, n = e.stack, a = t[++r];
  exports.DEBUG && console.log(e.step, "NPUSHW[]", a);
  for (var s = 0; s < a; s++) {
    var i = t[++r] << 8 | t[++r];
    i & 32768 && (i = -((i ^ 65535) + 1)), n.push(i);
  }
  e.ip = r;
}
function ei(e) {
  var r = e.stack, t = e.store;
  t || (t = e.store = []);
  var n = r.pop(), a = r.pop();
  exports.DEBUG && console.log(e.step, "WS", n, a), t[a] = n;
}
function ri(e) {
  var r = e.stack, t = e.store, n = r.pop();
  exports.DEBUG && console.log(e.step, "RS", n);
  var a = t && t[n] || 0;
  r.push(a);
}
function ti(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "WCVTP", t, n), e.cvt[n] = t / 64;
}
function ni(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "RCVT", t), r.push(e.cvt[t] * 64);
}
function vt(e, r) {
  var t = r.stack, n = t.pop(), a = r.z2[n];
  exports.DEBUG && console.log(r.step, "GC[" + e + "]", n), t.push(r.dpv.distance(a, Ae, e, !1) * 64);
}
function dt(e, r) {
  var t = r.stack, n = t.pop(), a = t.pop(), s = r.z1[n], i = r.z0[a], u = r.dpv.distance(i, s, e, e);
  exports.DEBUG && console.log(r.step, "MD[" + e + "]", n, a, "->", u), r.stack.push(Math.round(u * 64));
}
function ai(e) {
  exports.DEBUG && console.log(e.step, "MPPEM[]"), e.stack.push(e.ppem);
}
function si(e) {
  exports.DEBUG && console.log(e.step, "FLIPON[]"), e.autoFlip = !0;
}
function ii(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "LT[]", t, n), r.push(n < t ? 1 : 0);
}
function oi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "LTEQ[]", t, n), r.push(n <= t ? 1 : 0);
}
function ui(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "GT[]", t, n), r.push(n > t ? 1 : 0);
}
function li(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "GTEQ[]", t, n), r.push(n >= t ? 1 : 0);
}
function fi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "EQ[]", t, n), r.push(t === n ? 1 : 0);
}
function pi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "NEQ[]", t, n), r.push(t !== n ? 1 : 0);
}
function hi(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "ODD[]", t), r.push(Math.trunc(t) % 2 ? 1 : 0);
}
function ci(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "EVEN[]", t), r.push(Math.trunc(t) % 2 ? 0 : 1);
}
function vi(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "IF[]", r), r || (vn(e, !0), exports.DEBUG && console.log(e.step, "EIF[]"));
}
function di(e) {
  exports.DEBUG && console.log(e.step, "EIF[]");
}
function gi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "AND[]", t, n), r.push(t && n ? 1 : 0);
}
function mi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "OR[]", t, n), r.push(t || n ? 1 : 0);
}
function xi(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "NOT[]", t), r.push(t ? 0 : 1);
}
function fr(e, r) {
  var t = r.stack, n = t.pop(), a = r.fv, s = r.pv, i = r.ppem, u = r.deltaBase + (e - 1) * 16, o = r.deltaShift, l = r.z0;
  exports.DEBUG && console.log(r.step, "DELTAP[" + e + "]", n, t);
  for (var f = 0; f < n; f++) {
    var h = t.pop(), p = t.pop(), c = u + ((p & 240) >> 4);
    if (c === i) {
      var d = (p & 15) - 8;
      d >= 0 && d++, exports.DEBUG && console.log(r.step, "DELTAPFIX", h, "by", d * o);
      var b = l[h];
      a.setRelative(b, b, d * o, s);
    }
  }
}
function yi(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "SDB[]", t), e.deltaBase = t;
}
function bi(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "SDS[]", t), e.deltaShift = Math.pow(0.5, t);
}
function Si(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "ADD[]", t, n), r.push(n + t);
}
function Ti(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "SUB[]", t, n), r.push(n - t);
}
function ki(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "DIV[]", t, n), r.push(n * 64 / t);
}
function Fi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "MUL[]", t, n), r.push(n * t / 64);
}
function Ui(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "ABS[]", t), r.push(Math.abs(t));
}
function Ci(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "NEG[]", t), r.push(-t);
}
function Ei(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "FLOOR[]", t), r.push(Math.floor(t / 64) * 64);
}
function Oi(e) {
  var r = e.stack, t = r.pop();
  exports.DEBUG && console.log(e.step, "CEILING[]", t), r.push(Math.ceil(t / 64) * 64);
}
function Ve(e, r) {
  var t = r.stack, n = t.pop();
  exports.DEBUG && console.log(r.step, "ROUND[]"), t.push(r.round(n / 64) * 64);
}
function wi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "WCVTF[]", t, n), e.cvt[n] = t * e.ppem / e.font.unitsPerEm;
}
function pr(e, r) {
  var t = r.stack, n = t.pop(), a = r.ppem, s = r.deltaBase + (e - 1) * 16, i = r.deltaShift;
  exports.DEBUG && console.log(r.step, "DELTAC[" + e + "]", n, t);
  for (var u = 0; u < n; u++) {
    var o = t.pop(), l = t.pop(), f = s + ((l & 240) >> 4);
    if (f === a) {
      var h = (l & 15) - 8;
      h >= 0 && h++;
      var p = h * i;
      exports.DEBUG && console.log(r.step, "DELTACFIX", o, "by", p), r.cvt[o] += p;
    }
  }
}
function Li(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "SROUND[]", r), e.round = cn;
  var t;
  switch (r & 192) {
    case 0:
      t = 0.5;
      break;
    case 64:
      t = 1;
      break;
    case 128:
      t = 2;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  switch (e.srPeriod = t, r & 48) {
    case 0:
      e.srPhase = 0;
      break;
    case 16:
      e.srPhase = 0.25 * t;
      break;
    case 32:
      e.srPhase = 0.5 * t;
      break;
    case 48:
      e.srPhase = 0.75 * t;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  r &= 15, r === 0 ? e.srThreshold = 0 : e.srThreshold = (r / 8 - 0.5) * t;
}
function Ri(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "S45ROUND[]", r), e.round = cn;
  var t;
  switch (r & 192) {
    case 0:
      t = Math.sqrt(2) / 2;
      break;
    case 64:
      t = Math.sqrt(2);
      break;
    case 128:
      t = 2 * Math.sqrt(2);
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  switch (e.srPeriod = t, r & 48) {
    case 0:
      e.srPhase = 0;
      break;
    case 16:
      e.srPhase = 0.25 * t;
      break;
    case 32:
      e.srPhase = 0.5 * t;
      break;
    case 48:
      e.srPhase = 0.75 * t;
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  r &= 15, r === 0 ? e.srThreshold = 0 : e.srThreshold = (r / 8 - 0.5) * t;
}
function Di(e) {
  exports.DEBUG && console.log(e.step, "ROFF[]"), e.round = cs;
}
function Ai(e) {
  exports.DEBUG && console.log(e.step, "RUTG[]"), e.round = gs;
}
function Ii(e) {
  exports.DEBUG && console.log(e.step, "RDTG[]"), e.round = ms;
}
function Bi(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "SCANCTRL[]", r);
}
function gt(e, r) {
  var t = r.stack, n = t.pop(), a = t.pop(), s = r.z2[n], i = r.z1[a];
  exports.DEBUG && console.log(r.step, "SDPVTL[" + e + "]", n, a);
  var u, o;
  e ? (u = s.y - i.y, o = i.x - s.x) : (u = i.x - s.x, o = i.y - s.y), r.dpv = Pe(u, o);
}
function Mi(e) {
  var r = e.stack, t = r.pop(), n = 0;
  exports.DEBUG && console.log(e.step, "GETINFO[]", t), t & 1 && (n = 35), t & 32 && (n |= 4096), r.push(n);
}
function Pi(e) {
  var r = e.stack, t = r.pop(), n = r.pop(), a = r.pop();
  exports.DEBUG && console.log(e.step, "ROLL[]"), r.push(n), r.push(t), r.push(a);
}
function Gi(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "MAX[]", t, n), r.push(Math.max(n, t));
}
function Ni(e) {
  var r = e.stack, t = r.pop(), n = r.pop();
  exports.DEBUG && console.log(e.step, "MIN[]", t, n), r.push(Math.min(n, t));
}
function Hi(e) {
  var r = e.stack.pop();
  exports.DEBUG && console.log(e.step, "SCANTYPE[]", r);
}
function zi(e) {
  var r = e.stack.pop(), t = e.stack.pop();
  switch (exports.DEBUG && console.log(e.step, "INSTCTRL[]", r, t), r) {
    case 1:
      e.inhibitGridFit = !!t;
      return;
    case 2:
      e.ignoreCvt = !!t;
      return;
    default:
      throw new Error("invalid INSTCTRL[] selector");
  }
}
function he(e, r) {
  var t = r.stack, n = r.prog, a = r.ip;
  exports.DEBUG && console.log(r.step, "PUSHB[" + e + "]");
  for (var s = 0; s < e; s++)
    t.push(n[++a]);
  r.ip = a;
}
function ce(e, r) {
  var t = r.ip, n = r.prog, a = r.stack;
  exports.DEBUG && console.log(r.ip, "PUSHW[" + e + "]");
  for (var s = 0; s < e; s++) {
    var i = n[++t] << 8 | n[++t];
    i & 32768 && (i = -((i ^ 65535) + 1)), a.push(i);
  }
  r.ip = t;
}
function F(e, r, t, n, a, s) {
  var i = s.stack, u = e && i.pop(), o = i.pop(), l = s.rp0, f = s.z0[l], h = s.z1[o], p = s.minDis, c = s.fv, d = s.dpv, b, g, x, C;
  g = b = d.distance(h, f, !0, !0), x = g >= 0 ? 1 : -1, g = Math.abs(g), e && (C = s.cvt[u], n && Math.abs(g - C) < s.cvCutIn && (g = C)), t && g < p && (g = p), n && (g = s.round(g)), c.setRelative(h, f, x * g, d), c.touch(h), exports.DEBUG && console.log(
    s.step,
    (e ? "MIRP[" : "MDRP[") + (r ? "M" : "m") + (t ? ">" : "_") + (n ? "R" : "_") + (a === 0 ? "Gr" : a === 1 ? "Bl" : a === 2 ? "Wh" : "") + "]",
    e ? u + "(" + s.cvt[u] + "," + C + ")" : "",
    o,
    "(d =",
    b,
    "->",
    x * g,
    ")"
  ), s.rp1 = s.rp0, s.rp2 = o, r && (s.rp0 = o);
}
ln = [
  /* 0x00 */
  tt.bind(void 0, le),
  /* 0x01 */
  tt.bind(void 0, oe),
  /* 0x02 */
  nt.bind(void 0, le),
  /* 0x03 */
  nt.bind(void 0, oe),
  /* 0x04 */
  at.bind(void 0, le),
  /* 0x05 */
  at.bind(void 0, oe),
  /* 0x06 */
  st.bind(void 0, 0),
  /* 0x07 */
  st.bind(void 0, 1),
  /* 0x08 */
  it.bind(void 0, 0),
  /* 0x09 */
  it.bind(void 0, 1),
  /* 0x0A */
  ys,
  /* 0x0B */
  bs,
  /* 0x0C */
  Ss,
  /* 0x0D */
  Ts,
  /* 0x0E */
  ks,
  /* 0x0F */
  Fs,
  /* 0x10 */
  Us,
  /* 0x11 */
  Cs,
  /* 0x12 */
  Es,
  /* 0x13 */
  Os,
  /* 0x14 */
  ws,
  /* 0x15 */
  Ls,
  /* 0x16 */
  Rs,
  /* 0x17 */
  Ds,
  /* 0x18 */
  As,
  /* 0x19 */
  Is,
  /* 0x1A */
  Bs,
  /* 0x1B */
  Ms,
  /* 0x1C */
  Ps,
  /* 0x1D */
  Gs,
  /* 0x1E */
  void 0,
  // TODO SSWCI
  /* 0x1F */
  void 0,
  // TODO SSW
  /* 0x20 */
  Ns,
  /* 0x21 */
  lr,
  /* 0x22 */
  Hs,
  /* 0x23 */
  zs,
  /* 0x24 */
  Ws,
  /* 0x25 */
  Xs,
  /* 0x26 */
  qs,
  /* 0x27 */
  void 0,
  // TODO ALIGNPTS
  /* 0x28 */
  void 0,
  /* 0x29 */
  void 0,
  // TODO UTP
  /* 0x2A */
  _s,
  /* 0x2B */
  Vs,
  /* 0x2C */
  Ys,
  /* 0x2D */
  void 0,
  // ENDF (eaten by FDEF)
  /* 0x2E */
  ot.bind(void 0, 0),
  /* 0x2F */
  ot.bind(void 0, 1),
  /* 0x30 */
  ut.bind(void 0, le),
  /* 0x31 */
  ut.bind(void 0, oe),
  /* 0x32 */
  lt.bind(void 0, 0),
  /* 0x33 */
  lt.bind(void 0, 1),
  /* 0x34 */
  ft.bind(void 0, 0),
  /* 0x35 */
  ft.bind(void 0, 1),
  /* 0x36 */
  pt.bind(void 0, 0),
  /* 0x37 */
  pt.bind(void 0, 1),
  /* 0x38 */
  Zs,
  /* 0x39 */
  Qs,
  /* 0x3A */
  ht.bind(void 0, 0),
  /* 0x3B */
  ht.bind(void 0, 1),
  /* 0x3C */
  Ks,
  /* 0x3D */
  Js,
  /* 0x3E */
  ct.bind(void 0, 0),
  /* 0x3F */
  ct.bind(void 0, 1),
  /* 0x40 */
  js,
  /* 0x41 */
  $s,
  /* 0x42 */
  ei,
  /* 0x43 */
  ri,
  /* 0x44 */
  ti,
  /* 0x45 */
  ni,
  /* 0x46 */
  vt.bind(void 0, 0),
  /* 0x47 */
  vt.bind(void 0, 1),
  /* 0x48 */
  void 0,
  // TODO SCFS
  /* 0x49 */
  dt.bind(void 0, 0),
  /* 0x4A */
  dt.bind(void 0, 1),
  /* 0x4B */
  ai,
  /* 0x4C */
  void 0,
  // TODO MPS
  /* 0x4D */
  si,
  /* 0x4E */
  void 0,
  // TODO FLIPOFF
  /* 0x4F */
  void 0,
  // TODO DEBUG
  /* 0x50 */
  ii,
  /* 0x51 */
  oi,
  /* 0x52 */
  ui,
  /* 0x53 */
  li,
  /* 0x54 */
  fi,
  /* 0x55 */
  pi,
  /* 0x56 */
  hi,
  /* 0x57 */
  ci,
  /* 0x58 */
  vi,
  /* 0x59 */
  di,
  /* 0x5A */
  gi,
  /* 0x5B */
  mi,
  /* 0x5C */
  xi,
  /* 0x5D */
  fr.bind(void 0, 1),
  /* 0x5E */
  yi,
  /* 0x5F */
  bi,
  /* 0x60 */
  Si,
  /* 0x61 */
  Ti,
  /* 0x62 */
  ki,
  /* 0x63 */
  Fi,
  /* 0x64 */
  Ui,
  /* 0x65 */
  Ci,
  /* 0x66 */
  Ei,
  /* 0x67 */
  Oi,
  /* 0x68 */
  Ve.bind(void 0, 0),
  /* 0x69 */
  Ve.bind(void 0, 1),
  /* 0x6A */
  Ve.bind(void 0, 2),
  /* 0x6B */
  Ve.bind(void 0, 3),
  /* 0x6C */
  void 0,
  // TODO NROUND[ab]
  /* 0x6D */
  void 0,
  // TODO NROUND[ab]
  /* 0x6E */
  void 0,
  // TODO NROUND[ab]
  /* 0x6F */
  void 0,
  // TODO NROUND[ab]
  /* 0x70 */
  wi,
  /* 0x71 */
  fr.bind(void 0, 2),
  /* 0x72 */
  fr.bind(void 0, 3),
  /* 0x73 */
  pr.bind(void 0, 1),
  /* 0x74 */
  pr.bind(void 0, 2),
  /* 0x75 */
  pr.bind(void 0, 3),
  /* 0x76 */
  Li,
  /* 0x77 */
  Ri,
  /* 0x78 */
  void 0,
  // TODO JROT[]
  /* 0x79 */
  void 0,
  // TODO JROF[]
  /* 0x7A */
  Di,
  /* 0x7B */
  void 0,
  /* 0x7C */
  Ai,
  /* 0x7D */
  Ii,
  /* 0x7E */
  lr,
  // actually SANGW, supposed to do only a pop though
  /* 0x7F */
  lr,
  // actually AA, supposed to do only a pop though
  /* 0x80 */
  void 0,
  // TODO FLIPPT
  /* 0x81 */
  void 0,
  // TODO FLIPRGON
  /* 0x82 */
  void 0,
  // TODO FLIPRGOFF
  /* 0x83 */
  void 0,
  /* 0x84 */
  void 0,
  /* 0x85 */
  Bi,
  /* 0x86 */
  gt.bind(void 0, 0),
  /* 0x87 */
  gt.bind(void 0, 1),
  /* 0x88 */
  Mi,
  /* 0x89 */
  void 0,
  // TODO IDEF
  /* 0x8A */
  Pi,
  /* 0x8B */
  Gi,
  /* 0x8C */
  Ni,
  /* 0x8D */
  Hi,
  /* 0x8E */
  zi,
  /* 0x8F */
  void 0,
  /* 0x90 */
  void 0,
  /* 0x91 */
  void 0,
  /* 0x92 */
  void 0,
  /* 0x93 */
  void 0,
  /* 0x94 */
  void 0,
  /* 0x95 */
  void 0,
  /* 0x96 */
  void 0,
  /* 0x97 */
  void 0,
  /* 0x98 */
  void 0,
  /* 0x99 */
  void 0,
  /* 0x9A */
  void 0,
  /* 0x9B */
  void 0,
  /* 0x9C */
  void 0,
  /* 0x9D */
  void 0,
  /* 0x9E */
  void 0,
  /* 0x9F */
  void 0,
  /* 0xA0 */
  void 0,
  /* 0xA1 */
  void 0,
  /* 0xA2 */
  void 0,
  /* 0xA3 */
  void 0,
  /* 0xA4 */
  void 0,
  /* 0xA5 */
  void 0,
  /* 0xA6 */
  void 0,
  /* 0xA7 */
  void 0,
  /* 0xA8 */
  void 0,
  /* 0xA9 */
  void 0,
  /* 0xAA */
  void 0,
  /* 0xAB */
  void 0,
  /* 0xAC */
  void 0,
  /* 0xAD */
  void 0,
  /* 0xAE */
  void 0,
  /* 0xAF */
  void 0,
  /* 0xB0 */
  he.bind(void 0, 1),
  /* 0xB1 */
  he.bind(void 0, 2),
  /* 0xB2 */
  he.bind(void 0, 3),
  /* 0xB3 */
  he.bind(void 0, 4),
  /* 0xB4 */
  he.bind(void 0, 5),
  /* 0xB5 */
  he.bind(void 0, 6),
  /* 0xB6 */
  he.bind(void 0, 7),
  /* 0xB7 */
  he.bind(void 0, 8),
  /* 0xB8 */
  ce.bind(void 0, 1),
  /* 0xB9 */
  ce.bind(void 0, 2),
  /* 0xBA */
  ce.bind(void 0, 3),
  /* 0xBB */
  ce.bind(void 0, 4),
  /* 0xBC */
  ce.bind(void 0, 5),
  /* 0xBD */
  ce.bind(void 0, 6),
  /* 0xBE */
  ce.bind(void 0, 7),
  /* 0xBF */
  ce.bind(void 0, 8),
  /* 0xC0 */
  F.bind(void 0, 0, 0, 0, 0, 0),
  /* 0xC1 */
  F.bind(void 0, 0, 0, 0, 0, 1),
  /* 0xC2 */
  F.bind(void 0, 0, 0, 0, 0, 2),
  /* 0xC3 */
  F.bind(void 0, 0, 0, 0, 0, 3),
  /* 0xC4 */
  F.bind(void 0, 0, 0, 0, 1, 0),
  /* 0xC5 */
  F.bind(void 0, 0, 0, 0, 1, 1),
  /* 0xC6 */
  F.bind(void 0, 0, 0, 0, 1, 2),
  /* 0xC7 */
  F.bind(void 0, 0, 0, 0, 1, 3),
  /* 0xC8 */
  F.bind(void 0, 0, 0, 1, 0, 0),
  /* 0xC9 */
  F.bind(void 0, 0, 0, 1, 0, 1),
  /* 0xCA */
  F.bind(void 0, 0, 0, 1, 0, 2),
  /* 0xCB */
  F.bind(void 0, 0, 0, 1, 0, 3),
  /* 0xCC */
  F.bind(void 0, 0, 0, 1, 1, 0),
  /* 0xCD */
  F.bind(void 0, 0, 0, 1, 1, 1),
  /* 0xCE */
  F.bind(void 0, 0, 0, 1, 1, 2),
  /* 0xCF */
  F.bind(void 0, 0, 0, 1, 1, 3),
  /* 0xD0 */
  F.bind(void 0, 0, 1, 0, 0, 0),
  /* 0xD1 */
  F.bind(void 0, 0, 1, 0, 0, 1),
  /* 0xD2 */
  F.bind(void 0, 0, 1, 0, 0, 2),
  /* 0xD3 */
  F.bind(void 0, 0, 1, 0, 0, 3),
  /* 0xD4 */
  F.bind(void 0, 0, 1, 0, 1, 0),
  /* 0xD5 */
  F.bind(void 0, 0, 1, 0, 1, 1),
  /* 0xD6 */
  F.bind(void 0, 0, 1, 0, 1, 2),
  /* 0xD7 */
  F.bind(void 0, 0, 1, 0, 1, 3),
  /* 0xD8 */
  F.bind(void 0, 0, 1, 1, 0, 0),
  /* 0xD9 */
  F.bind(void 0, 0, 1, 1, 0, 1),
  /* 0xDA */
  F.bind(void 0, 0, 1, 1, 0, 2),
  /* 0xDB */
  F.bind(void 0, 0, 1, 1, 0, 3),
  /* 0xDC */
  F.bind(void 0, 0, 1, 1, 1, 0),
  /* 0xDD */
  F.bind(void 0, 0, 1, 1, 1, 1),
  /* 0xDE */
  F.bind(void 0, 0, 1, 1, 1, 2),
  /* 0xDF */
  F.bind(void 0, 0, 1, 1, 1, 3),
  /* 0xE0 */
  F.bind(void 0, 1, 0, 0, 0, 0),
  /* 0xE1 */
  F.bind(void 0, 1, 0, 0, 0, 1),
  /* 0xE2 */
  F.bind(void 0, 1, 0, 0, 0, 2),
  /* 0xE3 */
  F.bind(void 0, 1, 0, 0, 0, 3),
  /* 0xE4 */
  F.bind(void 0, 1, 0, 0, 1, 0),
  /* 0xE5 */
  F.bind(void 0, 1, 0, 0, 1, 1),
  /* 0xE6 */
  F.bind(void 0, 1, 0, 0, 1, 2),
  /* 0xE7 */
  F.bind(void 0, 1, 0, 0, 1, 3),
  /* 0xE8 */
  F.bind(void 0, 1, 0, 1, 0, 0),
  /* 0xE9 */
  F.bind(void 0, 1, 0, 1, 0, 1),
  /* 0xEA */
  F.bind(void 0, 1, 0, 1, 0, 2),
  /* 0xEB */
  F.bind(void 0, 1, 0, 1, 0, 3),
  /* 0xEC */
  F.bind(void 0, 1, 0, 1, 1, 0),
  /* 0xED */
  F.bind(void 0, 1, 0, 1, 1, 1),
  /* 0xEE */
  F.bind(void 0, 1, 0, 1, 1, 2),
  /* 0xEF */
  F.bind(void 0, 1, 0, 1, 1, 3),
  /* 0xF0 */
  F.bind(void 0, 1, 1, 0, 0, 0),
  /* 0xF1 */
  F.bind(void 0, 1, 1, 0, 0, 1),
  /* 0xF2 */
  F.bind(void 0, 1, 1, 0, 0, 2),
  /* 0xF3 */
  F.bind(void 0, 1, 1, 0, 0, 3),
  /* 0xF4 */
  F.bind(void 0, 1, 1, 0, 1, 0),
  /* 0xF5 */
  F.bind(void 0, 1, 1, 0, 1, 1),
  /* 0xF6 */
  F.bind(void 0, 1, 1, 0, 1, 2),
  /* 0xF7 */
  F.bind(void 0, 1, 1, 0, 1, 3),
  /* 0xF8 */
  F.bind(void 0, 1, 1, 1, 0, 0),
  /* 0xF9 */
  F.bind(void 0, 1, 1, 1, 0, 1),
  /* 0xFA */
  F.bind(void 0, 1, 1, 1, 0, 2),
  /* 0xFB */
  F.bind(void 0, 1, 1, 1, 0, 3),
  /* 0xFC */
  F.bind(void 0, 1, 1, 1, 1, 0),
  /* 0xFD */
  F.bind(void 0, 1, 1, 1, 1, 1),
  /* 0xFE */
  F.bind(void 0, 1, 1, 1, 1, 2),
  /* 0xFF */
  F.bind(void 0, 1, 1, 1, 1, 3)
];
function Ee(e) {
  this.char = e, this.state = {}, this.activeState = null;
}
function Rr(e, r, t) {
  this.contextName = t, this.startIndex = e, this.endOffset = r;
}
function Wi(e, r, t) {
  this.contextName = e, this.openRange = null, this.ranges = [], this.checkStart = r, this.checkEnd = t;
}
function re(e, r) {
  this.context = e, this.index = r, this.length = e.length, this.current = e[r], this.backtrack = e.slice(0, r), this.lookahead = e.slice(r + 1);
}
function rr(e) {
  this.eventId = e, this.subscribers = [];
}
function _i(e) {
  var r = this, t = [
    "start",
    "end",
    "next",
    "newToken",
    "contextStart",
    "contextEnd",
    "insertToken",
    "removeToken",
    "removeRange",
    "replaceToken",
    "replaceRange",
    "composeRUD",
    "updateContextsRanges"
  ];
  t.forEach(function(a) {
    Object.defineProperty(r.events, a, {
      value: new rr(a)
    });
  }), e && t.forEach(function(a) {
    var s = e[a];
    typeof s == "function" && r.events[a].subscribe(s);
  });
  var n = [
    "insertToken",
    "removeToken",
    "removeRange",
    "replaceToken",
    "replaceRange",
    "composeRUD"
  ];
  n.forEach(function(a) {
    r.events[a].subscribe(
      r.updateContextsRanges
    );
  });
}
function P(e) {
  this.tokens = [], this.registeredContexts = {}, this.contextCheckers = [], this.events = {}, this.registeredModifiers = [], _i.call(this, e);
}
Ee.prototype.setState = function(e, r) {
  return this.state[e] = r, this.activeState = { key: e, value: this.state[e] }, this.activeState;
};
Ee.prototype.getState = function(e) {
  return this.state[e] || null;
};
P.prototype.inboundIndex = function(e) {
  return e >= 0 && e < this.tokens.length;
};
P.prototype.composeRUD = function(e) {
  var r = this, t = !0, n = e.map(function(s) {
    return r[s[0]].apply(r, s.slice(1).concat(t));
  }), a = function(s) {
    return typeof s == "object" && s.hasOwnProperty("FAIL");
  };
  if (n.every(a))
    return {
      FAIL: "composeRUD: one or more operations hasn't completed successfully",
      report: n.filter(a)
    };
  this.dispatch("composeRUD", [n.filter(function(s) {
    return !a(s);
  })]);
};
P.prototype.replaceRange = function(e, r, t, n) {
  r = r !== null ? r : this.tokens.length;
  var a = t.every(function(i) {
    return i instanceof Ee;
  });
  if (!isNaN(e) && this.inboundIndex(e) && a) {
    var s = this.tokens.splice.apply(
      this.tokens,
      [e, r].concat(t)
    );
    return n || this.dispatch("replaceToken", [e, r, t]), [s, t];
  } else
    return { FAIL: "replaceRange: invalid tokens or startIndex." };
};
P.prototype.replaceToken = function(e, r, t) {
  if (!isNaN(e) && this.inboundIndex(e) && r instanceof Ee) {
    var n = this.tokens.splice(e, 1, r);
    return t || this.dispatch("replaceToken", [e, r]), [n[0], r];
  } else
    return { FAIL: "replaceToken: invalid token or index." };
};
P.prototype.removeRange = function(e, r, t) {
  r = isNaN(r) ? this.tokens.length : r;
  var n = this.tokens.splice(e, r);
  return t || this.dispatch("removeRange", [n, e, r]), n;
};
P.prototype.removeToken = function(e, r) {
  if (!isNaN(e) && this.inboundIndex(e)) {
    var t = this.tokens.splice(e, 1);
    return r || this.dispatch("removeToken", [t, e]), t;
  } else
    return { FAIL: "removeToken: invalid token index." };
};
P.prototype.insertToken = function(e, r, t) {
  var n = e.every(
    function(a) {
      return a instanceof Ee;
    }
  );
  return n ? (this.tokens.splice.apply(
    this.tokens,
    [r, 0].concat(e)
  ), t || this.dispatch("insertToken", [e, r]), e) : { FAIL: "insertToken: invalid token(s)." };
};
P.prototype.registerModifier = function(e, r, t) {
  this.events.newToken.subscribe(function(n, a) {
    var s = [n, a], i = r === null || r.apply(this, s) === !0, u = [n, a];
    if (i) {
      var o = t.apply(this, u);
      n.setState(e, o);
    }
  }), this.registeredModifiers.push(e);
};
rr.prototype.subscribe = function(e) {
  return typeof e == "function" ? this.subscribers.push(e) - 1 : { FAIL: "invalid '" + this.eventId + "' event handler" };
};
rr.prototype.unsubscribe = function(e) {
  this.subscribers.splice(e, 1);
};
re.prototype.setCurrentIndex = function(e) {
  this.index = e, this.current = this.context[e], this.backtrack = this.context.slice(0, e), this.lookahead = this.context.slice(e + 1);
};
re.prototype.get = function(e) {
  switch (!0) {
    case e === 0:
      return this.current;
    case (e < 0 && Math.abs(e) <= this.backtrack.length):
      return this.backtrack.slice(e)[0];
    case (e > 0 && e <= this.lookahead.length):
      return this.lookahead[e - 1];
    default:
      return null;
  }
};
P.prototype.rangeToText = function(e) {
  if (e instanceof Rr)
    return this.getRangeTokens(e).map(function(r) {
      return r.char;
    }).join("");
};
P.prototype.getText = function() {
  return this.tokens.map(function(e) {
    return e.char;
  }).join("");
};
P.prototype.getContext = function(e) {
  var r = this.registeredContexts[e];
  return r || null;
};
P.prototype.on = function(e, r) {
  var t = this.events[e];
  return t ? t.subscribe(r) : null;
};
P.prototype.dispatch = function(e, r) {
  var t = this, n = this.events[e];
  n instanceof rr && n.subscribers.forEach(function(a) {
    a.apply(t, r || []);
  });
};
P.prototype.registerContextChecker = function(e, r, t) {
  if (this.getContext(e))
    return {
      FAIL: "context name '" + e + "' is already registered."
    };
  if (typeof r != "function")
    return {
      FAIL: "missing context start check."
    };
  if (typeof t != "function")
    return {
      FAIL: "missing context end check."
    };
  var n = new Wi(
    e,
    r,
    t
  );
  return this.registeredContexts[e] = n, this.contextCheckers.push(n), n;
};
P.prototype.getRangeTokens = function(e) {
  var r = e.startIndex + e.endOffset;
  return [].concat(
    this.tokens.slice(e.startIndex, r)
  );
};
P.prototype.getContextRanges = function(e) {
  var r = this.getContext(e);
  return r ? r.ranges : { FAIL: "context checker '" + e + "' is not registered." };
};
P.prototype.resetContextsRanges = function() {
  var e = this.registeredContexts;
  for (var r in e)
    if (e.hasOwnProperty(r)) {
      var t = e[r];
      t.ranges = [];
    }
};
P.prototype.updateContextsRanges = function() {
  this.resetContextsRanges();
  for (var e = this.tokens.map(function(n) {
    return n.char;
  }), r = 0; r < e.length; r++) {
    var t = new re(e, r);
    this.runContextCheck(t);
  }
  this.dispatch("updateContextsRanges", [this.registeredContexts]);
};
P.prototype.setEndOffset = function(e, r) {
  var t = this.getContext(r).openRange.startIndex, n = new Rr(t, e, r), a = this.getContext(r).ranges;
  return n.rangeId = r + "." + a.length, a.push(n), this.getContext(r).openRange = null, n;
};
P.prototype.runContextCheck = function(e) {
  var r = this, t = e.index;
  this.contextCheckers.forEach(function(n) {
    var a = n.contextName, s = r.getContext(a).openRange;
    if (!s && n.checkStart(e) && (s = new Rr(t, null, a), r.getContext(a).openRange = s, r.dispatch("contextStart", [a, t])), s && n.checkEnd(e)) {
      var i = t - s.startIndex + 1, u = r.setEndOffset(i, a);
      r.dispatch("contextEnd", [a, u]);
    }
  });
};
P.prototype.tokenize = function(e) {
  this.tokens = [], this.resetContextsRanges();
  var r = Array.from(e);
  this.dispatch("start");
  for (var t = 0; t < r.length; t++) {
    var n = r[t], a = new re(r, t);
    this.dispatch("next", [a]), this.runContextCheck(a);
    var s = new Ee(n);
    this.tokens.push(s), this.dispatch("newToken", [s, a]);
  }
  return this.dispatch("end", [this.tokens]), this.tokens;
};
function ge(e) {
  return /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/.test(e);
}
function dn(e) {
  return /[\u0630\u0690\u0621\u0631\u0661\u0671\u0622\u0632\u0672\u0692\u06C2\u0623\u0673\u0693\u06C3\u0624\u0694\u06C4\u0625\u0675\u0695\u06C5\u06E5\u0676\u0696\u06C6\u0627\u0677\u0697\u06C7\u0648\u0688\u0698\u06C8\u0689\u0699\u06C9\u068A\u06CA\u066B\u068B\u06CB\u068C\u068D\u06CD\u06FD\u068E\u06EE\u06FE\u062F\u068F\u06CF\u06EF]/.test(e);
}
function me(e) {
  return /[\u0600-\u0605\u060C-\u060E\u0610-\u061B\u061E\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/.test(e);
}
function Ye(e) {
  return /[A-z]/.test(e);
}
function Vi(e) {
  return /\s/.test(e);
}
function $(e) {
  this.font = e, this.features = {};
}
function be(e) {
  this.id = e.id, this.tag = e.tag, this.substitution = e.substitution;
}
function Ge(e, r) {
  if (!e)
    return -1;
  switch (r.format) {
    case 1:
      return r.glyphs.indexOf(e);
    case 2:
      for (var t = r.ranges, n = 0; n < t.length; n++) {
        var a = t[n];
        if (e >= a.start && e <= a.end) {
          var s = e - a.start;
          return a.index + s;
        }
      }
      break;
    default:
      return -1;
  }
  return -1;
}
function Xi(e, r) {
  var t = Ge(e, r.coverage);
  return t === -1 ? null : e + r.deltaGlyphId;
}
function qi(e, r) {
  var t = Ge(e, r.coverage);
  return t === -1 ? null : r.substitute[t];
}
function hr(e, r) {
  for (var t = [], n = 0; n < e.length; n++) {
    var a = e[n], s = r.current;
    s = Array.isArray(s) ? s[0] : s;
    var i = Ge(s, a);
    i !== -1 && t.push(i);
  }
  return t.length !== e.length ? -1 : t;
}
function Yi(e, r) {
  var t = r.inputCoverage.length + r.lookaheadCoverage.length + r.backtrackCoverage.length;
  if (e.context.length < t)
    return [];
  var n = hr(
    r.inputCoverage,
    e
  );
  if (n === -1)
    return [];
  var a = r.inputCoverage.length - 1;
  if (e.lookahead.length < r.lookaheadCoverage.length)
    return [];
  for (var s = e.lookahead.slice(a); s.length && me(s[0].char); )
    s.shift();
  var i = new re(s, 0), u = hr(
    r.lookaheadCoverage,
    i
  ), o = [].concat(e.backtrack);
  for (o.reverse(); o.length && me(o[0].char); )
    o.shift();
  if (o.length < r.backtrackCoverage.length)
    return [];
  var l = new re(o, 0), f = hr(
    r.backtrackCoverage,
    l
  ), h = n.length === r.inputCoverage.length && u.length === r.lookaheadCoverage.length && f.length === r.backtrackCoverage.length, p = [];
  if (h)
    for (var c = 0; c < r.lookupRecords.length; c++)
      for (var d = r.lookupRecords[c], b = d.lookupListIndex, g = this.getLookupByIndex(b), x = 0; x < g.subtables.length; x++) {
        var C = g.subtables[x], S = this.getLookupMethod(g, C), L = this.getSubstitutionType(g, C);
        if (L === "12")
          for (var O = 0; O < n.length; O++) {
            var R = e.get(O), k = S(R);
            k && p.push(k);
          }
      }
  return p;
}
function Zi(e, r) {
  var t = e.current, n = Ge(t, r.coverage);
  if (n === -1)
    return null;
  for (var a, s = r.ligatureSets[n], i = 0; i < s.length; i++) {
    a = s[i];
    for (var u = 0; u < a.components.length; u++) {
      var o = e.lookahead[u], l = a.components[u];
      if (o !== l)
        break;
      if (u === a.components.length - 1)
        return a;
    }
  }
  return null;
}
function Qi(e, r) {
  var t = Ge(e, r.coverage);
  return t === -1 ? null : r.sequences[t];
}
$.prototype.getDefaultScriptFeaturesIndexes = function() {
  for (var e = this.font.tables.gsub.scripts, r = 0; r < e.length; r++) {
    var t = e[r];
    if (t.tag === "DFLT")
      return t.script.defaultLangSys.featureIndexes;
  }
  return [];
};
$.prototype.getScriptFeaturesIndexes = function(e) {
  var r = this.font.tables;
  if (!r.gsub)
    return [];
  if (!e)
    return this.getDefaultScriptFeaturesIndexes();
  for (var t = this.font.tables.gsub.scripts, n = 0; n < t.length; n++) {
    var a = t[n];
    if (a.tag === e && a.script.defaultLangSys)
      return a.script.defaultLangSys.featureIndexes;
    var s = a.langSysRecords;
    if (s)
      for (var i = 0; i < s.length; i++) {
        var u = s[i];
        if (u.tag === e) {
          var o = u.langSys;
          return o.featureIndexes;
        }
      }
  }
  return this.getDefaultScriptFeaturesIndexes();
};
$.prototype.mapTagsToFeatures = function(e, r) {
  for (var t = {}, n = 0; n < e.length; n++) {
    var a = e[n].tag, s = e[n].feature;
    t[a] = s;
  }
  this.features[r].tags = t;
};
$.prototype.getScriptFeatures = function(e) {
  var r = this.features[e];
  if (this.features.hasOwnProperty(e))
    return r;
  var t = this.getScriptFeaturesIndexes(e);
  if (!t)
    return null;
  var n = this.font.tables.gsub;
  return r = t.map(function(a) {
    return n.features[a];
  }), this.features[e] = r, this.mapTagsToFeatures(r, e), r;
};
$.prototype.getSubstitutionType = function(e, r) {
  var t = e.lookupType.toString(), n = r.substFormat.toString();
  return t + n;
};
$.prototype.getLookupMethod = function(e, r) {
  var t = this, n = this.getSubstitutionType(e, r);
  switch (n) {
    case "11":
      return function(a) {
        return Xi.apply(
          t,
          [a, r]
        );
      };
    case "12":
      return function(a) {
        return qi.apply(
          t,
          [a, r]
        );
      };
    case "63":
      return function(a) {
        return Yi.apply(
          t,
          [a, r]
        );
      };
    case "41":
      return function(a) {
        return Zi.apply(
          t,
          [a, r]
        );
      };
    case "21":
      return function(a) {
        return Qi.apply(
          t,
          [a, r]
        );
      };
    default:
      throw new Error(
        "lookupType: " + e.lookupType + " - substFormat: " + r.substFormat + " is not yet supported"
      );
  }
};
$.prototype.lookupFeature = function(e) {
  var r = e.contextParams, t = r.index, n = this.getFeature({
    tag: e.tag,
    script: e.script
  });
  if (!n)
    return new Error(
      "font '" + this.font.names.fullName.en + "' doesn't support feature '" + e.tag + "' for script '" + e.script + "'."
    );
  for (var a = this.getFeatureLookups(n), s = [].concat(r.context), i = 0; i < a.length; i++)
    for (var u = a[i], o = this.getLookupSubtables(u), l = 0; l < o.length; l++) {
      var f = o[l], h = this.getSubstitutionType(u, f), p = this.getLookupMethod(u, f), c = void 0;
      switch (h) {
        case "11":
          c = p(r.current), c && s.splice(t, 1, new be({
            id: 11,
            tag: e.tag,
            substitution: c
          }));
          break;
        case "12":
          c = p(r.current), c && s.splice(t, 1, new be({
            id: 12,
            tag: e.tag,
            substitution: c
          }));
          break;
        case "63":
          c = p(r), Array.isArray(c) && c.length && s.splice(t, 1, new be({
            id: 63,
            tag: e.tag,
            substitution: c
          }));
          break;
        case "41":
          c = p(r), c && s.splice(t, 1, new be({
            id: 41,
            tag: e.tag,
            substitution: c
          }));
          break;
        case "21":
          c = p(r.current), c && s.splice(t, 1, new be({
            id: 21,
            tag: e.tag,
            substitution: c
          }));
          break;
      }
      r = new re(s, t), !(Array.isArray(c) && !c.length) && (c = null);
    }
  return s.length ? s : null;
};
$.prototype.supports = function(e) {
  if (!e.script)
    return !1;
  this.getScriptFeatures(e.script);
  var r = this.features.hasOwnProperty(e.script);
  if (!e.tag)
    return r;
  var t = this.features[e.script].some(function(n) {
    return n.tag === e.tag;
  });
  return r && t;
};
$.prototype.getLookupSubtables = function(e) {
  return e.subtables || null;
};
$.prototype.getLookupByIndex = function(e) {
  var r = this.font.tables.gsub.lookups;
  return r[e] || null;
};
$.prototype.getFeatureLookups = function(e) {
  return e.lookupListIndexes.map(this.getLookupByIndex.bind(this));
};
$.prototype.getFeature = function(r) {
  if (!this.font)
    return { FAIL: "No font was found" };
  this.features.hasOwnProperty(r.script) || this.getScriptFeatures(r.script);
  var t = this.features[r.script];
  return t ? t.tags[r.tag] ? this.features[r.script].tags[r.tag] : null : { FAIL: "No feature for script " + r.script };
};
function Ki(e) {
  var r = e.current, t = e.get(-1);
  return (
    // ? arabic first char
    t === null && ge(r) || // ? arabic char preceded with a non arabic char
    !ge(t) && ge(r)
  );
}
function Ji(e) {
  var r = e.get(1);
  return (
    // ? last arabic char
    r === null || // ? next char is not arabic
    !ge(r)
  );
}
var ji = {
  startCheck: Ki,
  endCheck: Ji
};
function $i(e) {
  var r = e.current, t = e.get(-1);
  return (
    // ? an arabic char preceded with a non arabic char
    (ge(r) || me(r)) && !ge(t)
  );
}
function eo(e) {
  var r = e.get(1);
  switch (!0) {
    case r === null:
      return !0;
    case (!ge(r) && !me(r)):
      var t = Vi(r);
      if (!t)
        return !0;
      if (t) {
        var n = !1;
        if (n = e.lookahead.some(
          function(a) {
            return ge(a) || me(a);
          }
        ), !n)
          return !0;
      }
      break;
    default:
      return !1;
  }
}
var ro = {
  startCheck: $i,
  endCheck: eo
};
function to(e, r, t) {
  r[t].setState(e.tag, e.substitution);
}
function no(e, r, t) {
  r[t].setState(e.tag, e.substitution);
}
function ao(e, r, t) {
  e.substitution.forEach(function(n, a) {
    var s = r[t + a];
    s.setState(e.tag, n);
  });
}
function so(e, r, t) {
  var n = r[t];
  n.setState(e.tag, e.substitution.ligGlyph);
  for (var a = e.substitution.components.length, s = 0; s < a; s++)
    n = r[t + s + 1], n.setState("deleted", !0);
}
var mt = {
  11: to,
  12: no,
  63: ao,
  41: so
};
function Dr(e, r, t) {
  e instanceof be && mt[e.id] && mt[e.id](e, r, t);
}
function io(e) {
  for (var r = [].concat(e.backtrack), t = r.length - 1; t >= 0; t--) {
    var n = r[t], a = dn(n), s = me(n);
    if (!a && !s)
      return !0;
    if (a)
      return !1;
  }
  return !1;
}
function oo(e) {
  if (dn(e.current))
    return !1;
  for (var r = 0; r < e.lookahead.length; r++) {
    var t = e.lookahead[r], n = me(t);
    if (!n)
      return !0;
  }
  return !1;
}
function uo(e) {
  var r = this, t = "arab", n = this.featuresTags[t], a = this.tokenizer.getRangeTokens(e);
  if (a.length !== 1) {
    var s = new re(
      a.map(
        function(u) {
          return u.getState("glyphIndex");
        }
      ),
      0
    ), i = new re(
      a.map(
        function(u) {
          return u.char;
        }
      ),
      0
    );
    a.forEach(function(u, o) {
      if (!me(u.char)) {
        s.setCurrentIndex(o), i.setCurrentIndex(o);
        var l = 0;
        io(i) && (l |= 1), oo(i) && (l |= 2);
        var f;
        switch (l) {
          case 1:
            f = "fina";
            break;
          case 2:
            f = "init";
            break;
          case 3:
            f = "medi";
            break;
        }
        if (n.indexOf(f) !== -1) {
          var h = r.query.lookupFeature({
            tag: f,
            script: t,
            contextParams: s
          });
          if (h instanceof Error)
            return console.info(h.message);
          h.forEach(function(p, c) {
            p instanceof be && (Dr(p, a, c), s.context[c] = p.substitution);
          });
        }
      }
    });
  }
}
function xt(e, r) {
  var t = e.map(function(n) {
    return n.activeState.value;
  });
  return new re(t, 0);
}
function lo(e) {
  var r = this, t = "arab", n = this.tokenizer.getRangeTokens(e), a = xt(n);
  a.context.forEach(function(s, i) {
    a.setCurrentIndex(i);
    var u = r.query.lookupFeature({
      tag: "rlig",
      script: t,
      contextParams: a
    });
    u.length && (u.forEach(
      function(o) {
        return Dr(o, n, i);
      }
    ), a = xt(n));
  });
}
function fo(e) {
  var r = e.current, t = e.get(-1);
  return (
    // ? latin first char
    t === null && Ye(r) || // ? latin char preceded with a non latin char
    !Ye(t) && Ye(r)
  );
}
function po(e) {
  var r = e.get(1);
  return (
    // ? last latin char
    r === null || // ? next char is not latin
    !Ye(r)
  );
}
var ho = {
  startCheck: fo,
  endCheck: po
};
function yt(e, r) {
  var t = e.map(function(n) {
    return n.activeState.value;
  });
  return new re(t, 0);
}
function co(e) {
  var r = this, t = "latn", n = this.tokenizer.getRangeTokens(e), a = yt(n);
  a.context.forEach(function(s, i) {
    a.setCurrentIndex(i);
    var u = r.query.lookupFeature({
      tag: "liga",
      script: t,
      contextParams: a
    });
    u.length && (u.forEach(
      function(o) {
        return Dr(o, n, i);
      }
    ), a = yt(n));
  });
}
function ae(e) {
  this.baseDir = e || "ltr", this.tokenizer = new P(), this.featuresTags = {};
}
ae.prototype.setText = function(e) {
  this.text = e;
};
ae.prototype.contextChecks = {
  latinWordCheck: ho,
  arabicWordCheck: ji,
  arabicSentenceCheck: ro
};
function cr(e) {
  var r = this.contextChecks[e + "Check"];
  return this.tokenizer.registerContextChecker(
    e,
    r.startCheck,
    r.endCheck
  );
}
function vo() {
  return cr.call(this, "latinWord"), cr.call(this, "arabicWord"), cr.call(this, "arabicSentence"), this.tokenizer.tokenize(this.text);
}
function go() {
  var e = this, r = this.tokenizer.getContextRanges("arabicSentence");
  r.forEach(function(t) {
    var n = e.tokenizer.getRangeTokens(t);
    e.tokenizer.replaceRange(
      t.startIndex,
      t.endOffset,
      n.reverse()
    );
  });
}
ae.prototype.registerFeatures = function(e, r) {
  var t = this, n = r.filter(
    function(a) {
      return t.query.supports({ script: e, tag: a });
    }
  );
  this.featuresTags.hasOwnProperty(e) ? this.featuresTags[e] = this.featuresTags[e].concat(n) : this.featuresTags[e] = n;
};
ae.prototype.applyFeatures = function(e, r) {
  if (!e)
    throw new Error(
      "No valid font was provided to apply features"
    );
  this.query || (this.query = new $(e));
  for (var t = 0; t < r.length; t++) {
    var n = r[t];
    this.query.supports({ script: n.script }) && this.registerFeatures(n.script, n.tags);
  }
};
ae.prototype.registerModifier = function(e, r, t) {
  this.tokenizer.registerModifier(e, r, t);
};
function Ar() {
  if (this.tokenizer.registeredModifiers.indexOf("glyphIndex") === -1)
    throw new Error(
      "glyphIndex modifier is required to apply arabic presentation features."
    );
}
function mo() {
  var e = this, r = "arab";
  if (this.featuresTags.hasOwnProperty(r)) {
    Ar.call(this);
    var t = this.tokenizer.getContextRanges("arabicWord");
    t.forEach(function(n) {
      uo.call(e, n);
    });
  }
}
function xo() {
  var e = this, r = "arab";
  if (this.featuresTags.hasOwnProperty(r)) {
    var t = this.featuresTags[r];
    if (t.indexOf("rlig") !== -1) {
      Ar.call(this);
      var n = this.tokenizer.getContextRanges("arabicWord");
      n.forEach(function(a) {
        lo.call(e, a);
      });
    }
  }
}
function yo() {
  var e = this, r = "latn";
  if (this.featuresTags.hasOwnProperty(r)) {
    var t = this.featuresTags[r];
    if (t.indexOf("liga") !== -1) {
      Ar.call(this);
      var n = this.tokenizer.getContextRanges("latinWord");
      n.forEach(function(a) {
        co.call(e, a);
      });
    }
  }
}
ae.prototype.checkContextReady = function(e) {
  return !!this.tokenizer.getContext(e);
};
ae.prototype.applyFeaturesToContexts = function() {
  this.checkContextReady("arabicWord") && (mo.call(this), xo.call(this)), this.checkContextReady("latinWord") && yo.call(this), this.checkContextReady("arabicSentence") && go.call(this);
};
ae.prototype.processText = function(e) {
  (!this.text || this.text !== e) && (this.setText(e), vo.call(this), this.applyFeaturesToContexts());
};
ae.prototype.getBidiText = function(e) {
  return this.processText(e), this.tokenizer.getText();
};
ae.prototype.getTextGlyphs = function(e) {
  this.processText(e);
  for (var r = [], t = 0; t < this.tokenizer.tokens.length; t++) {
    var n = this.tokenizer.tokens[t];
    if (!n.state.deleted) {
      var a = n.activeState.value;
      r.push(Array.isArray(a) ? a[0] : a);
    }
  }
  return r;
};
function D(e) {
  e = e || {}, e.tables = e.tables || {}, e.empty || (Oe(e.familyName, "When creating a new Font object, familyName is required."), Oe(e.styleName, "When creating a new Font object, styleName is required."), Oe(e.unitsPerEm, "When creating a new Font object, unitsPerEm is required."), Oe(e.ascender, "When creating a new Font object, ascender is required."), Oe(e.descender <= 0, "When creating a new Font object, negative descender value is required."), this.names = {
    fontFamily: { en: e.familyName || " " },
    fontSubfamily: { en: e.styleName || " " },
    fullName: { en: e.fullName || e.familyName + " " + e.styleName },
    // postScriptName may not contain any whitespace
    postScriptName: { en: e.postScriptName || (e.familyName + e.styleName).replace(/\s/g, "") },
    designer: { en: e.designer || " " },
    designerURL: { en: e.designerURL || " " },
    manufacturer: { en: e.manufacturer || " " },
    manufacturerURL: { en: e.manufacturerURL || " " },
    license: { en: e.license || " " },
    licenseURL: { en: e.licenseURL || " " },
    version: { en: e.version || "Version 0.1" },
    description: { en: e.description || " " },
    copyright: { en: e.copyright || " " },
    trademark: { en: e.trademark || " " }
  }, this.unitsPerEm = e.unitsPerEm || 1e3, this.ascender = e.ascender, this.descender = e.descender, this.createdTimestamp = e.createdTimestamp, this.tables = Object.assign(e.tables, {
    os2: Object.assign({
      usWeightClass: e.weightClass || this.usWeightClasses.MEDIUM,
      usWidthClass: e.widthClass || this.usWidthClasses.MEDIUM,
      fsSelection: e.fsSelection || this.fsSelectionValues.REGULAR
    }, e.tables.os2)
  })), this.supported = !0, this.glyphs = new ue.GlyphSet(this, e.glyphs || []), this.encoding = new Dt(this), this.position = new Be(this), this.substitution = new j(this), this.tables = this.tables || {}, this._push = null, this._hmtxTableData = {}, Object.defineProperty(this, "hinting", {
    get: function() {
      if (this._hinting)
        return this._hinting;
      if (this.outlinesFormat === "truetype")
        return this._hinting = new pn(this);
    }
  });
}
D.prototype.hasChar = function(e) {
  return this.encoding.charToGlyphIndex(e) !== null;
};
D.prototype.charToGlyphIndex = function(e) {
  return this.encoding.charToGlyphIndex(e);
};
D.prototype.charToGlyph = function(e) {
  var r = this.charToGlyphIndex(e), t = this.glyphs.get(r);
  return t || (t = this.glyphs.get(0)), t;
};
D.prototype.updateFeatures = function(e) {
  return this.defaultRenderOptions.features.map(function(r) {
    return r.script === "latn" ? {
      script: "latn",
      tags: r.tags.filter(function(t) {
        return e[t];
      })
    } : r;
  });
};
D.prototype.stringToGlyphs = function(e, r) {
  var t = this, n = new ae(), a = function(h) {
    return t.charToGlyphIndex(h.char);
  };
  n.registerModifier("glyphIndex", null, a);
  var s = r ? this.updateFeatures(r.features) : this.defaultRenderOptions.features;
  n.applyFeatures(this, s);
  for (var i = n.getTextGlyphs(e), u = i.length, o = new Array(u), l = this.glyphs.get(0), f = 0; f < u; f += 1)
    o[f] = this.glyphs.get(i[f]) || l;
  return o;
};
D.prototype.nameToGlyphIndex = function(e) {
  return this.glyphNames.nameToGlyphIndex(e);
};
D.prototype.nameToGlyph = function(e) {
  var r = this.nameToGlyphIndex(e), t = this.glyphs.get(r);
  return t || (t = this.glyphs.get(0)), t;
};
D.prototype.glyphIndexToName = function(e) {
  return this.glyphNames.glyphIndexToName ? this.glyphNames.glyphIndexToName(e) : "";
};
D.prototype.getKerningValue = function(e, r) {
  e = e.index || e, r = r.index || r;
  var t = this.position.defaultKerningTables;
  return t ? this.position.getKerningValue(t, e, r) : this.kerningPairs[e + "," + r] || 0;
};
D.prototype.defaultRenderOptions = {
  kerning: !0,
  features: [
    /**
     * these 4 features are required to render Arabic text properly
     * and shouldn't be turned off when rendering arabic text.
     */
    { script: "arab", tags: ["init", "medi", "fina", "rlig"] },
    { script: "latn", tags: ["liga", "rlig"] }
  ]
};
D.prototype.forEachGlyph = function(e, r, t, n, a, s) {
  r = r !== void 0 ? r : 0, t = t !== void 0 ? t : 0, n = n !== void 0 ? n : 72, a = Object.assign({}, this.defaultRenderOptions, a);
  var i = 1 / this.unitsPerEm * n, u = this.stringToGlyphs(e, a), o;
  if (a.kerning) {
    var l = a.script || this.position.getDefaultScriptName();
    o = this.position.getKerningTables(l, a.language);
  }
  for (var f = 0; f < u.length; f += 1) {
    var h = u[f];
    if (s.call(this, h, r, t, n, a), h.advanceWidth && (r += h.advanceWidth * i), a.kerning && f < u.length - 1) {
      var p = o ? this.position.getKerningValue(o, h.index, u[f + 1].index) : this.getKerningValue(h, u[f + 1]);
      r += p * i;
    }
    a.letterSpacing ? r += a.letterSpacing * n : a.tracking && (r += a.tracking / 1e3 * n);
  }
  return r;
};
D.prototype.getPath = function(e, r, t, n, a) {
  var s = new H();
  return this.forEachGlyph(e, r, t, n, a, function(i, u, o, l) {
    var f = i.getPath(u, o, l, a, this);
    s.extend(f);
  }), s;
};
D.prototype.getPaths = function(e, r, t, n, a) {
  var s = [];
  return this.forEachGlyph(e, r, t, n, a, function(i, u, o, l) {
    var f = i.getPath(u, o, l, a, this);
    s.push(f);
  }), s;
};
D.prototype.getAdvanceWidth = function(e, r, t) {
  return this.forEachGlyph(e, 0, 0, r, t, function() {
  });
};
D.prototype.draw = function(e, r, t, n, a, s) {
  this.getPath(r, t, n, a, s).draw(e);
};
D.prototype.drawPoints = function(e, r, t, n, a, s) {
  this.forEachGlyph(r, t, n, a, s, function(i, u, o, l) {
    i.drawPoints(e, u, o, l);
  });
};
D.prototype.drawMetrics = function(e, r, t, n, a, s) {
  this.forEachGlyph(r, t, n, a, s, function(i, u, o, l) {
    i.drawMetrics(e, u, o, l);
  });
};
D.prototype.getEnglishName = function(e) {
  var r = this.names[e];
  if (r)
    return r.en;
};
D.prototype.validate = function() {
  var e = this;
  function r(n, a) {
  }
  function t(n) {
    var a = e.getEnglishName(n);
    a && a.trim().length > 0;
  }
  t("fontFamily"), t("weightName"), t("manufacturer"), t("copyright"), t("version"), this.unitsPerEm > 0;
};
D.prototype.toTables = function() {
  return ss.fontToTable(this);
};
D.prototype.toBuffer = function() {
  return console.warn("Font.toBuffer is deprecated. Use Font.toArrayBuffer instead."), this.toArrayBuffer();
};
D.prototype.toArrayBuffer = function() {
  for (var e = this.toTables(), r = e.encode(), t = new ArrayBuffer(r.length), n = new Uint8Array(t), a = 0; a < r.length; a++)
    n[a] = r[a];
  return t;
};
D.prototype.download = function(e) {
  var r = this.getEnglishName("fontFamily"), t = this.getEnglishName("fontSubfamily");
  e = e || r.replace(/\s/g, "") + "-" + t + ".otf";
  var n = this.toArrayBuffer();
  if (os())
    if (window.URL = window.URL || window.webkitURL, window.URL) {
      var a = new DataView(n), s = new Blob([a], { type: "font/opentype" }), i = document.createElement("a");
      i.href = window.URL.createObjectURL(s), i.download = e;
      var u = document.createEvent("MouseEvents");
      u.initEvent("click", !0, !1), i.dispatchEvent(u);
    } else
      console.warn("Font file could not be downloaded. Try using a different browser.");
  else {
    var o = require("fs"), l = us(n);
    o.writeFileSync(e, l);
  }
};
D.prototype.fsSelectionValues = {
  ITALIC: 1,
  //1
  UNDERSCORE: 2,
  //2
  NEGATIVE: 4,
  //4
  OUTLINED: 8,
  //8
  STRIKEOUT: 16,
  //16
  BOLD: 32,
  //32
  REGULAR: 64,
  //64
  USER_TYPO_METRICS: 128,
  //128
  WWS: 256,
  //256
  OBLIQUE: 512
  //512
};
D.prototype.usWidthClasses = {
  ULTRA_CONDENSED: 1,
  EXTRA_CONDENSED: 2,
  CONDENSED: 3,
  SEMI_CONDENSED: 4,
  MEDIUM: 5,
  SEMI_EXPANDED: 6,
  EXPANDED: 7,
  EXTRA_EXPANDED: 8,
  ULTRA_EXPANDED: 9
};
D.prototype.usWeightClasses = {
  THIN: 100,
  EXTRA_LIGHT: 200,
  LIGHT: 300,
  NORMAL: 400,
  MEDIUM: 500,
  SEMI_BOLD: 600,
  BOLD: 700,
  EXTRA_BOLD: 800,
  BLACK: 900
};
function gn(e, r) {
  var t = JSON.stringify(e), n = 256;
  for (var a in r) {
    var s = parseInt(a);
    if (!(!s || s < 256)) {
      if (JSON.stringify(r[a]) === t)
        return s;
      n <= s && (n = s + 1);
    }
  }
  return r[n] = e, n;
}
function bo(e, r, t) {
  var n = gn(r.name, t);
  return [
    { name: "tag_" + e, type: "TAG", value: r.tag },
    { name: "minValue_" + e, type: "FIXED", value: r.minValue << 16 },
    { name: "defaultValue_" + e, type: "FIXED", value: r.defaultValue << 16 },
    { name: "maxValue_" + e, type: "FIXED", value: r.maxValue << 16 },
    { name: "flags_" + e, type: "USHORT", value: 0 },
    { name: "nameID_" + e, type: "USHORT", value: n }
  ];
}
function So(e, r, t) {
  var n = {}, a = new U.Parser(e, r);
  return n.tag = a.parseTag(), n.minValue = a.parseFixed(), n.defaultValue = a.parseFixed(), n.maxValue = a.parseFixed(), a.skip("uShort", 1), n.name = t[a.parseUShort()] || {}, n;
}
function To(e, r, t, n) {
  for (var a = gn(r.name, n), s = [
    { name: "nameID_" + e, type: "USHORT", value: a },
    { name: "flags_" + e, type: "USHORT", value: 0 }
  ], i = 0; i < t.length; ++i) {
    var u = t[i].tag;
    s.push({
      name: "axis_" + e + " " + u,
      type: "FIXED",
      value: r.coordinates[u] << 16
    });
  }
  return s;
}
function ko(e, r, t, n) {
  var a = {}, s = new U.Parser(e, r);
  a.name = n[s.parseUShort()] || {}, s.skip("uShort", 1), a.coordinates = {};
  for (var i = 0; i < t.length; ++i)
    a.coordinates[t[i].tag] = s.parseFixed();
  return a;
}
function Fo(e, r) {
  var t = new T.Table("fvar", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "offsetToData", type: "USHORT", value: 0 },
    { name: "countSizePairs", type: "USHORT", value: 2 },
    { name: "axisCount", type: "USHORT", value: e.axes.length },
    { name: "axisSize", type: "USHORT", value: 20 },
    { name: "instanceCount", type: "USHORT", value: e.instances.length },
    { name: "instanceSize", type: "USHORT", value: 4 + e.axes.length * 4 }
  ]);
  t.offsetToData = t.sizeOf();
  for (var n = 0; n < e.axes.length; n++)
    t.fields = t.fields.concat(bo(n, e.axes[n], r));
  for (var a = 0; a < e.instances.length; a++)
    t.fields = t.fields.concat(To(a, e.instances[a], e.axes, r));
  return t;
}
function Uo(e, r, t) {
  var n = new U.Parser(e, r), a = n.parseULong();
  E.argument(a === 65536, "Unsupported fvar table version.");
  var s = n.parseOffset16();
  n.skip("uShort", 1);
  for (var i = n.parseUShort(), u = n.parseUShort(), o = n.parseUShort(), l = n.parseUShort(), f = [], h = 0; h < i; h++)
    f.push(So(e, r + s + h * u, t));
  for (var p = [], c = r + s + i * u, d = 0; d < o; d++)
    p.push(ko(e, c + d * l, f, t));
  return { axes: f, instances: p };
}
var Co = { make: Fo, parse: Uo }, Eo = function() {
  return {
    coverage: this.parsePointer(v.coverage),
    attachPoints: this.parseList(v.pointer(v.uShortList))
  };
}, Oo = function() {
  var e = this.parseUShort();
  if (E.argument(
    e === 1 || e === 2 || e === 3,
    "Unsupported CaretValue table version."
  ), e === 1)
    return { coordinate: this.parseShort() };
  if (e === 2)
    return { pointindex: this.parseShort() };
  if (e === 3)
    return { coordinate: this.parseShort() };
}, wo = function() {
  return this.parseList(v.pointer(Oo));
}, Lo = function() {
  return {
    coverage: this.parsePointer(v.coverage),
    ligGlyphs: this.parseList(v.pointer(wo))
  };
}, Ro = function() {
  return this.parseUShort(), this.parseList(v.pointer(v.coverage));
};
function Do(e, r) {
  r = r || 0;
  var t = new v(e, r), n = t.parseVersion(1);
  E.argument(
    n === 1 || n === 1.2 || n === 1.3,
    "Unsupported GDEF table version."
  );
  var a = {
    version: n,
    classDef: t.parsePointer(v.classDef),
    attachList: t.parsePointer(Eo),
    ligCaretList: t.parsePointer(Lo),
    markAttachClassDef: t.parsePointer(v.classDef)
  };
  return n >= 1.2 && (a.markGlyphSets = t.parsePointer(Ro)), a;
}
var Ao = { parse: Do }, te = new Array(10);
te[1] = function() {
  var r = this.offset + this.relativeOffset, t = this.parseUShort();
  if (t === 1)
    return {
      posFormat: 1,
      coverage: this.parsePointer(v.coverage),
      value: this.parseValueRecord()
    };
  if (t === 2)
    return {
      posFormat: 2,
      coverage: this.parsePointer(v.coverage),
      values: this.parseValueRecordList()
    };
  E.assert(!1, "0x" + r.toString(16) + ": GPOS lookup type 1 format must be 1 or 2.");
};
te[2] = function() {
  var r = this.offset + this.relativeOffset, t = this.parseUShort();
  E.assert(t === 1 || t === 2, "0x" + r.toString(16) + ": GPOS lookup type 2 format must be 1 or 2.");
  var n = this.parsePointer(v.coverage), a = this.parseUShort(), s = this.parseUShort();
  if (t === 1)
    return {
      posFormat: t,
      coverage: n,
      valueFormat1: a,
      valueFormat2: s,
      pairSets: this.parseList(v.pointer(v.list(function() {
        return {
          // pairValueRecord
          secondGlyph: this.parseUShort(),
          value1: this.parseValueRecord(a),
          value2: this.parseValueRecord(s)
        };
      })))
    };
  if (t === 2) {
    var i = this.parsePointer(v.classDef), u = this.parsePointer(v.classDef), o = this.parseUShort(), l = this.parseUShort();
    return {
      // Class Pair Adjustment
      posFormat: t,
      coverage: n,
      valueFormat1: a,
      valueFormat2: s,
      classDef1: i,
      classDef2: u,
      class1Count: o,
      class2Count: l,
      classRecords: this.parseList(o, v.list(l, function() {
        return {
          value1: this.parseValueRecord(a),
          value2: this.parseValueRecord(s)
        };
      }))
    };
  }
};
te[3] = function() {
  return { error: "GPOS Lookup 3 not supported" };
};
te[4] = function() {
  return { error: "GPOS Lookup 4 not supported" };
};
te[5] = function() {
  return { error: "GPOS Lookup 5 not supported" };
};
te[6] = function() {
  return { error: "GPOS Lookup 6 not supported" };
};
te[7] = function() {
  return { error: "GPOS Lookup 7 not supported" };
};
te[8] = function() {
  return { error: "GPOS Lookup 8 not supported" };
};
te[9] = function() {
  return { error: "GPOS Lookup 9 not supported" };
};
function Io(e, r) {
  r = r || 0;
  var t = new v(e, r), n = t.parseVersion(1);
  return E.argument(n === 1 || n === 1.1, "Unsupported GPOS table version " + n), n === 1 ? {
    version: n,
    scripts: t.parseScriptList(),
    features: t.parseFeatureList(),
    lookups: t.parseLookupList(te)
  } : {
    version: n,
    scripts: t.parseScriptList(),
    features: t.parseFeatureList(),
    lookups: t.parseLookupList(te),
    variations: t.parseFeatureVariationsList()
  };
}
var Bo = new Array(10);
function Mo(e) {
  return new T.Table("GPOS", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "scripts", type: "TABLE", value: new T.ScriptList(e.scripts) },
    { name: "features", type: "TABLE", value: new T.FeatureList(e.features) },
    { name: "lookups", type: "TABLE", value: new T.LookupList(e.lookups, Bo) }
  ]);
}
var Po = { parse: Io, make: Mo };
function Go(e) {
  var r = {};
  e.skip("uShort");
  var t = e.parseUShort();
  E.argument(t === 0, "Unsupported kern sub-table version."), e.skip("uShort", 2);
  var n = e.parseUShort();
  e.skip("uShort", 3);
  for (var a = 0; a < n; a += 1) {
    var s = e.parseUShort(), i = e.parseUShort(), u = e.parseShort();
    r[s + "," + i] = u;
  }
  return r;
}
function No(e) {
  var r = {};
  e.skip("uShort");
  var t = e.parseULong();
  t > 1 && console.warn("Only the first kern subtable is supported."), e.skip("uLong");
  var n = e.parseUShort(), a = n & 255;
  if (e.skip("uShort"), a === 0) {
    var s = e.parseUShort();
    e.skip("uShort", 3);
    for (var i = 0; i < s; i += 1) {
      var u = e.parseUShort(), o = e.parseUShort(), l = e.parseShort();
      r[u + "," + o] = l;
    }
  }
  return r;
}
function Ho(e, r) {
  var t = new U.Parser(e, r), n = t.parseUShort();
  if (n === 0)
    return Go(t);
  if (n === 1)
    return No(t);
  throw new Error("Unsupported kern table version (" + n + ").");
}
var zo = { parse: Ho };
function Wo(e, r, t, n) {
  for (var a = new U.Parser(e, r), s = n ? a.parseUShort : a.parseULong, i = [], u = 0; u < t + 1; u += 1) {
    var o = s.call(a);
    n && (o *= 2), i.push(o);
  }
  return i;
}
var _o = { parse: Wo };
function Vo(e, r) {
  var t = require("fs");
  t.readFile(e, function(n, a) {
    if (n)
      return r(n.message);
    r(null, nn(a));
  });
}
function Xo(e, r) {
  var t = new XMLHttpRequest();
  t.open("get", e, !0), t.responseType = "arraybuffer", t.onload = function() {
    return t.response ? r(null, t.response) : r("Font could not be loaded: " + t.statusText);
  }, t.onerror = function() {
    r("Font could not be loaded");
  }, t.send();
}
function bt(e, r) {
  for (var t = [], n = 12, a = 0; a < r; a += 1) {
    var s = U.getTag(e, n), i = U.getULong(e, n + 4), u = U.getULong(e, n + 8), o = U.getULong(e, n + 12);
    t.push({ tag: s, checksum: i, offset: u, length: o, compression: !1 }), n += 16;
  }
  return t;
}
function qo(e, r) {
  for (var t = [], n = 44, a = 0; a < r; a += 1) {
    var s = U.getTag(e, n), i = U.getULong(e, n + 4), u = U.getULong(e, n + 8), o = U.getULong(e, n + 12), l = void 0;
    u < o ? l = "WOFF" : l = !1, t.push({
      tag: s,
      offset: i,
      compression: l,
      compressedLength: u,
      length: o
    }), n += 20;
  }
  return t;
}
function G(e, r) {
  if (r.compression === "WOFF") {
    var t = new Uint8Array(e.buffer, r.offset + 2, r.compressedLength - 2), n = new Uint8Array(r.length);
    if (Mn(t, n), n.byteLength !== r.length)
      throw new Error("Decompression error: " + r.tag + " decompressed length doesn't match recorded length");
    var a = new DataView(n.buffer, 0);
    return { data: a, offset: 0 };
  } else
    return { data: e, offset: r.offset };
}
function Ir(e, r) {
  r = r ?? {};
  var t, n, a = new D({ empty: !0 }), s = new DataView(e, 0), i, u = [], o = U.getTag(s, 0);
  if (o === "\0\0\0" || o === "true" || o === "typ1")
    a.outlinesFormat = "truetype", i = U.getUShort(s, 4), u = bt(s, i);
  else if (o === "OTTO")
    a.outlinesFormat = "cff", i = U.getUShort(s, 4), u = bt(s, i);
  else if (o === "wOFF") {
    var l = U.getTag(s, 4);
    if (l === "\0\0\0")
      a.outlinesFormat = "truetype";
    else if (l === "OTTO")
      a.outlinesFormat = "cff";
    else
      throw new Error("Unsupported OpenType flavor " + o);
    i = U.getUShort(s, 12), u = qo(s, i);
  } else
    throw new Error("Unsupported OpenType signature " + o);
  for (var f, h, p, c, d, b, g, x, C, S, L, O, R = 0; R < i; R += 1) {
    var k = u[R], m = void 0;
    switch (k.tag) {
      case "cmap":
        m = G(s, k), a.tables.cmap = Rt.parse(m.data, m.offset), a.encoding = new At(a.tables.cmap);
        break;
      case "cvt ":
        m = G(s, k), O = new U.Parser(m.data, m.offset), a.tables.cvt = O.parseShortList(k.length / 2);
        break;
      case "fvar":
        h = k;
        break;
      case "fpgm":
        m = G(s, k), O = new U.Parser(m.data, m.offset), a.tables.fpgm = O.parseByteList(k.length);
        break;
      case "head":
        m = G(s, k), a.tables.head = _t.parse(m.data, m.offset), a.unitsPerEm = a.tables.head.unitsPerEm, t = a.tables.head.indexToLocFormat;
        break;
      case "hhea":
        m = G(s, k), a.tables.hhea = Vt.parse(m.data, m.offset), a.ascender = a.tables.hhea.ascender, a.descender = a.tables.hhea.descender, a.numberOfHMetrics = a.tables.hhea.numberOfHMetrics;
        break;
      case "hmtx":
        g = k;
        break;
      case "ltag":
        m = G(s, k), n = qt.parse(m.data, m.offset);
        break;
      case "maxp":
        m = G(s, k), a.tables.maxp = Yt.parse(m.data, m.offset), a.numGlyphs = a.tables.maxp.numGlyphs;
        break;
      case "name":
        S = k;
        break;
      case "OS/2":
        m = G(s, k), a.tables.os2 = Sr.parse(m.data, m.offset);
        break;
      case "post":
        m = G(s, k), a.tables.post = $t.parse(m.data, m.offset), a.glyphNames = new Er(a.tables.post);
        break;
      case "prep":
        m = G(s, k), O = new U.Parser(m.data, m.offset), a.tables.prep = O.parseByteList(k.length);
        break;
      case "glyf":
        p = k;
        break;
      case "loca":
        C = k;
        break;
      case "CFF ":
        f = k;
        break;
      case "kern":
        x = k;
        break;
      case "GDEF":
        c = k;
        break;
      case "GPOS":
        d = k;
        break;
      case "GSUB":
        b = k;
        break;
      case "meta":
        L = k;
        break;
    }
  }
  var M = G(s, S);
  if (a.tables.name = jt.parse(M.data, M.offset, n), a.names = a.tables.name, p && C) {
    var W = t === 0, z = G(s, C), K = _o.parse(z.data, z.offset, a.numGlyphs, W), Z = G(s, p);
    a.glyphs = un.parse(Z.data, Z.offset, K, a, r);
  } else if (f) {
    var B = G(s, f);
    Wt.parse(B.data, B.offset, a, r);
  } else
    throw new Error("Font doesn't contain TrueType or CFF outlines.");
  var A = G(s, g);
  if (Xt.parse(a, A.data, A.offset, a.numberOfHMetrics, a.numGlyphs, a.glyphs, r), na(a, r), x) {
    var N = G(s, x);
    a.kerningPairs = zo.parse(N.data, N.offset);
  } else
    a.kerningPairs = {};
  if (c) {
    var X = G(s, c);
    a.tables.gdef = Ao.parse(X.data, X.offset);
  }
  if (d) {
    var q = G(s, d);
    a.tables.gpos = Po.parse(q.data, q.offset), a.position.init();
  }
  if (b) {
    var _ = G(s, b);
    a.tables.gsub = en.parse(_.data, _.offset);
  }
  if (h) {
    var Q = G(s, h);
    a.tables.fvar = Co.parse(Q.data, Q.offset, a.names);
  }
  if (L) {
    var I = G(s, L);
    a.tables.meta = rn.parse(I.data, I.offset), a.metas = a.tables.meta;
  }
  return a;
}
function Yo(e, r, t) {
  t = t ?? {};
  var n = typeof window > "u", a = n && !t.isUrl ? Vo : Xo;
  return new Promise(function(s, i) {
    a(e, function(u, o) {
      if (u) {
        if (r)
          return r(u);
        i(u);
      }
      var l;
      try {
        l = Ir(o, t);
      } catch (f) {
        if (r)
          return r(f, null);
        i(f);
      }
      if (r)
        return r(null, l);
      s(l);
    });
  });
}
function Zo(e, r) {
  var t = require("fs"), n = t.readFileSync(e);
  return Ir(nn(n), r);
}
var Qo = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  Font: D,
  Glyph: J,
  Path: H,
  BoundingBox: pe,
  _parse: U,
  parse: Ir,
  load: Yo,
  loadSync: Zo
});
const mn = {
  "hand-drawn": { upright: { 400: "hand-drawn-400.ttf" } },
  marker: { upright: { 400: "marker-400.ttf" } },
  caveat: { upright: { 400: "caveat-400.ttf", 700: "caveat-700.ttf" } },
  "sans-serif": {
    upright: { 400: "sans-serif-400.ttf", 700: "sans-serif-700.ttf" },
    // Inter ships italic only as a variable font; opentype.js reads its default
    // instance (400), so Bold Italic falls back to this face — see resolveFace.
    italic: { 400: "sans-serif-italic-400.ttf" }
  },
  poppins: {
    upright: { 400: "poppins-400.ttf", 700: "poppins-700.ttf" },
    italic: { 400: "poppins-italic-400.woff", 700: "poppins-italic-700.woff" }
  },
  serif: {
    upright: { 400: "serif-400.ttf", 700: "serif-700.ttf" },
    // Merriweather's bold-italic WOFF is not parseable by opentype.js ("Data error"),
    // so it is deliberately not bundled; Bold Italic uses the 400 italic face.
    italic: { 400: "serif-italic-400.woff" }
  },
  monospace: {
    upright: { 400: "monospace-400.ttf", 700: "monospace-700.ttf" },
    italic: { 400: "monospace-italic-400.woff", 700: "monospace-italic-700.woff" }
  },
  code: {
    upright: { 400: "code-400.ttf", 700: "code-700.ttf" },
    italic: { 400: "code-italic-400.woff", 700: "code-italic-700.woff" }
  }
}, xn = 0.2, Ko = (e) => e >= 600 ? 700 : 400;
function yn(e, r, t) {
  const n = Ko(r);
  if (t && e.italic) {
    const s = e.italic[n];
    if (s) return { file: s, slant: 0 };
    const i = e.italic[400] ?? e.italic[700];
    if (i) return { file: i, slant: 0 };
  }
  const a = e.upright[n] ?? e.upright[400] ?? e.upright[700];
  return a ? { file: a, slant: t ? xn : 0 } : null;
}
function au(e, r, t) {
  const n = mn[e];
  if (!n) return null;
  const a = yn(n, r, t);
  return a ? { file: a.file, italic: a.file.includes("-italic-"), bold: a.file.includes("-700") } : null;
}
class Se extends Error {
  constructor(r) {
    super(r), this.name = "FontOutlineUnavailableError";
  }
}
function St(e) {
  const r = e.indexOf(",");
  if (r < 0) throw new Se("That font file could not be read.");
  const t = atob(e.slice(r + 1)), n = new Uint8Array(t.length);
  for (let a = 0; a < t.length; a++) n[a] = t.charCodeAt(a);
  return n.buffer;
}
function Jo(e) {
  if (e.byteLength < 4) return !1;
  const r = new Uint8Array(e, 0, 4);
  return r[0] === 119 && r[1] === 79 && r[2] === 70 && r[3] === 50;
}
function Tt(e, r) {
  if (Jo(e))
    throw new Se(
      `“${r}” is a WOFF2 file, which can't be converted to outlines. Add the same font as a .ttf or .otf to outline it.`
    );
  return Qo.parse(e);
}
const Xe = /* @__PURE__ */ new Map(), jo = async (e, r, t) => {
  const n = Cn().find((l) => l.key === e);
  if (n) {
    if (n.kind === "google" || !n.dataUrl)
      throw new Se(
        `“${n.label}” is a Google font, which is loaded as a web font and has no file to read. Download it and add it with “＋ Add font…” (.ttf or .otf) to outline it.`
      );
    if (n.weightRange) {
      const p = await En(St(n.dataUrl)) ?? 400;
      if (Math.round(r / 100) * 100 !== Math.round(p / 100) * 100)
        throw new Se(
          `“${n.label}” is a variable font, and only its default weight (${ar(p, !1)}) can be converted to outlines. Add the static ${ar(r, !1)} file with “＋ Add font…” to outline this weight.`
        );
    }
    const l = `custom:${n.key}`;
    let f = Xe.get(l);
    f || (f = Promise.resolve().then(() => Tt(St(n.dataUrl), n.label)), Xe.set(l, f));
    const h = On(n.label).italic;
    return { font: await f, slant: t && !h ? xn : 0 };
  }
  const a = mn[e];
  if (!a)
    throw new Se(
      `The font “${e}” isn't available to outline. Add it with “＋ Add font…” (.ttf or .otf).`
    );
  const s = Math.round(r / 100) * 100;
  if (s !== 400 && s !== 700)
    throw new Se(
      `Create Outlines can convert the built-in fonts in Regular and Bold. For ${ar(s, t)}, download the static font file and add it with “＋ Add font…” (.ttf or .otf).`
    );
  const i = yn(a, r, t);
  if (!i)
    throw new Se(`The font “${e}” has no outline data bundled.`);
  const u = `builtin:${i.file}`;
  let o = Xe.get(u);
  if (!o) {
    const f = `/fonts/outline/${i.file}`;
    o = fetch(f).then((h) => {
      if (!h.ok) throw new Error(`Font fetch failed: ${i.file} (${h.status})`);
      return h.arrayBuffer();
    }).then((h) => Tt(h, e)), Xe.set(u, o);
  }
  return { font: await o, slant: i.slant };
};
function $o(e, r, t) {
  if (!t) return;
  const n = (a, s) => a - (s - r) * t;
  for (const a of e)
    a.x !== void 0 && (a.x = n(a.x, a.y)), a.x1 !== void 0 && (a.x1 = n(a.x1, a.y1)), a.x2 !== void 0 && (a.x2 = n(a.x2, a.y2));
}
const eu = (e) => {
  const r = [];
  let t = [], n = null, a = null;
  const s = () => {
    t.length > 1 && r.push({ anchors: t, closed: !0 }), t = [], n = null, a = null;
  };
  for (const i of e)
    if (i.type === "M") {
      s();
      const u = { x: i.x, y: i.y, kind: "corner" };
      t.push(u), n = u, a = { x: i.x, y: i.y };
    } else if (i.type === "L") {
      const u = { x: i.x, y: i.y, kind: "corner" };
      t.push(u), n = u;
    } else if (i.type === "C") {
      n && (n.outX = i.x1 - n.x, n.outY = i.y1 - n.y);
      const u = { x: i.x, y: i.y, inX: i.x2 - i.x, inY: i.y2 - i.y, kind: "smooth" };
      t.push(u), n = u;
    } else if (i.type === "Q" && n) {
      const u = n.x + 0.6666666666666666 * (i.x1 - n.x), o = n.y + 2 / 3 * (i.y1 - n.y), l = i.x + 2 / 3 * (i.x1 - i.x), f = i.y + 2 / 3 * (i.y1 - i.y);
      n.outX = u - n.x, n.outY = o - n.y;
      const h = { x: i.x, y: i.y, inX: l - i.x, inY: f - i.y, kind: "smooth" };
      t.push(h), n = h;
    } else if (i.type === "Z") {
      if (t.length > 1 && a) {
        const u = t[t.length - 1];
        if (Math.abs(u.x - a.x) < 1e-3 && Math.abs(u.y - a.y) < 1e-3) {
          const o = t[0];
          u.inX != null && (o.inX = u.inX, o.inY = u.inY, o.kind = "smooth"), t.pop();
        }
      }
      s();
    }
  return s(), r;
}, ru = 0.7;
function tu(e) {
  const r = [];
  for (const t of e) {
    const n = t.toUpperCase(), a = n !== t && [...n].length === 1, s = a ? ru : 1, i = r[r.length - 1];
    i && i.scale === s ? i.text += a ? n : t : r.push({ text: a ? n : t, scale: s });
  }
  return r;
}
const su = async (e) => {
  let r = (e.text ?? "").replace(/\r/g, "");
  if (!r && e.richText?.length && (r = e.richText.map((k) => k.text).join("")), r = Tn(e, r), !r.trim()) return null;
  const t = e.fontSize || 20, { font: n, slant: a } = await jo(
    e.fontFamily || "hand-drawn",
    Fn(e.fontWeight),
    kn(e.fontStyle) === "italic"
  ), s = Un(t, e), i = 4, u = r.split(`
`), o = n.ascender / n.unitsPerEm * t, l = u.length > 0 ? (u.length - 1) * s + t : 0, f = e.verticalAlign || "middle";
  let h = 0;
  f === "top" ? h = i : f === "middle" ? h = Math.max(0, (e.height - l) / 2) : h = Math.max(0, e.height - l - i);
  const p = e.textAlign || "center", c = e.textScaleX && e.textScaleX > 0 ? e.textScaleX : 1, d = e.width / c, b = { kerning: e.fontKerning !== "none" }, g = [];
  if (u.forEach((k, m) => {
    if (!k) return;
    const M = e.smallCaps ? tu(k) : [{ text: k, scale: 1 }], W = M.reduce((A, N) => A + n.getAdvanceWidth(N.text, t * N.scale, b), 0);
    let z;
    p === "center" ? z = d / 2 - W / 2 : p === "right" ? z = d - i - W : z = i;
    const K = h + m * s + o, Z = [];
    let B = z;
    for (const A of M)
      Z.push(...n.getPath(A.text, B, K, t * A.scale, b).commands), B += n.getAdvanceWidth(A.text, t * A.scale, b);
    $o(Z, K, a), g.push(...Z);
  }), g.length === 0) return null;
  if (Math.abs(c - 1) > 1e-3)
    for (const k of g)
      k.x !== void 0 && (k.x *= c), k.x1 !== void 0 && (k.x1 *= c), k.x2 !== void 0 && (k.x2 *= c);
  const x = eu(g);
  if (x.length === 0) return null;
  let C = 1 / 0, S = 1 / 0, L = -1 / 0, O = -1 / 0;
  const R = (k, m) => {
    C = Math.min(C, k), S = Math.min(S, m), L = Math.max(L, k), O = Math.max(O, m);
  };
  for (const k of x) for (const m of k.anchors)
    R(m.x, m.y), m.inX != null && R(m.x + m.inX, m.y + (m.inY ?? 0)), m.outX != null && R(m.x + m.outX, m.y + (m.outY ?? 0));
  if (!isFinite(C)) return null;
  for (const k of x) for (const m of k.anchors)
    m.x -= C, m.y -= S;
  return { subpaths: x, x: e.x + C, y: e.y + S, width: L - C, height: O - S };
};
export {
  Se as FontOutlineUnavailableError,
  au as pdfFontFile,
  tu as smallCapsRuns,
  su as textElementToOutline
};
