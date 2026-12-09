import { useGLTF } from "@react-three/drei"

export type SuikaPieceLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

export const PIECE_HEIGHT = 0.25

export const PIECE_LEVELS = [ 
    { radius: 0.5, color: "#ff0000" },
    { radius: 0.62, color: "#ff8100" },
    { radius: 0.74, color: "#fcff00" },
    { radius: 0.97, color: "#7aff00" },
    { radius: 1.09, color: "#00ff07" },
    { radius: 1.21, color: "#00ff88" },
    { radius: 1.38, color: "#00f5ff" },
    { radius: 1.56, color: "#0074ff" },
    { radius: 2.03, color: "#0e00ff" },
    { radius: 2.26, color: "#8f00ff" },
    { radius: 2.5, color: "#ff00ee" },
]

export const pieceModelPath = (level: number) => `/models/jawas/junk_pieces/level_${level}.glb`

PIECE_LEVELS.forEach((_, i) => useGLTF.preload(pieceModelPath(i + 1)))

export const MAX_LEVEL = PIECE_LEVELS.length

const DROP_LEVELS: SuikaPieceLevel[] = [1, 1, 1, 2, 2, 2, 3, 3, 4]

export const randomDropLevel = () =>
    DROP_LEVELS[Math.floor(Math.random() * DROP_LEVELS.length)]