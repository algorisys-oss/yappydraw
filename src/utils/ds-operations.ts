/**
 * DS Operations Engine
 * Real algorithm implementations for CRUD operations on Data Structure shapes.
 * Each operation mutates el.text (comma-separated values) and animates the transition.
 */

import { store, updateElement } from '../store/app-store';
import { animateElement } from './animation/element-animator';

// ─── Types ──────────────────────────────────────────────────────────

export interface DsOperation {
    action: string;
    label: string;
    needsValue: boolean;
    needsKey: boolean;
    needsIndex: boolean;
    destructive?: boolean;
}

export interface DsOperationParams {
    value?: string;
    key?: string;
    index?: number;
}

// ─── Operations Registry ────────────────────────────────────────────

const DS_OPERATIONS: Record<string, DsOperation[]> = {
    dsArray: [
        { action: 'push', label: 'Push', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'pop', label: 'Pop', needsValue: false, needsKey: false, needsIndex: false, destructive: true },
        { action: 'insertAt', label: 'Insert At', needsValue: true, needsKey: false, needsIndex: true },
        { action: 'removeAt', label: 'Remove At', needsValue: false, needsKey: false, needsIndex: true, destructive: true },
        { action: 'update', label: 'Update', needsValue: true, needsKey: false, needsIndex: true },
    ],
    dsStack: [
        { action: 'push', label: 'Push', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'pop', label: 'Pop', needsValue: false, needsKey: false, needsIndex: false, destructive: true },
    ],
    dsQueue: [
        { action: 'enqueue', label: 'Enqueue', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'dequeue', label: 'Dequeue', needsValue: false, needsKey: false, needsIndex: false, destructive: true },
    ],
    dsLinkedList: [
        { action: 'append', label: 'Append', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'prepend', label: 'Prepend', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'removeFirst', label: 'Remove First', needsValue: false, needsKey: false, needsIndex: false, destructive: true },
        { action: 'removeLast', label: 'Remove Last', needsValue: false, needsKey: false, needsIndex: false, destructive: true },
    ],
    dsBinaryTree: [
        { action: 'insert', label: 'Insert', needsValue: true, needsKey: false, needsIndex: false },
        { action: 'remove', label: 'Remove', needsValue: true, needsKey: false, needsIndex: false, destructive: true },
    ],
    dsHashTable: [
        { action: 'put', label: 'Put', needsValue: true, needsKey: true, needsIndex: false },
        { action: 'remove', label: 'Remove', needsValue: false, needsKey: true, needsIndex: false, destructive: true },
    ],
};

export function getOperationsForType(type: string): DsOperation[] {
    return DS_OPERATIONS[type] || [];
}

// ─── Value Parsing ──────────────────────────────────────────────────

function parseValues(text: string | undefined): string[] {
    if (!text) return [];
    return text.split(',').map(v => v.trim()).filter(v => v.length > 0);
}

// ─── BST Algorithms (Heap Array) ────────────────────────────────────

/**
 * BST Insert into heap array representation.
 * Traverses: compare at index i, go left (2i+1) if smaller, right (2i+2) if larger.
 * Extends array with '_' placeholders as needed.
 */
function bstInsert(values: string[], val: string): { newValues: string[]; insertIndex: number } {
    const result = [...values];

    if (result.length === 0 || (result.length === 1 && result[0] === '_')) {
        if (result.length === 0) result.push(val);
        else result[0] = val;
        return { newValues: result, insertIndex: 0 };
    }

    const numVal = parseFloat(val);
    let i = 0;

    while (i < result.length && result[i] !== '_') {
        const current = parseFloat(result[i]);
        const useNumeric = !isNaN(numVal) && !isNaN(current);

        if (useNumeric) {
            i = numVal < current ? 2 * i + 1 : 2 * i + 2;
        } else {
            i = val < result[i] ? 2 * i + 1 : 2 * i + 2;
        }
    }

    // Extend array with '_' placeholders up to index i
    while (result.length <= i) result.push('_');
    result[i] = val;

    return { newValues: result, insertIndex: i };
}

/**
 * BST Remove: find value in heap array, replace with '_'.
 * For simplicity (teaching tool), does leaf-replacement only.
 * Trims trailing underscores.
 */
