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
    requestWattosChanceCubes: () => void
    requestJawasJunkMerge: () => void

    // Everything the player can interact with right now, the last one entered is the active one.
    // Filled by useInteractable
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

    // Updates in place when the id is already in the list, so it doesn't become active again
    setInteractable: (interactable) => set(({ interactables }) => ({
        interactables: interactables.some(({ id }) => id === interactable.id)
            ? interactables.map((item) => item.id === interactable.id ? interactable : item)
            : [...interactables, interactable],
    })),

    removeInteractable: (id) => set(({ interactables }) => ({
        interactables: interactables.filter((item) => item.id !== id),
    })),
}))
