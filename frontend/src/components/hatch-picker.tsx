import { For, type Component } from 'solid-js';
import { t } from '../i18n';
import type { HatchType, PatternType } from '../types';
import { HATCH_TYPES, hatchTile } from '../utils/hatch';
import './hatch-picker.css';

/** The material hatches as small pictures, drawn from the same lines as the fill itself. */
const HatchThumb: Component<{ type: HatchType }> = (p) => {
    const tile = hatchTile({ type: p.type, color: '#000', spacing: 7, strokeWidth: 0.8 })!;
    const id = `hatch-thumb-${p.type}`;
    return (
        <svg width="100%" height="26" aria-hidden="true">
            <pattern id={id} patternUnits="userSpaceOnUse" width={tile.w} height={tile.h}>
                <path d={tile.lines.map(l => `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`).join('')} fill="none" stroke="currentColor" stroke-width={tile.lineWidth} stroke-linecap="round" />
                <For each={tile.dots}>{d => <circle cx={d[0]} cy={d[1]} r={tile.dotWidth / 2} fill="currentColor" />}</For>
            </pattern>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
    );
};

export const HatchPicker: Component<{ value: PatternType; onPick: (type: HatchType) => void }> = (props) => (
    <div class="hatch-picker" role="group" aria-label={t('hatch.title')} data-testid="hatch-picker">
        <For each={HATCH_TYPES}>{(h) => (
            <button type="button" title={t(`hatch.${h}`)} aria-label={t(`hatch.${h}`)} aria-pressed={props.value === h} onClick={() => props.onPick(h)}>
                <HatchThumb type={h} />
            </button>
        )}</For>
    </div>
);