function bstRemove(values: string[], val: string): { newValues: string[]; removeIndex: number } {
    const result = [...values];
    const idx = result.findIndex(v => v === val);
    if (idx === -1) return { newValues: result, removeIndex: -1 };

    result[idx] = '_';

    // Trim trailing underscores
    while (result.length > 0 && result[result.length - 1] === '_') {
        result.pop();
    }

    return { newValues: result, removeIndex: idx };
}

// ─── Hash Table Algorithms ──────────────────────────────────────────

/** Same hash function as the renderer (must match for visual consistency) */
function simpleHash(key: string, capacity: number): number {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
        hash = (hash * 31 + key.charCodeAt(i)) | 0;
    }
    return Math.abs(hash) % capacity;
}

/**
 * Hash Table Put: adds or replaces a key:value entry.
 * Uses simpleHash to determine bucket — the renderer distributes visually.
 */
function hashTablePut(values: string[], key: string, value: string): string[] {
    // Remove existing entry with same key
    const filtered = values.filter(v => {
        const colonIdx = v.indexOf(':');
        const k = colonIdx > 0 ? v.substring(0, colonIdx).trim() : v.trim();
        return k !== key;
    });
    return [...filtered, value ? `${key}:${value}` : key];
}

/** Hash Table Remove: filters out entries matching the key */
function hashTableRemove(values: string[], key: string): string[] {
    return values.filter(v => {
        const colonIdx = v.indexOf(':');
        const k = colonIdx > 0 ? v.substring(0, colonIdx).trim() : v.trim();
        return k !== key;
    });
}

// ─── Animation Orchestration ────────────────────────────────────────

/**
 * Animate a CRUD operation: highlight target index, animate progress, commit new text.
 *
 * For insert: set new text immediately + dsOpInsert style → item fades in.
 * For remove: keep old text + dsOpRemove style → item fades out, then commit.
 * For update: set new text immediately + dsOpUpdate style → highlight pulse.
 */
function animateDsOperation(
    elementId: string,
    highlightIndex: number,
    animStyle: 'dsOpInsert' | 'dsOpRemove' | 'dsOpUpdate',
    _oldValues: string[],
    newValues: string[]
): Promise<void> {
    return new Promise((resolve) => {
        const el = store.elements.find(e => e.id === elementId);
        if (!el) { resolve(); return; }

        if (animStyle === 'dsOpRemove') {
            // For remove: keep old text during animation, commit after
            updateElement(elementId, {
                dsHighlightIndex: highlightIndex,
                dsAnimStyle: animStyle,
                dsAnimProgress: 0,
            } as any, false);

            animateElement(elementId, { dsAnimProgress: 100 } as any, {
                duration: 400,
                easing: 'easeOutCubic' as any,
                onComplete: () => {
                    updateElement(elementId, {
                        text: newValues.join(', '),
                        dsHighlightIndex: -1,
                        dsAnimProgress: undefined,
                        dsAnimStyle: undefined,
                    } as any, false);
                    resolve();
                },
            });
        } else {
            // For insert/update: set new text immediately, animate fade-in
            updateElement(elementId, {
                text: newValues.join(', '),
                dsHighlightIndex: highlightIndex,
                dsAnimStyle: animStyle,
                dsAnimProgress: 0,
            } as any, false);

            animateElement(elementId, { dsAnimProgress: 100 } as any, {
                duration: 400,
                easing: 'easeOutCubic' as any,
                onComplete: () => {
                    updateElement(elementId, {
                        dsHighlightIndex: -1,
                        dsAnimProgress: undefined,
                        dsAnimStyle: undefined,
                    } as any, false);
                    resolve();
                },
            });
        }
    });
}

// ─── Main Execute Function ──────────────────────────────────────────

/**
 * Execute a CRUD operation on a DS element with animation.
 * Implements real algorithms for each operation type.
 */
