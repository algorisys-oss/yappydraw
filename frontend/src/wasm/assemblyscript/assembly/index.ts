// YappyDraw WASM module — AssemblyScript entry point
// Each phase adds exports here.

// Phase 0: trivial verification function
export function add(a: f64, b: f64): f64 {
  return a + b;
}

// Re-export future modules here:
// export { isPointInPolygon, distanceToSegment, ... } from './geometry';
