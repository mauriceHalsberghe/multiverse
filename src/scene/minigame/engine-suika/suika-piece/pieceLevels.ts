export type SuikaPieceLevel = 1 | 2 | 3 | 4 | 5 | 6

export const PIECE_HEIGHT = 0.25

export const PIECE_LEVELS = [ 
    { radius: 0.5, color: "#ff0000" },
    { radius: 0.75,  color: "#ffb700" },
    { radius: 1, color: "#ddff00" },
    { radius: 1.5,    color: "#00ff6e" },
    { radius: 2,  color: "#0048ff" },
    { radius: 2.5,    color: "#ff00cc" },
]

export const MAX_LEVEL = PIECE_LEVELS.length

const DROP_LEVELS: SuikaPieceLevel[] = [1, 1, 1, 1, 2]

export const randomDropLevel = () =>
    DROP_LEVELS[Math.floor(Math.random() * DROP_LEVELS.length)]