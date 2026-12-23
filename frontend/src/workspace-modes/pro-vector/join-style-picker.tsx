import { Show, type Component } from "solid-js";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import { store } from "../../store/app-store";
import {
    joinKind, setJoinKind, joinRadius, setJoinRadius, joinDistance, setJoinDistance, type JoinKind,
} from "../../utils/join-style";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];

/**
 * How Join meets two ends: Straight, Extend, Fillet (with a radius) or Chamfer (with a
 * distance). One setting for every Join command; see `utils/join-style.ts`.
 */
export const JoinStylePicker: Component<{ testId: string }> = (props) => {
    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());
    const size = () => joinKind() === 'fillet' ? joinRadius() : joinDistance();
    const setSize = (px: number) => joinKind() === 'fillet' ? setJoinRadius(px) : setJoinDistance(px);
    return (
        <span class="pv-join-style" data-testid={props.testId} title={t('pathCommands.joinStyleHint')}>
            <select class="pv-unit pv-join-kind" data-testid={`${props.testId}-kind`} aria-label={t('pathCommands.joinStyle')}
                value={joinKind()} onChange={(e) => setJoinKind(e.currentTarget.value as JoinKind)}>
                <option value="straight">{t('pathCommands.joinStraight')}</option>
                <option value="extend">{t('pathCommands.joinExtend')}</option>
                <option value="fillet">{t('pathCommands.joinFillet')}</option>
                <option value="chamfer">{t('pathCommands.joinChamfer')}</option>
            </select>
            <Show when={joinKind() === 'fillet' || joinKind() === 'chamfer'}>
                <span class="pv-field-input pv-join-size" data-testid={`${props.testId}-size`}
                    title={joinKind() === 'fillet' ? t('pathCommands.joinRadius') : t('pathCommands.joinDistance')}>
                    <MathNumberInput value={Math.round(size() * perPx() * 1000) / 1000} step={1} live={false} unit={unit()}
                        title={joinKind() === 'fillet' ? t('pathCommands.joinRadius') : t('pathCommands.joinDistance')}
                        onCommit={(v) => { if (Number.isFinite(v) && v > 0) setSize(v / perPx()); }} />
                </span>
                <span class="pv-spacing-unit">{unit()}</span>
            </Show>
        </span>
    );
};

export default JoinStylePicker;
