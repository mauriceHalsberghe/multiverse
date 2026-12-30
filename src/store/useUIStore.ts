import { create } from 'zustand'
import { useGameStore } from './useGameStore'
import { useTransitionStore } from './useTransitionStore'

export type Interactable = {
    id: string
    label: string
    action: () => void
}

type UIStore = {
    isMobile: boolean
    setIsMobile: (isMobile: boolean) => void
    mapOpen: boolean
    setMapOpen: (mapOpen: boolean) => void
    menuOpen: boolean
    setMenuOpen: (menuOpen: boolean) => void
    requestWattosChanceCubes: () => void
    requestJawasJunkMerge: () => void

    interactables: Interactable[]
    setInteractable: (interactable: Interactable) => void
    removeInteractable: (id: string) => void
}

export const selectActiveInteract = (state: UIStore) => state.interactables.at(-1)

export const useUIStore = create<UIStore>((set) => ({
    isMobile: false,

    setIsMobile: (isMobile) => set({ isMobile }),

    mapOpen: false,
    setMapOpen: (mapOpen) => set({ mapOpen }),

    menuOpen: false,
    setMenuOpen: (menuOpen) => set({ menuOpen }),

    requestWattosChanceCubes: () => {
        if (useGameStore.getState().gameMode !== 'explore') return

        useTransitionStore.getState().play(() => {
            useGameStore.getState().setGameMode('wattos-chance-cubes')
        })
    },

    requestJawasJunkMerge: () => {
        if (useGameStore.getState().gameMode !== 'explore') return

        useTransitionStore.getState().play(() => {
            useGameStore.getState().setGameMode('jawas-junk-merge')
        })
    },

    interactables: [],

    setInteractable: (interactable) => set(({ interactables }) => ({
        interactables: interactables.some(({ id }) => id === interactable.id)
            ? interactables.map((item) => item.id === interactable.id ? interactable : item)
            : [...interactables, interactable],
    })),

    removeInteractable: (id) => set(({ interactables }) => ({
        interactables: interactables.filter((item) => item.id !== id),
    })),
}))