export async function executeDsOperation(
    elementId: string,
    action: string,
    params: DsOperationParams
): Promise<void> {
    const el = store.elements.find(e => e.id === elementId);
    if (!el) return;

    const values = parseValues(el.text);
    let newValues: string[];
    let highlightIndex = -1;
    let animStyle: 'dsOpInsert' | 'dsOpRemove' | 'dsOpUpdate' = 'dsOpInsert';

    switch (action) {
        // ── Array / Stack: push ──
        case 'push': {
            if (!params.value?.trim()) return;
            newValues = [...values, params.value.trim()];
            highlightIndex = newValues.length - 1;
            animStyle = 'dsOpInsert';
            break;
        }

        // ── Array / Stack: pop ──
        case 'pop': {
            if (values.length === 0) return;
            highlightIndex = values.length - 1;
            animStyle = 'dsOpRemove';
            newValues = values.slice(0, -1);
            break;
        }

        // ── Queue: enqueue (add to back) ──
        case 'enqueue': {
            if (!params.value?.trim()) return;
            newValues = [...values, params.value.trim()];
            highlightIndex = newValues.length - 1;
            animStyle = 'dsOpInsert';
            break;
        }

        // ── Queue: dequeue (remove from front) ──
        case 'dequeue': {
            if (values.length === 0) return;
            highlightIndex = 0;
            animStyle = 'dsOpRemove';
            newValues = values.slice(1);
            break;
        }

        // ── LinkedList: append (add to end) ──
        case 'append': {
            if (!params.value?.trim()) return;
            newValues = [...values, params.value.trim()];
            highlightIndex = newValues.length - 1;
            animStyle = 'dsOpInsert';
            break;
        }

        // ── LinkedList: prepend (add to start) ──
        case 'prepend': {
            if (!params.value?.trim()) return;
            newValues = [params.value.trim(), ...values];
            highlightIndex = 0;
            animStyle = 'dsOpInsert';
            break;
        }

        // ── LinkedList: removeFirst ──
        case 'removeFirst': {
            if (values.length === 0) return;
            highlightIndex = 0;
            animStyle = 'dsOpRemove';
            newValues = values.slice(1);
            break;
        }

        // ── LinkedList: removeLast ──
        case 'removeLast': {
            if (values.length === 0) return;
            highlightIndex = values.length - 1;
            animStyle = 'dsOpRemove';
            newValues = values.slice(0, -1);
            break;
        }

        // ── Array: insertAt ──
        case 'insertAt': {
            if (!params.value?.trim()) return;
            const idx = Math.max(0, Math.min(params.index ?? 0, values.length));
            newValues = [...values.slice(0, idx), params.value.trim(), ...values.slice(idx)];
            highlightIndex = idx;
            animStyle = 'dsOpInsert';
            break;
        }

        // ── Array: removeAt ──
        case 'removeAt': {
            const idx = params.index ?? 0;
            if (idx < 0 || idx >= values.length) return;
            highlightIndex = idx;
            animStyle = 'dsOpRemove';
            newValues = [...values.slice(0, idx), ...values.slice(idx + 1)];
            break;
        }

        // ── Array: update (replace value at index) ──
        case 'update': {
            if (!params.value?.trim()) return;
            const idx = params.index ?? 0;
            if (idx < 0 || idx >= values.length) return;
            newValues = [...values];
            newValues[idx] = params.value.trim();
            highlightIndex = idx;
            animStyle = 'dsOpUpdate';
            break;
        }

        // ── BinaryTree: BST insert ──
        case 'insert': {
            if (!params.value?.trim()) return;
            if (el.type === 'dsBinaryTree') {
                const result = bstInsert(values, params.value.trim());
                newValues = result.newValues;
                highlightIndex = result.insertIndex;
                animStyle = 'dsOpInsert';
            } else {
                return;
            }
            break;
        }

        // ── BinaryTree: BST remove / HashTable: remove by key ──
        case 'remove': {
            if (el.type === 'dsBinaryTree') {
                if (!params.value?.trim()) return;
                const result = bstRemove(values, params.value.trim());
                if (result.removeIndex === -1) return; // not found
                newValues = result.newValues;
                highlightIndex = result.removeIndex;
                animStyle = 'dsOpRemove';
            } else if (el.type === 'dsHashTable') {
                if (!params.key?.trim()) return;
                const key = params.key.trim();
                // Find the bucket index for visual highlight
                const capacity = el.dsCapacity || 5;
                highlightIndex = simpleHash(key, capacity);
                newValues = hashTableRemove(values, key);
                if (newValues.length === values.length) return; // key not found
                animStyle = 'dsOpRemove';
            } else {
                return;
            }
            break;
        }

        // ── HashTable: put (key:value) ──
        case 'put': {
            if (!params.key?.trim()) return;
            const key = params.key.trim();
            const val = params.value?.trim() || '';
            const capacity = el.dsCapacity || 5;
            highlightIndex = simpleHash(key, capacity);
            newValues = hashTablePut(values, key, val);
            animStyle = 'dsOpInsert';
            break;
        }

        default:
            return;
    }

    await animateDsOperation(elementId, highlightIndex, animStyle, values, newValues);
}
