// Plain mutable position of the speeder, written every physics step and read by DOM UI (e.g. the minimap)
// without going through React state.
export const playerPosition = { x: 0, z: 0 }
export const playerRotation = {y: 0}