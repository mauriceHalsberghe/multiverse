import type { JunkPieceLevel } from "./pieceLevels"

export const pointsForMerge = (createdLevel: JunkPieceLevel) =>
    (createdLevel * (createdLevel + 1)) / 2

export const MAX_LEVEL_MERGE_BONUS = 100