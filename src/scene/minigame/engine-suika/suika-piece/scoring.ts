import type { SuikaPieceLevel } from "./pieceLevels"

export const pointsForMerge = (createdLevel: SuikaPieceLevel) =>
    (createdLevel * (createdLevel + 1)) / 2