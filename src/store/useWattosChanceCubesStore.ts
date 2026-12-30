import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { useTransitionStore } from './useTransitionStore'
import { migrateStorageKey } from '../utils/migrateStorageKey'
import { expoMode, getSaveStorage } from '../utils/saveStorage'
import { useStoryStore } from './useStoryStore'

export type Choice = 'red' | 'blue'

export type FaceResult = {
    value: number
    color: Choice
}

type WattosChanceCubesStore = {
    phase: 'idle' | 'rolling'
    choice: Choice | null
    rollId: number

    streak: number
    bestStreak: number
    history: Choice[]
    lastFace: FaceResult | null
    lastWon: boolean | null
    lastWonChip: boolean

    closing: boolean
    showTutorial: boolean | null

    showResult: boolean
    lostStreak: number

    roll: (choice: Choice) => void
    finishRoll: (face: FaceResult) => void
    setShowTutorial: (showTutorial: boolean) => void
    setClosing: (closing: boolean) => void

    requestClose: () => void
    dismissResult: () => void

}

export const selectTutorialOpen = (state: WattosChanceCubesStore) =>
    state.showTutorial ?? (expoMode || state.bestStreak === 0)

const STORAGE_KEY = 'wattos-chance-cubes'
migrateStorageKey('watto-chance-cube', STORAGE_KEY)

export const useWattosChanceCubesStore = create<WattosChanceCubesStore>()(
    persist(
        (set, get) => ({
            phase: 'idle',
            choice: null,
            rollId: 0,

            streak: 0,
            bestStreak: 0,
            history: [],
            lastFace: null,
            lastWon: null,
            lastWonChip: false,

            closing: false,
            showTutorial: null,

            showResult: false,
            lostStreak: 0,

            roll: (choice) => {
                if (useTransitionStore.getState().active) return
                if (get().phase !== 'idle') return
                if (get().showResult && get().lastWon === false) return
                set({ choice, phase: 'rolling', rollId: get().rollId + 1, showResult: false })
            },

            finishRoll: (face) => {
                const { phase, choice, streak, bestStreak, history } = get()
                if (phase !== 'rolling' || choice === null) return

                const won = face.color === choice
                const nextStreak = won ? streak + 1 : 0

                const wonChip = useStoryStore.getState().step === 'get_chip' && nextStreak >= 3
                if (wonChip) {
                    useStoryStore.getState().grantChip()
                }

                set({
                    phase: 'idle',
                    lastFace: face,
                    lastWon: won,
                    lastWonChip: wonChip,
                    streak: nextStreak,
                    bestStreak: Math.max(bestStreak, nextStreak),
                    history: won ? [...history, face.color] : [],
                    showResult: true,
                    lostStreak: won ? 0 : streak,
                })
            },

            setShowTutorial: (showTutorial) => set({ showTutorial }),
            setClosing: (closing) => set({ closing }),

            requestClose: () => {
                if (get().closing) return
                useTransitionStore.getState().play(() => set({ closing: true }))
            },
            dismissResult: () => set({ showResult: false }),

        }),
        {
            name: STORAGE_KEY,
            storage: createJSONStorage(getSaveStorage),
            partialize: (state) => ({ bestStreak: state.bestStreak }),
        }
    )
)