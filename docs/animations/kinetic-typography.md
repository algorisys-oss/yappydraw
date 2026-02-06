# Kinetic Typography

Splits a text element into individual word elements and animates each word independently with staggered timing. A signature motion graphics technique where words move through space independently.

## Usage

```javascript
const id = Yappy.createText(100, 200, 'Motion Graphics Are Awesome');

Yappy.kineticBounceIn(id);           // Words bounce up from below
Yappy.kineticDropIn(id);             // Words fall from above
Yappy.kineticScaleReveal(id);        // Words scale from center outward
Yappy.kineticSlideIn(id);            // Alternating left/right slides
Yappy.kineticFadeUp(id, 2000);       // Gentle fade + float up (2s)
```

## Available Presets

| Preset | Effect | Easing | Stagger Pattern |
|--------|--------|--------|-----------------|
| `kineticBounceIn` | Words start below, bounce up | `easeOutBounce` | left → right |
| `kineticDropIn` | Words fall from above | `easeOutBounce` | left → right |
| `kineticScaleReveal` | Words scale from 0 at center | `easeOutBack` | center → edges |
| `kineticSlideIn` | Odd words from left, even from right | `easeOutCubic` | left → right |
| `kineticFadeUp` | Words fade in and float up gently | `easeOutQuad` | left → right |

### Parameters

All presets share the same signature:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `duration` | 1500 | Total animation duration in ms |

## How It Works

### Architecture: Split → Animate → Restore

The kinetic typography system follows a 3-phase lifecycle:

**Phase 1 — Split (`getOrSplitWords`)**
1. Reads text from the element (`text` or `containerText`)
2. Splits by whitespace into individual words
3. Measures each word width using canvas `measureText()` with the element's font
4. Creates individual `text` elements positioned at calculated (x, y) offsets
5. Groups all word elements via shared `groupIds`
6. Hides original element (opacity → 0), keeps it in store
7. Caches word IDs for potential replay

**Phase 2 — Animate (`runKineticAnimation`)**
1. Sets all word elements to their "from" state (off-screen, invisible, etc.)
2. Creates a single `animationEngine` instance for the entire animation
3. On each frame, computes per-word progress based on stagger timing
4. Applies easing and interpolates between "from" and "to" states per word

**Phase 3 — Cleanup (on animation complete)**
1. Snaps all words to their final "to" positions
2. Cross-fades: original element fades in while word elements fade out (120ms)
3. Removes word elements from the store
4. Clears the word cache
5. Calls `config.onComplete` (allows sequence animator restore to work)

### Single Animation Engine Pattern

All word elements are driven by a **single** `animationEngine.create()` call (the "charByChar pattern"). This avoids conflicts that arise from multiple simultaneous `animateElement()` calls on freshly created elements.

### Word Cache

A `kineticWordCache` map stores `originalElementId → { wordIds, originalOpacity }`. This enables:
- **Replay**: If cached words still exist in the store, they're reused without re-splitting
- **Cleanup**: On animation complete, the cache provides the original opacity for restoration
- **Staleness detection**: If word elements are gone (e.g., after undo), the cache is cleared and a fresh split occurs

## Conflict Properties

Kinetic animations modify `x`, `y`, `width`, `height`, and `opacity` on word elements (not the original element). Since word elements are freshly created, conflicts with existing animations are unlikely.

The original element only has its `opacity` modified (hidden during animation, restored after).

## Known Issues & Learnings

### Issue: Elements Hidden Immediately (Fixed)
**Symptom**: When applying any kinetic preset, the text element would disappear instantly with no animation.
**Root Cause**: Original implementation used N separate `animateElement()` calls (one per word) on freshly created elements. Multiple animation engine entries conflicted, plus SolidJS reactivity was disrupted by removing the original element mid-setup.
**Fix**: Rewrote to use a single `animationEngine.create()` with a per-frame `onUpdate` callback that handles all word elements. This is the "charByChar pattern" — one engine instance, manual per-element interpolation.

### Issue: Animation Only Plays Once (Fixed)
**Symptom**: First play works correctly, but clicking play again does nothing.
**Root Cause**: `splitTextToWords` removed the original element on first play. On replay, the element ID didn't exist in the store, so the function returned empty.
**Fix**: Added `kineticWordCache` map that stores word element IDs. On replay, `getOrSplitWords` checks the cache first and reuses existing word elements if they're still in the store.

### Issue: Visual Jerk on Animation Complete (Fixed)
**Symptom**: When the animation finishes, text jumps/shifts to a slightly different position.
**Root Cause**: Individual word elements are positioned by measuring each word's width via canvas `measureText()`. These calculated positions don't exactly match how the original text element renders its text (different kerning, spacing, alignment, bounding box). Instantly swapping from word elements to original element created a visible positional shift.
**Fix**: Replaced the instant swap with a 120ms cross-fade — the original element fades in (opacity 0→100) while word elements simultaneously fade out (opacity 100→0). This masks any position difference during the transition.

### Issue: Animation Effects Lost After Restore (Fixed)
**Symptom**: After animation plays with "restore after" enabled, the element's animation data seemed lost.
**Root Cause**: The original implementation REMOVED the original element from the store (`setStore("elements", els => els.filter(el => el.id !== elementId))`). This destroyed the element's `animations` data. The sequence animator's "restore after" mechanism couldn't find the element to restore.
**Fix**: Changed to HIDE the original element (opacity → 0) instead of removing it. The original element stays in the store throughout the animation, preserving its data. The sequence animator can find it and restore it normally.

## Notes

- Only available for `text` type elements
- Undo (Ctrl+Z) restores the original text element (single history entry)
- The split uses `pushToHistory()` for a clean undo point
- Word elements are temporary — they exist only during animation playback
- After animation, the original text element is restored to full visibility
