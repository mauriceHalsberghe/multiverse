import { useGLTF } from "@react-three/drei"
import { useMemo } from "react"
import { pieceModelPath } from "./pieceLevels"

export function usePieceModel(level: number) {
    const { scene } = useGLTF(pieceModelPath(level))
    return useMemo(() => scene.clone(), [scene])
}