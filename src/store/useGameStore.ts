import { create } from 'zustand'

export type GameMode = 'explore' | 'wattos-chance-cubes' | "jawas-junk-merge"

// dead: frozen until the screen is black, respawning: moved to the spawn point on the next physics step
export type PlayerState = 'alive' | 'dead' | 'respawning'

type GameStore = {
    gameMode: GameMode
    setGameMode: (gameMode: GameMode) => void
    playerState: PlayerState
    setPlayerState: (playerState: PlayerState) => void
    started: boolean
    setStarted: (started: boolean) => void
    controlsOpen: boolean
    setControlsOpen: (controlsOpen: boolean) => void
}

export const useGameStore = create<GameStore>((set) => ({
    gameMode: 'explore',
    setGameMode: (gameMode) => set({ gameMode }),
    playerState: 'alive',
    setPlayerState: (playerState) => set({ playerState }),
    started: false,
    setStarted: (started) => set({ started }),
    controlsOpen: false,
    setControlsOpen: (controlsOpen) => set({ controlsOpen }),
}))