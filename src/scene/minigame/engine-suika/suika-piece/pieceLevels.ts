import { useGLTF } from "@react-three/drei"

export type SuikaPieceLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

export const PIECE_LEVELS = [ 
    { radius: 0.5 },
    { radius: 0.62 },
    { radius: 0.74 },
    { radius: 0.97 },
    { radius: 1.09 },
    { radius: 1.21 },
    { radius: 1.38 },
    { radius: 1.56 },
    { radius: 2.03 },
    { radius: 2.26 },
    { radius: 2.5 },
]

export const pieceModelPath = (level: number) => `/models/jawas/junk_pieces/level_${level}.glb`

PIECE_LEVELS.forEach((_, i) => useGLTF.preload(pieceModelPath(i + 1)))

export const MAX_LEVEL = PIECE_LEVELS.length

const DROP_LEVELS: SuikaPieceLevel[] = [1, 1, 1, 2, 2, 2, 3, 3, 4]

export const randomDropLevel = () =>
    DROP_LEVELS[Math.floor(Math.random() * DROP_LEVELS.length)]