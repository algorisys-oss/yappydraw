/**
 * Blueprint → `game.*` script fragments.
 *
 * Walks the execution wires of a Blueprint (see `blueprint-types.ts`) and emits
 * JS statements that slot into the SAME generated script as the behaviors
 * compiler — reusing its preamble helpers (`_vars`, `_setVar`, `_emit`, `_tmr`,
 * `_hit`, `game.*`) and its event sections. That's why this returns *fragments*
 * grouped by event placement rather than a standalone script: one shared runtime,
 * two authoring models.
 *
 * Scene-level (Phase 1): no per-sprite `this`, so `me`/`other` are `null` and
 * action nodes are the scene-safe subset. Execution flows action→action along
 * `out` pins; a branch routes to its `true` / `false` pin.
 */

import type { DrawingElement } from '../types';
import type { Blueprint, BPPin } from './blueprint-types';
import type { Compare } from './behavior-types';
import { emitAction } from './behaviors-to-script';

const q = (s: string): string => JSON.stringify(s ?? '');
const num = (n: number): string => (Number.isFinite(n) ? String(n) : '0');
const cmpOp = (c: Compare): string => c === 'atMost' ? '<=' : c === 'equals' ? '===' : '>=';

/** Statements grouped by where they attach in the generated script. */
export interface BPFragments {
    /** Run once on start. */
    start: string[];
    /** `_on(message, handler)` registrations. */
    recv: { message: string; body: string }[];
    /** button → statements (keyPress: fires once per press). */
    press: Record<string, string[]>;
    /** Unconditional tap handlers (scene tap = any pointer-down). */
    tap: string[];
    /** Statements that live inside `game.onTick((dt, t) => { … })`. */
    tick: string[];
}

/** The node an output pin wires to (first match; Phase 1 = one target per pin). */
function follow(bp: Blueprint, nodeId: string, pin: BPPin): string | null {
    const e = bp.edges.find(e => e.from === nodeId && e.pin === pin);
    return e ? e.to : null;
}

/**
 * Emit the execution chain starting at `nodeId` (the node an event/branch pin
 * points to), following `out` pins. `dt` is the delta-time expression for the
 * event context. Cycles are cut (Phase 1 has no loop nodes).
 */
function emitChain(bp: Blueprint, nodeId: string | null, elements: DrawingElement[], dt: string, indent: string, visited: Set<string>): string {
    if (!nodeId || visited.has(nodeId)) return '';
    const n = bp.nodes.find(x => x.id === nodeId);
    if (!n) return '';
    const seen = new Set(visited); seen.add(nodeId);

    if (n.kind === 'action' && n.action) {
        const stmt = emitAction(n.action, 'null', 'null', dt, elements);
        const rest = emitChain(bp, follow(bp, n.id, 'out'), elements, dt, indent, seen);
        const here = stmt ? indent + stmt : '';
        return here && rest ? `${here}\n${rest}` : here || rest;
    }
    if (n.kind === 'branch' && n.condition) {
        const c = n.condition;
        const tBody = emitChain(bp, follow(bp, n.id, 'true'), elements, dt, indent + '  ', seen);
        const fBody = emitChain(bp, follow(bp, n.id, 'false'), elements, dt, indent + '  ', seen);
        let s = `${indent}if ((_vars[${q(c.name)}] || 0) ${cmpOp(c.compare)} ${num(c.value)}) {\n${tBody}\n${indent}}`;
        if (fBody) s += ` else {\n${fBody}\n${indent}}`;
        return s;
    }
    return '';
}

/** Compile a Blueprint into script fragments grouped by event placement. */
export function compileBlueprintFragments(bp: Blueprint | null | undefined, elements: DrawingElement[]): BPFragments {
    const frag: BPFragments = { start: [], recv: [], press: {}, tap: [], tick: [] };
    if (!bp || !bp.nodes.length) return frag;

    for (const n of bp.nodes) {
        if (n.kind !== 'event' || !n.trigger) continue;
        const first = follow(bp, n.id, 'out');
        if (!first) continue; // event wired to nothing → nothing to run
        const t = n.trigger;
        switch (t.kind) {
            case 'start':
                frag.start.push(emitChain(bp, first, elements, '0.016', '', new Set()));
                break;
            case 'receive':
                frag.recv.push({ message: t.message, body: emitChain(bp, first, elements, '0.12', '  ', new Set()) });
                break;
            case 'keyPress':
                (frag.press[t.button] ||= []).push(emitChain(bp, first, elements, '0.12', '', new Set()));
                break;
            case 'keyHold':
                frag.tick.push(`  if (game.key(${q(t.button)})) {\n${emitChain(bp, first, elements, 'dt', '    ', new Set())}\n  }`);
                break;
            case 'tap':
                frag.tap.push(emitChain(bp, first, elements, '0.12', '  ', new Set()));
                break;
            case 'tick':
                frag.tick.push(`  {\n${emitChain(bp, first, elements, 'dt', '    ', new Set())}\n  }`);
                break;
            case 'timer': {
                const secs = num(Math.max(0.05, t.seconds));
                const id = q(`bp|${n.id}`);
                frag.tick.push(`  { _tmr[${id}] = (_tmr[${id}] || 0) + dt; if (_tmr[${id}] >= ${secs}) { _tmr[${id}] = 0;\n${emitChain(bp, first, elements, 'dt', '    ', new Set())}\n  } }`);
                break;
            }
            case 'varReaches': {
                const id = q(`bp|${n.id}`);
                frag.tick.push(`  { const _k = ${id}; const _cv = (_vars[${q(t.name)}] || 0); if (_cv ${cmpOp(t.compare)} ${num(t.value)}) { if (!_hit.has(_k)) { _hit.add(_k);\n${emitChain(bp, first, elements, 'dt', '    ', new Set())}\n  } } else { _hit.delete(_k); } }`);
                break;
            }
        }
    }
    return frag;
}

/** True if the blueprint has any wired event (i.e. it would emit runnable code). */
export function blueprintProducesCode(bp: Blueprint | null | undefined): boolean {
    if (!bp || !bp.nodes.length) return false;
    return bp.nodes.some(n => n.kind === 'event' && bp.edges.some(e => e.from === n.id && e.pin === 'out'));
}
