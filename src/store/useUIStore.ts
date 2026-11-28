import { create } from 'zustand'
import { useGameStore } from './useGameStore'
import { useTransitionStore } from './useTransitionStore'

type UIStore = {
    isMobile: boolean
    isGraffitiNearby: boolean
    isWattoNearby: boolean
    graffitiSprayRequestCount: number
    setIsMobile: (isMobile: boolean) => void
    setIsGraffitiNearby: (isNearby: boolean) => void
    setIsWattoNearby: (isNearby: boolean) => void
    requestGraffitiSpray: () => void
    requestWattoGamble: () => void
}

export const useUIStore = create<UIStore>((set, get) => ({
    isMobile: false,

    isGraffitiNearby: false,
    isWattoNearby: false,

    graffitiSprayRequestCount: 0,

    setIsMobile: (isMobile) => set({ isMobile }),
    setIsGraffitiNearby: (isNearby) => set({ isGraffitiNearby: isNearby }),
    setIsWattoNearby: (isNearby) => set({ isWattoNearby: isNearby }),

    requestGraffitiSpray: () => set((state) => ({
        graffitiSprayRequestCount: state.graffitiSprayRequestCount + 1,
    })),

    requestWattoGamble: () => {
        if (!get().isWattoNearby) return

        if (useGameStore.getState().gameMode !== 'explore') return

        useTransitionStore.getState().play(() => {
            useGameStore.getState().setGameMode('dice')
        })
    },
}))
