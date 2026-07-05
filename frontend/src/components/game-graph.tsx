/**
 * Game Graph — the full-screen visual node/wire editor (Blueprint-style view
 * over the same behavior blocks). Each behavior is a node; a broadcast wires to
 * every matching receive. Pan/zoom the surface, drag nodes to lay them out
 * (positions persist), add/delete rules, edit a rule in the Behaviors panel,
 * and Play. Compiles through the same pipeline as the panel — one model.
 */

import { type Component, For, Show, createSignal, createMemo, onMount, onCleanup } from 'solid-js';
import { Portal } from 'solid-js/web';
import { X, Play, Plus, Trash2, Pencil, Gamepad2 } from 'lucide-solid';
import {
    store, setStore, updateElement, setSceneBehaviors, setBehaviorGraphPos,
    toggleGameGraph, toggleBehaviorsPanel,
} from '../store/app-store';
import { newBehaviorId, type Behavior } from '../game/behavior-types';
import { triggerLabel, actionLabel, conditionLabel, broadcastsOf, receivesOf } from '../game/behavior-ui';
import { buildGraphNodes, deriveWires, wirePath, messageColor, NODE_W } from '../game/graph-layout';
import { generateGameScript } from '../game/behaviors-to-script';
import { startGame } from '../game/game-runtime';
import { showToast } from './toast';
import './game-graph.css';

const PORT_Y = 30; // wire attaches this far below a node's top (in the header)

