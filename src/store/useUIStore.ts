import { create } from 'zustand'
import { useGameStore } from './useGameStore'
import { useTransitionStore } from './useTransitionStore'

export type ActiveInteract = {
    id: string
    labelDesktop: string
    labelMobile: string
    action: () => void
}

type UIStore = {
    isMobile: boolean
    isGraffitiNearby: boolean
    isWattoNearby: boolean
    isJawaNearby: boolean
    graffitiSprayRequestCount: number
    setIsMobile: (isMobile: boolean) => void
    setIsGraffitiNearby: (isNearby: boolean) => void
    setIsWattoNearby: (isNearby: boolean) => void
    setIsJawaNearby: (isNearby: boolean) => void
    requestGraffitiSpray: () => void
    requestWattosChanceCubes: () => void
    requestJawasJunkMerge: () => void

    activeInteract: ActiveInteract | null
    setActiveInteract: (interact: ActiveInteract) => void
    clearActiveInteract: (id: string) => void
}

export const useUIStore = create<UIStore>((set, get) => ({
    isMobile: false,

    isGraffitiNearby: false,
    isWattoNearby: false,
    isJawaNearby: false,

    graffitiSprayRequestCount: 0,

    setIsMobile: (isMobile) => set({ isMobile }),
    setIsGraffitiNearby: (isNearby) => set({ isGraffitiNearby: isNearby }),
    setIsWattoNearby: (isNearby) => set({ isWattoNearby: isNearby }),
    setIsJawaNearby: (isNearby) => set({ isJawaNearby: isNearby }),

    requestGraffitiSpray: () => set((state) => ({
        graffitiSprayRequestCount: state.graffitiSprayRequestCount + 1,
    })),

    requestWattosChanceCubes: () => {
        if (!get().isWattoNearby) return

        if (useGameStore.getState().gameMode !== 'explore') return

        useTransitionStore.getState().play(() => {
            useGameStore.getState().setGameMode('wattos-chance-cubes')
        })
    },

    requestJawasJunkMerge: () => {
        if (!get().isJawaNearby) return

        if (useGameStore.getState().gameMode !== 'explore') return

        useTransitionStore.getState().play(() => {
            useGameStore.getState().setGameMode('jawas-junk-merge')
        })
    },

    activeInteract: null,
    setActiveInteract: (interact) => set({ activeInteract: interact }),

    clearActiveInteract: (id) => set((state) => (
        state.activeInteract?.id === id ? { activeInteract: null } : state
    )),
}))
