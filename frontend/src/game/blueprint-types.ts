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
 *   - event  : an entry point (a Trigger — the scene-level subset).
 *   - action : does one thing (an Action — scene-safe subset). One exec in/out.
 *   - branch : `if (variable ? value)` → routes execution to a true / false pin.
 */

import type { Trigger, Action, Condition } from './behavior-types';

export type BPNodeKind = 'event' | 'action' | 'branch';

/** An execution output pin on a node. */
export type BPPin = 'out' | 'true' | 'false';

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

/** The exec output pins a node kind exposes. */
export const pinsOf = (kind: BPNodeKind): BPPin[] =>
    kind === 'branch' ? ['true', 'false'] : ['out'];

/** Whether a node kind has an exec INPUT pin (events are entry points — none). */
export const hasExecIn = (kind: BPNodeKind): boolean => kind !== 'event';

let _bpid = 0;
export const newBPNodeId = (): string => `bp-${Date.now()}-${++_bpid}`;

/** Event triggers a scene-level Blueprint supports (no per-sprite context). */
export const BP_EVENT_KINDS: Trigger['kind'][] = ['start', 'tick', 'keyPress', 'keyHold', 'tap', 'timer', 'varReaches', 'receive'];
