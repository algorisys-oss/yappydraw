/**
 * Special characters for the Glyphs panel: grouped, each with an English name to search by.
 * Names are search keywords (and the tooltip), in the style of Unicode's own names, shortened.
 */

export type GlyphCategory = 'punctuation' | 'arrows' | 'math' | 'greek' | 'currency' | 'symbols' | 'latin' | 'scripts';

export interface Glyph { ch: string; name: string; category: GlyphCategory }

/** One line per glyph: the character, a space, its name. */
const DATA: Record<GlyphCategory, string> = {
    punctuation: `
– en dash
— em dash
… ellipsis
• bullet
· middle dot
‣ triangular bullet
° degree
′ prime minutes feet
″ double prime seconds inches
‰ per mille
§ section
¶ pilcrow paragraph
† dagger
‡ double dagger
© copyright
® registered
™ trademark
℠ service mark
“ left double quote
” right double quote
‘ left single quote
’ right single quote apostrophe
„ low double quote
« left guillemet angle quote
» right guillemet angle quote
‹ left single guillemet
› right single guillemet
¡ inverted exclamation
¿ inverted question
‽ interrobang
№ numero number sign
⁂ asterism
※ reference mark
¦ broken bar
‖ double vertical line
  non-breaking space nbsp
‑ non-breaking hyphen
­ soft hyphen`,
    arrows: `
← left arrow
→ right arrow
↑ up arrow
↓ down arrow
↔ left right arrow
↕ up down arrow
↖ north west arrow
↗ north east arrow
↘ south east arrow
↙ south west arrow
⇐ left double arrow
⇒ right double arrow implies
⇑ up double arrow
⇓ down double arrow
⇔ left right double arrow iff
⟵ long left arrow
⟶ long right arrow
⟷ long left right arrow
↩ left arrow with hook return
↪ right arrow with hook
⤴ right arrow curving up
⤵ right arrow curving down
↻ clockwise open circle arrow refresh
↺ anticlockwise open circle arrow undo
⇄ right arrow over left arrow swap
⇆ left arrow over right arrow
➜ heavy round-tipped right arrow
➔ heavy wide-headed right arrow
▶ right pointing triangle play
◀ left pointing triangle
▲ up pointing triangle
▼ down pointing triangle`,
    math: `
± plus minus
∓ minus plus
× multiplication times
÷ division
− minus sign
≈ almost equal approximately
≠ not equal
≡ identical congruent
≅ approximately equal congruent
∼ tilde operator similar
≤ less than or equal
≥ greater than or equal
≪ much less than
≫ much greater than
∞ infinity
√ square root
∛ cube root
∑ summation sigma sum
∏ product
∫ integral
∬ double integral
∮ contour integral
∂ partial differential
∆ increment delta
∇ nabla del
∈ element of in
∉ not an element of
∋ contains as member
⊂ subset of
⊃ superset of
⊆ subset of or equal
⊇ superset of or equal
∪ union
∩ intersection
∅ empty set
∀ for all
∃ there exists
∄ there does not exist
∧ logical and
∨ logical or
¬ not sign
⊕ circled plus xor
⊗ circled times tensor
∝ proportional to
∠ angle
⊥ perpendicular up tack
∥ parallel to
∴ therefore
∵ because
ℕ natural numbers
ℤ integers
ℚ rational numbers
ℝ real numbers
ℂ complex numbers
ℵ alef aleph
ƒ function florin
½ one half fraction
⅓ one third fraction
⅔ two thirds fraction
¼ one quarter fraction
¾ three quarters fraction
⅛ one eighth fraction`,
    greek: `
α alpha
β beta
γ gamma
δ delta
ε epsilon
ζ zeta
η eta
θ theta
ι iota
κ kappa
λ lambda
μ mu micro
ν nu
ξ xi
ο omicron
π pi
ρ rho
σ sigma
ς final sigma
τ tau
υ upsilon
φ phi
χ chi
ψ psi
ω omega
Γ capital gamma
Δ capital delta
Θ capital theta
Λ capital lambda
Ξ capital xi
Π capital pi
Σ capital sigma
Φ capital phi
Ψ capital psi
Ω capital omega ohm`,
    currency: `
$ dollar
¢ cent
€ euro
£ pound sterling
¥ yen yuan
₹ indian rupee
₨ rupee
₩ won
₽ ruble
₺ turkish lira
₪ new shekel
₫ dong
₱ peso
₦ naira
₴ hryvnia
₸ tenge
₼ manat
₿ bitcoin
฿ baht
¤ currency sign`,
    symbols: `
✓ check mark tick
✔ heavy check mark
✗ ballot x cross
✘ heavy ballot x
☐ ballot box checkbox
☑ ballot box with check
☒ ballot box with x
★ black star
☆ white star
■ black square
□ white square
▪ small black square
▫ small white square
● black circle
○ white circle
◆ black diamond
◇ white diamond
◉ fisheye
♠ spade suit
♣ club suit
♥ heart suit
♦ diamond suit
♪ eighth note music
♫ beamed notes music
☀ sun
☁ cloud
☂ umbrella
❄ snowflake
☎ telephone
✉ envelope mail
✂ scissors
✎ pencil
✏ pencil
⚠ warning sign
⚡ high voltage lightning
⌘ command key place of interest
⌥ option key
⇧ shift key upwards white arrow
⌫ erase to the left backspace
⏎ return symbol enter
⎋ escape key
☰ trigram menu hamburger
⚙ gear settings
♻ recycling
☯ yin yang
☮ peace
♀ female sign
♂ male sign
⚑ black flag
⌚ watch
⌛ hourglass
❤ heavy black heart
☺ smiling face
☹ frowning face`,
    latin: `
à a grave
á a acute
â a circumflex
ä a umlaut diaeresis
ã a tilde
å a ring
æ ae ligature ash
ç c cedilla
è e grave
é e acute
ê e circumflex
ë e umlaut diaeresis
ì i grave
í i acute
î i circumflex
ï i umlaut diaeresis
ñ n tilde
ò o grave
ó o acute
ô o circumflex
ö o umlaut diaeresis
õ o tilde
ø o stroke slash
œ oe ligature
ß sharp s eszett
ù u grave
ú u acute
û u circumflex
ü u umlaut diaeresis
ý y acute
ÿ y umlaut diaeresis
ł l stroke
ś s acute
š s caron
ž z caron
č c caron
ğ g breve
ı dotless i
þ thorn
ð eth
À capital a grave
Á capital a acute
Ä capital a umlaut
Å capital a ring
Æ capital ae
Ç capital c cedilla
É capital e acute
Ñ capital n tilde
Ö capital o umlaut
Ø capital o stroke
Ü capital u umlaut`,
    scripts: `
⁰ superscript zero
¹ superscript one
² superscript two squared
³ superscript three cubed
⁴ superscript four
⁵ superscript five
⁶ superscript six
⁷ superscript seven
⁸ superscript eight
⁹ superscript nine
⁺ superscript plus
⁻ superscript minus
ⁿ superscript n
₀ subscript zero
₁ subscript one
₂ subscript two
₃ subscript three
₄ subscript four
₅ subscript five
₆ subscript six
₇ subscript seven
₈ subscript eight
₉ subscript nine
₊ subscript plus
₋ subscript minus
ₓ subscript x`,
};

