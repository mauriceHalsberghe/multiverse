import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useTransitionStore } from './useTransitionStore'
import { PIECE_LEVELS, randomDropLevel, type SuikaPieceLevel } from '../scene/minigame/engine-suika/suika-piece/pieceLevels'
import type { MergeRequest } from '../scene/minigame/engine-suika/suika-piece/mergeRules'
import { DROP_DELAY_MS, FRAME_CEILING_Y, FRAME_FLOOR_Y, FRAME_INNER_HALF_WIDTH, FRAME_WORLD_POSITION, MOVE_STEP, SPAWN_Y } from '../scene/minigame/engine-suika/environment/frameBounds'
import { MAX_LEVEL_MERGE_BONUS, pointsForMerge } from '../scene/minigame/engine-suika/suika-piece/scoring'


type Position = [number, number, number]

export type SuikaPieceData = {
    id: number
    level: SuikaPieceLevel
    position: Position
    merged?: boolean
}

export type SuikaScorePopup = {
    id: number
    points: number
    position: Position
}

type SuikaStore = {
    phase: 'playing' | 'gameOver'

    pieces: SuikaPieceData[]
    nextPieceId: number
    scorePopups: SuikaScorePopup[]
    nextScorePopupId: number

    previewVisible: boolean

    score: number
    bestScore: number
    highestLevel: SuikaPieceLevel
    nextLevel: SuikaPieceLevel
    dropX: number

    closing: boolean

    removePiece: (id: number) => void
    removeScorePopup: (id: number) => void
    dropPiece: () => void
    moveDrop: (direction: number) => void

    mergePieces: (merge: MergeRequest) => void
    endGame: () => void
    restart: () => void

    setClosing: (closing: boolean) => void
    requestClose: () => void
}

let previewTimeout: ReturnType<typeof setTimeout> | null = null

function clampDropX(x: number, level: SuikaPieceLevel) {
    const limit = FRAME_INNER_HALF_WIDTH - PIECE_LEVELS[level - 1].radius
    return Math.max(-limit, Math.min(limit, x))
}

export const useSuikaStore = create<SuikaStore>()(
    
    persist(
        
        (set, get) => ({
            phase: 'playing',

            pieces: [],
            nextPieceId: 0,
            scorePopups: [],
            nextScorePopupId: 0,

            score: 0,
            bestScore: 0,
            highestLevel: 1,
            nextLevel: randomDropLevel(),

            previewVisible: true,
            dropX: 0,

            closing: false,

            removePiece: (id) => set((s) => ({ pieces: s.pieces.filter((p) => p.id !== id) })),
            removeScorePopup: (id) => set((s) => ({ scorePopups: s.scorePopups.filter((popup) => popup.id !== id) })),

            dropPiece: () => {
                const { phase, pieces, nextPieceId, nextLevel, dropX,previewVisible } = get()
                if (phase !== 'playing') return

                if (!previewVisible) return

                const newLevel = randomDropLevel()

                set({
                    pieces: [...pieces, { id: nextPieceId, level: nextLevel, position: [dropX, SPAWN_Y, 0] }],
                    nextPieceId: nextPieceId + 1,
                    nextLevel: newLevel,
                    dropX: clampDropX(dropX, newLevel),
                    previewVisible: false
                })

                previewTimeout = setTimeout(() => {
                    previewTimeout = null
                    if (get().phase === 'playing') set({ previewVisible: true })
                }, DROP_DELAY_MS)
            },

            moveDrop: (direction) => {
                const { phase, dropX, nextLevel } = get()
                if (phase !== 'playing') return

                const newX = clampDropX(dropX + direction * MOVE_STEP, nextLevel)

                set({ dropX: newX })
            },

            mergePieces: ({ firstId, secondId, nextLevel, worldPosition }) => {
                if (!worldPosition.every(Number.isFinite)) return

                const { phase, pieces, nextPieceId, score, bestScore, highestLevel, scorePopups, nextScorePopupId } = get()

                const bothExist = pieces.some((p) => p.id === firstId) && pieces.some((p) => p.id === secondId)
                if (phase !== 'playing' || !bothExist) return

                const remaining = pieces.filter((p) => p.id !== firstId && p.id !== secondId)
                const points = nextLevel === null ? MAX_LEVEL_MERGE_BONUS : pointsForMerge(nextLevel)
                const popupPosition: Position = [
                    worldPosition[0] - FRAME_WORLD_POSITION[0],
                    worldPosition[1] - FRAME_WORLD_POSITION[1],
                    worldPosition[2] - FRAME_WORLD_POSITION[2],
                ]
                const popup = {
                    id: nextScorePopupId,
                    points,
                    position: popupPosition,
                }

                if (nextLevel === null) {
                    const newScore = score + points
                    set({
                        pieces: remaining,
                        score: newScore,
                        bestScore: Math.max(bestScore, newScore),
                        scorePopups: [...scorePopups, popup],
                        nextScorePopupId: nextScorePopupId + 1,
                    })
                    return
                }

                const { radius } = PIECE_LEVELS[nextLevel - 2]
                const limit = FRAME_INNER_HALF_WIDTH - radius
                const x = Math.max(-limit, Math.min(limit, worldPosition[0] - FRAME_WORLD_POSITION[0]))
                const y = Math.min(FRAME_CEILING_Y - radius, Math.max(FRAME_FLOOR_Y + radius, worldPosition[1] - FRAME_WORLD_POSITION[1]))

                const newScore = score + points

                set({
                    pieces: [
                        ...pieces.filter((p) => p.id !== firstId && p.id !== secondId),
                        { id: nextPieceId, level: nextLevel, position: [x, y, 0], merged: true },
                    ],
                    nextPieceId: nextPieceId + 1,
                    score: newScore,
                    bestScore: Math.max(bestScore, newScore),
                    highestLevel: Math.max(highestLevel, nextLevel) as SuikaPieceLevel,
                    scorePopups: [...scorePopups, popup],
                    nextScorePopupId: nextScorePopupId + 1,
                })
            },

            endGame: () => {
                if (get().phase === 'playing') set({ phase: 'gameOver', previewVisible: false })
            },

            restart: () => {
                if (previewTimeout) {
                    clearTimeout(previewTimeout)
                    previewTimeout = null
                }
                
                set({
                    phase: 'playing',
                    pieces: [],
                    nextPieceId: 0,
                    scorePopups: [],
                    score: 0,
                    highestLevel: 1,
                    nextLevel: randomDropLevel(),
                    dropX: 0,
                    previewVisible: true
                })
            },

            setClosing: (closing) => set({ closing }),

            requestClose: () => {
                if (get().closing) return
                useTransitionStore.getState().play(() => set({ closing: true }))
            },
        }),
        {
            name: 'engine-suika',
            partialize: (state) => ({ bestScore: state.bestScore }),
        }
    )
)