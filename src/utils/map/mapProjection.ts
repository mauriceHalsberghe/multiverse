export const WORLD_HALF_SIZE = 260

export const toPercent = (value: number) => ((value + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100