export const GLYPH_CATEGORIES = Object.keys(DATA) as GlyphCategory[];

export const GLYPHS: Glyph[] = GLYPH_CATEGORIES.flatMap(category =>
    DATA[category].split('\n').filter(l => l.length > 1).map(line => {
        // The glyph is the first code point (some are astral or invisible, so no split(' ')).
        const ch = String.fromCodePoint(line.codePointAt(0)!);
        return { ch, name: line.slice(ch.length + 1).trim(), category };
    }));

/** "U+2192" for a character (its first code point). */
export const codePointLabel = (ch: string): string =>
    'U+' + (ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0');

/**
 * Glyphs matching a search: every word of the query must start a word of the name, or the query
 * is the character itself, or a code point ("U+2192", "2192", "0x2192").
 */
export function searchGlyphs(query: string, glyphs: Glyph[] = GLYPHS): Glyph[] {
    const q = query.trim().toLowerCase();
    if (!q) return glyphs;
    const cp = parseCodePoint(q);
    const words = q.split(/\s+/);
    return glyphs.filter(g => {
        if (g.ch === query.trim()) return true;
        if (cp !== null && g.ch.codePointAt(0) === cp) return true;
        const nameWords = g.name.toLowerCase().split(/[\s-]+/);
        return words.every(w => nameWords.some(n => n.startsWith(w)));
    });
}

/** A code point typed as "U+2192", "u+1F600", "0x2192" or bare hex of 4–6 digits; null if not one. */
export function parseCodePoint(s: string): number | null {
    const m = /^(?:u\+|0x)?([0-9a-f]{2,6})$/i.exec(s.trim());
    if (!m) return null;
    // Bare hex needs 4+ digits, so a search for "ae" or "be" isn't read as a code point.
    if (!/^(u\+|0x)/i.test(s.trim()) && m[1].length < 4) return null;
    const n = parseInt(m[1], 16);
    if (n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return null;   // past Unicode, or a lone surrogate
    return n;
}

const RECENT_KEY = 'yappy-recent-glyphs';
const RECENT_MAX = 16;

export function recentGlyphs(): string[] {
    try {
        const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
        return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 8).slice(0, RECENT_MAX) : [];
    } catch { return []; }
}

export function rememberGlyph(ch: string): string[] {
    const next = [ch, ...recentGlyphs().filter(c => c !== ch)].slice(0, RECENT_MAX);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* private mode: keep it for this session only */ }
    return next;
}

/** What a glyph's button shows: invisible characters get a short label instead of a blank. */
export const glyphFace = (ch: string): string => ch === '\u00a0' ? 'nbsp' : ch === '\u00ad' ? 'shy' : ch;
