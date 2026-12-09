import type { SuikaPieceLevel } from "./pieceLevels"

export const pointsForMerge = (createdLevel: SuikaPieceLevel) =>
    (createdLevel * (createdLevel + 1)) / 2

export const MAX_LEVEL_MERGE_BONUS = 100