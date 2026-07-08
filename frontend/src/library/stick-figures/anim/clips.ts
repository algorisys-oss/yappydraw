/**
 * Motion clips (Phase A spike). A clip maps a normalized phase p∈[0,1) to a ClipPose
 * (angle offsets / pelvis bob / foot targets). The walk is procedural with foot
 * targets so IK plants the stance foot; idle/wave are simple angle-offset clips.
 */
import type { ClipPose, MotionClip } from './rig';

const TAU = Math.PI * 2;

// ─── Walk (side profile, foot-planting) ─────────────────────────────────────
const STRIDE = 26;     // ± foot travel in x under the hip
const LIFT = 22;       // swing-foot lift height
const GROUND_Y = 76;   // foot depth below the pelvis at rest
const STANCE = 0.6;    // fraction of the cycle a foot is planted
const HIP_BOB = 5;     // pelvis vertical bob amplitude
const ARM_SWING = 0.5; // shoulder swing amplitude (rad)
const ELBOW = 0.35;    // constant slight elbow bend (rad)

/** Foot target (pelvis-relative) for a leg at its own phase q. */
function footAt(q: number): { x: number; y: number } {
    q = ((q % 1) + 1) % 1;
    if (q < STANCE) {
        // Planted: slides from front to back at a constant rate (treadmill).
        const u = q / STANCE;
        return { x: STRIDE - 2 * STRIDE * u, y: GROUND_Y };
    }
    // Swing: arcs from back to front, lifting.
    const u = (q - STANCE) / (1 - STANCE);
    return { x: -STRIDE + 2 * STRIDE * u, y: GROUND_Y - LIFT * Math.sin(Math.PI * u) };
}

export const walkClip: MotionClip = {
    id: 'walk', name: 'Walk', duration: 1.0, loop: true,
    sample(p: number): ClipPose {
        const footL = footAt(p);
        const footR = footAt(p + 0.5);
        // Hip is lowest around each foot-strike (twice per cycle).
        const bob = -HIP_BOB * Math.abs(Math.sin(TAU * p));
        // Arms counter-swing the legs (left arm with right leg).
        const armL = ARM_SWING * Math.sin(TAU * (p + 0.5));
        const armR = ARM_SWING * Math.sin(TAU * p);
        return {
            root: { x: 0, y: bob },
            angles: {
                shoulder: 0.06,                    // slight forward lean
                upperArmL: armL, foreArmL: ELBOW,
                upperArmR: armR, foreArmR: ELBOW,
            },
            footTargets: { footL, footR },
        };
    },
};

// ─── Idle (subtle breathing) ────────────────────────────────────────────────
export const idleClip: MotionClip = {
    id: 'idle', name: 'Idle', duration: 3.2, loop: true,
    sample(p: number): ClipPose {
        const breathe = Math.sin(TAU * p);
        return {
            root: { x: 0, y: -1.5 * breathe },       // gentle rise/fall
            angles: {
                shoulder: 0.015 * breathe,
                upperArmL: 0.12 + 0.03 * breathe, foreArmL: 0.15,
                upperArmR: -0.12 - 0.03 * breathe, foreArmR: 0.15,
                thighL: 0.14, shinL: 0.02,           // relaxed A-stance
                thighR: -0.14, shinR: 0.02,
                head: 0.02 * breathe,
            },
        };
    },
};

// ─── Wave (one arm up, hand oscillates) ─────────────────────────────────────
export const waveClip: MotionClip = {
    id: 'wave', name: 'Wave', duration: 1.1, loop: true,
    sample(p: number): ClipPose {
        const wave = Math.sin(TAU * 2 * p);          // two waves per cycle
        return {
            angles: {
                // Right arm raised overhead, forearm swinging side to side.
                upperArmR: -2.35, foreArmR: -0.35 + 0.45 * wave,
                upperArmL: 0.16, foreArmL: 0.2,      // other arm relaxed
                thighL: 0.14, shinL: 0.02,
                thighR: -0.14, shinR: 0.02,
                head: 0.05,
            },
        };
    },
};

export const CLIPS: Record<string, MotionClip> = {
    walk: walkClip, idle: idleClip, wave: waveClip,
};
