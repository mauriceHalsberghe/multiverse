import type { CollisionEnterPayload } from "@react-three/rapier"
import { MAX_LEVEL, type SuikaPieceLevel } from "./pieceLevels"

type Metadata = { pieceId: number; pieceLevel: SuikaPieceLevel }

function isMetadata(value: unknown): value is Metadata {
    return typeof value === "object" && value !== null
        && "pieceId" in value && "pieceLevel" in value
        && typeof value.pieceId === "number"
        && typeof value.pieceLevel === "number"
}

export type MergeRequest = {
    firstId: number
    secondId: number
    nextLevel: SuikaPieceLevel | null
    worldPosition: [number, number, number]
}

export function readMerge(
    payload: CollisionEnterPayload,
    id: number,
    level: SuikaPieceLevel,
): MergeRequest | null {
    const thisBody = payload.target.rigidBody
    const otherBody = payload.other.rigidBody
    if (!thisBody || !otherBody) return null

    const other = otherBody.userData
    if (!isMetadata(other) || other.pieceLevel !== level) return null

    if (id > other.pieceId) return null

    const a = thisBody.translation()
    const b = otherBody.translation()
    return {
        firstId: id,
        secondId: other.pieceId,
        nextLevel: level >= MAX_LEVEL ? null : ((level + 1) as SuikaPieceLevel),
        worldPosition: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2],
    }
}