const GameGraph: Component = () => {
    const [scale, setScale] = createSignal(1);
    const [pan, setPan] = createSignal({ x: 40, y: 40 });
    const [addOwner, setAddOwner] = createSignal('');
    // While dragging a node, override its position locally (commit on release).
    const [drag, setDrag] = createSignal<{ id: string; owner: string; x: number; y: number } | null>(null);
    // While dragging a wire from an output port: source + live cursor (surface coords).
    const [wiring, setWiring] = createSignal<{ fromId: string; message: string; cx: number; cy: number } | null>(null);

    const owners = createMemo(() => { store.dirtyRevision; return ['', ...store.elements.filter(e => !!e.tag).map(e => e.tag as string)]; });

    const nodes = createMemo(() => {
        store.dirtyRevision;
        const ns = buildGraphNodes(store.elements, store.sceneBehaviors ?? []);
        const d = drag();
        return d ? ns.map(n => n.behavior.id === d.id ? { ...n, x: d.x, y: d.y } : n) : ns;
    });
    const posOf = (id: string) => { const n = nodes().find(x => x.behavior.id === id); return n ? { x: n.x, y: n.y } : { x: 0, y: 0 }; };
    const wires = createMemo(() => deriveWires(nodes()));

    // ── pan / zoom ──
    let vpRef: HTMLDivElement | undefined;
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = vpRef!.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
        const s0 = scale(), s1 = Math.max(0.25, Math.min(2.5, s0 * factor));
        const p = pan();
        // keep the point under the cursor fixed
        setPan({ x: mx - (mx - p.x) * (s1 / s0), y: my - (my - p.y) * (s1 / s0) });
        setScale(s1);
    };
    let panning: { sx: number; sy: number; px: number; py: number } | null = null;
    const onSurfaceDown = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('.gg-node')) return; // node drag handles its own
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        panning = { sx: e.clientX, sy: e.clientY, px: pan().x, py: pan().y };
    };
    /** Client point → surface (world) coordinates. */
    const toSurface = (clientX: number, clientY: number) => {
        const r = vpRef!.getBoundingClientRect();
        const p = pan(), s = scale();
        return { x: (clientX - r.left - p.x) / s, y: (clientY - r.top - p.y) / s };
    };
    const onSurfaceMove = (e: PointerEvent) => {
        if (wiring()) { const w = wiring()!; const p = toSurface(e.clientX, e.clientY); setWiring({ ...w, cx: p.x, cy: p.y }); return; }
        if (!panning) return;
        setPan({ x: panning.px + (e.clientX - panning.sx), y: panning.py + (e.clientY - panning.sy) });
    };
    const onSurfaceUp = (e: PointerEvent) => {
        if (wiring()) { resolveWire(e); setWiring(null); return; }
        panning = null;
    };

    // ── wire drag: connect a broadcast output to a receiver ──
    const startWire = (e: PointerEvent, fromId: string, message: string) => {
        e.stopPropagation();
        const p = toSurface(e.clientX, e.clientY);
        setWiring({ fromId, message, cx: p.x, cy: p.y });
    };
    const resolveWire = (e: PointerEvent) => {
        const w = wiring()!;
        const card = (e.target as HTMLElement)?.closest?.('.gg-node') as HTMLElement | null;
        if (!card) return; // dropped on empty space
        const targetId = card.dataset.id!, targetOwner = card.dataset.owner ?? '';
        if (targetId === w.fromId) return;
        const bs = behaviorsOf(targetOwner);
        const target = bs.find(b => b.id === targetId);
        if (target && target.trigger.kind === 'receive') {
            // connect: the receiver now listens to the source's message
            writeOwner(targetOwner, bs.map(b => b.id === targetId ? { ...b, trigger: { kind: 'receive', message: w.message } } : b));
            showToast(`Wired → "${w.message}"`, 'success');
        } else {
            // add a new listener rule on the dropped node's sprite
            const nb: Behavior = { id: newBehaviorId(), trigger: { kind: 'receive', message: w.message }, actions: [], graphPos: { x: card.offsetLeft, y: card.offsetTop + 170 } };
            writeOwner(targetOwner, [...bs, nb]);
            showToast(`New listener for "${w.message}"`, 'success');
        }
    };

    // ── node drag ──
    let nodeDrag: { id: string; owner: string; sx: number; sy: number; ox: number; oy: number } | null = null;
    const startNodeDrag = (e: PointerEvent, id: string, owner: string) => {
        e.stopPropagation();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const p = posOf(id);
        nodeDrag = { id, owner, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y };
        setDrag({ id, owner, x: p.x, y: p.y });
    };
    const moveNodeDrag = (e: PointerEvent) => {
        if (!nodeDrag) return;
        const s = scale();
        setDrag({ id: nodeDrag.id, owner: nodeDrag.owner, x: nodeDrag.ox + (e.clientX - nodeDrag.sx) / s, y: nodeDrag.oy + (e.clientY - nodeDrag.sy) / s });
    };
    const endNodeDrag = () => {
        const d = drag();
        if (d) setBehaviorGraphPos(d.owner, d.id, { x: Math.round(d.x), y: Math.round(d.y) });
        nodeDrag = null; setDrag(null);
    };

    // ── mutations ──
    const writeOwner = (owner: string, bs: Behavior[]) => {
        if (owner === '') setSceneBehaviors(bs);
        else { const el = store.elements.find(e => e.tag === owner); if (el) updateElement(el.id, { behaviors: bs } as any, true); }
    };
    const behaviorsOf = (owner: string): Behavior[] =>
        owner === '' ? (store.sceneBehaviors ?? []) : (store.elements.find(e => e.tag === owner)?.behaviors ?? []);
    const addNode = () => {
        const owner = addOwner();
        const p = pan(), s = scale();
        // place the new node near the center of the current view
        const cx = ((vpRef!.clientWidth / 2) - p.x) / s;
        const cy = ((vpRef!.clientHeight / 2) - p.y) / s;
        const b: Behavior = { id: newBehaviorId(), trigger: owner === '' ? { kind: 'start' } : { kind: 'tick' }, actions: [], graphPos: { x: Math.round(cx), y: Math.round(cy) } };
        writeOwner(owner, [...behaviorsOf(owner), b]);
    };
    const deleteNode = (owner: string, id: string) => writeOwner(owner, behaviorsOf(owner).filter(b => b.id !== id));
    const editNode = (owner: string) => {
        if (owner) { const el = store.elements.find(e => e.tag === owner); if (el) setStore('selection', [el.id]); }
        toggleGameGraph(false);
        toggleBehaviorsPanel(true);
    };

    const play = () => {
        const script = generateGameScript(store.elements, store.sceneBehaviors ?? [], store.gameVars ?? []);
        if (!script) { showToast('Add some rules first', 'info'); return; }
        toggleGameGraph(false);
        if (startGame(script)) showToast('Playing — Esc or Stop to end', 'info');
    };

    onMount(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && store.showGameGraph && !store.gameActive) toggleGameGraph(false); };
        window.addEventListener('keydown', onKey);
        onCleanup(() => window.removeEventListener('keydown', onKey));
    });

    return (
        <Show when={store.showGameGraph}>
            <Portal>
                <div class="gg-overlay">
                    <div class="gg-header">
                        <div class="gg-title"><Gamepad2 size={16} /><h2>Game Graph</h2><span class="gg-sub">nodes are your rules · wires are messages</span></div>
                        <div class="gg-head-actions">
                            <select class="gg-sel" value={addOwner()} onChange={e => setAddOwner(e.currentTarget.value)}>
                                <For each={owners()}>{o => <option value={o}>{o === '' ? 'Scene' : o}</option>}</For>
                            </select>
                            <button class="gg-add" onClick={addNode}><Plus size={14} /> Add rule</button>
                            <button class="gg-play" onClick={play}><Play size={14} /> Play</button>
                            <button class="gg-close" onClick={() => toggleGameGraph(false)}><X size={18} /></button>
                        </div>
                    </div>

                    <div class="gg-viewport" ref={el => vpRef = el}
                        onWheel={onWheel} onPointerDown={onSurfaceDown} onPointerMove={onSurfaceMove} onPointerUp={onSurfaceUp} onPointerCancel={onSurfaceUp}>
                        <div class="gg-surface" style={{ transform: `translate(${pan().x}px, ${pan().y}px) scale(${scale()})` }}>
                            <svg class="gg-wires" width="8000" height="8000">
                                <For each={wires()}>
                                    {(wire) => {
                                        const a = () => posOf(wire.from), b = () => posOf(wire.to);
                                        return <path d={wirePath(a().x + NODE_W, a().y + PORT_Y, b().x, b().y + PORT_Y)}
                                            fill="none" stroke={messageColor(wire.message)} stroke-width="2.5" opacity="0.85" />;
                                    }}
                                </For>
                                <Show when={wiring()}>
                                    {w => {
                                        const a = () => posOf(w().fromId);
                                        return <path d={wirePath(a().x + NODE_W, a().y + PORT_Y, w().cx, w().cy)}
                                            fill="none" stroke={messageColor(w().message)} stroke-width="2.5" stroke-dasharray="6 4" opacity="0.9" />;
                                    }}
                                </Show>
                            </svg>
                            <For each={nodes()}>
                                {(n) => {
                                    const b = n.behavior;
                                    return (
                                        <div class="gg-node" data-id={b.id} data-owner={n.owner} style={{ left: `${n.x}px`, top: `${n.y}px`, width: `${NODE_W}px` }}>
                                            <div class="gg-node-head" onPointerDown={e => startNodeDrag(e, b.id, n.owner)} onPointerMove={moveNodeDrag} onPointerUp={endNodeDrag} onPointerCancel={endNodeDrag}>
                                                <span class="gg-owner">{n.ownerLabel}</span>
                                                <span class="gg-node-tools">
                                                    <button title="Edit in panel" onPointerDown={e => e.stopPropagation()} onClick={() => editNode(n.owner)}><Pencil size={12} /></button>
                                                    <button title="Delete rule" onPointerDown={e => e.stopPropagation()} onClick={() => deleteNode(n.owner, b.id)}><Trash2 size={12} /></button>
                                                </span>
                                            </div>
                                            <Show when={receivesOf(b)}><span class="gg-port gg-in" style={{ background: messageColor(receivesOf(b)!) }} /></Show>
                                            <Show when={broadcastsOf(b).length}>
                                                <span class="gg-port gg-out" title="Drag to a node to wire this message"
                                                    style={{ background: messageColor(broadcastsOf(b)[0]) }}
                                                    onPointerDown={e => startWire(e, b.id, broadcastsOf(b)[0])} />
                                            </Show>
                                            <div class="gg-when">{triggerLabel(b.trigger)}</div>
                                            <Show when={conditionLabel(b)}>{c => <div class="gg-if">{c()}</div>}</Show>
                                            <For each={b.actions}>{a => <div class="gg-do">→ {actionLabel(a)}</div>}</For>
                                            <Show when={b.actions.length === 0}><div class="gg-empty-do">(no actions — edit)</div></Show>
                                        </div>
                                    );
                                }}
                            </For>
                        </div>
                    </div>
                    <div class="gg-foot">Drag a node to move it · scroll to zoom · drag empty space to pan · Esc closes</div>
                </div>
            </Portal>
        </Show>
    );
};

export default GameGraph;
