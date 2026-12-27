export const WORLD_HALF_SIZE = 260

// World x or z to a percentage of the .map-world element
export const toPercent = (value: number) => ((value + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100
