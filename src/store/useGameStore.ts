import { create } from 'zustand'

export type GameMode = 'explore' | 'wattos-chance-cubes' | "jawas-junk-merge"

type GameStore = {
    gameMode: GameMode
    setGameMode: (gameMode: GameMode) => void
    started: boolean
    setStarted: (started: boolean) => void
    controlsOpen: boolean
    setControlsOpen: (controlsOpen: boolean) => void
}

export const useGameStore = create<GameStore>((set) => ({
    gameMode: 'explore',
    setGameMode: (gameMode) => set({ gameMode }),
    started: false,
    setStarted: (started) => set({ started }),
    controlsOpen: false,
    setControlsOpen: (controlsOpen) => set({ controlsOpen }),
}))