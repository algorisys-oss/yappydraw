/**
 * Blueprint — the free-form execution-flow graph (Unreal-style) for the visual
 * game builder.
 *
 * Where the behaviors model is a flat list of WHEN→DO rules, a Blueprint is a
 * graph of nodes connected by EXECUTION wires: an event fires, execution flows
 * along the wires through action and branch nodes in the order you draw them.
 * It compiles to the same `game.*` runtime script as behaviors (see
 * `blueprint-to-script.ts`) and coexists with them — one document can use either
 * or both.
 *
 * Phase 1 is scene-level (no per-sprite `this`), so action nodes are restricted
 * to the scene-safe actions (score/vars/spawn/goToState/goToPage/sound/music/
 * broadcast/win/gameOver) that don't need an owner sprite. Node kinds:
 *   - event    : an entry point (a Trigger — the scene-level subset).
 *   - action   : does one thing (an Action). One exec in/out.
 *   - branch   : `if (variable ? value)` → routes execution to a true / false pin.
 *   - sequence : run its ordered outputs (seq0, seq1, …) one after another.
 *   - delay    : wait `seconds`, then continue out (one-shot; drained in the tick).
 */

import type { Trigger, Action, Condition } from './behavior-types';

export type BPNodeKind = 'event' | 'action' | 'branch' | 'sequence' | 'delay';

/** An execution output pin on a node ('out' | 'true' | 'false' | 'seq0' | 'seq1' | …). */
export type BPPin = string;

export interface BPNode {
    id: string;
    kind: BPNodeKind;
    /** Canvas position (persisted). */
    x: number;
    y: number;
    /** event nodes: the entry trigger. */
    trigger?: Trigger;
    /** action nodes: the thing to do. */
    action?: Action;
    /** branch nodes: the variable comparison that routes true / false. */
    condition?: Condition;
    /** sequence nodes: how many ordered outputs (default 2). */
    count?: number;
    /** delay nodes: seconds to wait before continuing. */
    seconds?: number;
}

/** A directed execution wire from a node's output pin to another node's exec input. */
export interface BPEdge {
    from: string;   // source node id
    pin: BPPin;     // which output pin of the source
    to: string;     // destination node id (its exec input)
}

export interface Blueprint {
    nodes: BPNode[];
    edges: BPEdge[];
}

export const emptyBlueprint = (): Blueprint => ({ nodes: [], edges: [] });

/** True when the graph has at least one node (i.e. it contributes to the game). */
export const blueprintHasContent = (bp?: Blueprint | null): boolean =>
    !!bp && Array.isArray(bp.nodes) && bp.nodes.length > 0;

/** How many ordered outputs a sequence node has (min 2). */
export const seqCount = (n: BPNode): number => Math.max(2, n.count ?? 2);

/** The exec output pins a node exposes, in draw order. */
export const pinsOf = (n: BPNode): BPPin[] => {
    if (n.kind === 'branch') return ['true', 'false'];
    if (n.kind === 'sequence') return Array.from({ length: seqCount(n) }, (_, i) => `seq${i}`);
    return ['out']; // event, action, delay
};

/** Whether a node kind has an exec INPUT pin (events are entry points — none). */
export const hasExecIn = (kind: BPNodeKind): boolean => kind !== 'event';

let _bpid = 0;
export const newBPNodeId = (): string => `bp-${Date.now()}-${++_bpid}`;

/** Event triggers a scene-level Blueprint supports (no per-sprite context). */
export const BP_EVENT_KINDS: Trigger['kind'][] = ['start', 'tick', 'keyPress', 'keyHold', 'tap', 'timer', 'varReaches', 'receive'];
