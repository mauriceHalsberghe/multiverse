import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import hiltImage from '../assets/hilt.png'
import memoryChipImage from '../assets/inventory/memory_chip.webp'

export const STEP_ORDER = [
    'talk_beru',
    'find_r2',
    'get_chip',
    'return_r2',
    'get_coil',
    'visit_ben',
    'find_han',
    'go_relay',
    'epilogue',
] as const

export type StoryStep = (typeof STEP_ORDER)[number]

export type ActiveDialogue = {
    speaker: string
    lines: string[]
    image?: string
    audio?: string
    onClose?: () => void
}

export type ItemToast = {
    title: string
    image?: string
}

type StoryState = {
    chapter: number
    step: StoryStep

    hasChip: boolean
    chipInstalled: boolean
    hasDisc: boolean
    hasCoil: boolean
    hasHilt: boolean
    metHan: boolean
    hasSpeederBoost: boolean

    wattoLosses: number
    jawaLosses: number

    discoveredVaporizers: string[]

    activeDialogue: ActiveDialogue | null
    itemToast: ItemToast | null
    finalePlaying: boolean
}

type StoryActions = {
    advanceTo: (step: StoryStep) => void

    grantChip: () => void
    installChipAndEjectDisc: () => void
    grantCoil: () => void
    grantHiltAndTip: () => void
    meetHan: () => void
    completeChapter1: () => void

    unlockSpeederBoost: () => void
    incrementWattoLosses: () => void
    incrementJawaLosses: () => void

    discoverVaporizer: (id: string) => void

    openDialogue: (dialogue: ActiveDialogue) => void
    closeDialogue: () => void
    showItemToast: (toast: ItemToast) => void
    clearItemToast: () => void
    setFinalePlaying: (playing: boolean) => void

    resetStory: () => void
}

export type StoryStore = StoryState & StoryActions

export const WATTO_PITY_LOSSES = 4
export const JAWA_PITY_LOSSES = 3

const initialState: StoryState = {
    chapter: 1,
    step: 'talk_beru',
    hasChip: false,
    chipInstalled: false,
    hasDisc: false,
    hasCoil: false,
    hasHilt: false,
    metHan: false,
    hasSpeederBoost: false,
    wattoLosses: 0,
    jawaLosses: 0,
    discoveredVaporizers: [],
    activeDialogue: null,
    itemToast: null,
    finalePlaying: false,
}

const expoMode = import.meta.env.VITE_EXPO === 'true'

const noopStorage: StateStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
}

export const isStepAtLeast = (current: StoryStep, step: StoryStep) =>
    STEP_ORDER.indexOf(current) >= STEP_ORDER.indexOf(step)

export const getObjectiveText = (state: Pick<StoryState, 'chapter' | 'step'>): string => {
    if (state.chapter >= 2) return 'Story complete. Explore Tatooine or head back to the Homestead'

    switch (state.step) {
        case 'talk_beru': return 'I. Talk to Aunt Beru at the Homestead'
        case 'find_r2': return 'II. Find the runaway droid'
        case 'get_chip': return 'III. Obtain a memory chip from Watto in Mos Espa'
        case 'return_r2': return 'IV. Bring the chip back to the droid'
        case 'get_coil': return 'V. Get a signal coil from the Jawas'
        case 'visit_ben': return 'VI. Take the disc and the coil to the hermit'
        case 'find_han': return 'VII. Find the smuggler at the Cantina'
        case 'go_relay': return 'VIII. Drive to the relay'
        case 'epilogue': return 'Story complete. Explore Tatooine or head back to the Homestead'
    }
}

export const useStoryStore = create<StoryStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            advanceTo: (step) => set({ step }),

            grantChip: () => {
                if (get().step !== 'get_chip') return
                set({ hasChip: true, step: 'return_r2', itemToast: { title: 'Memory Chip acquired', image: memoryChipImage } })
            },

            installChipAndEjectDisc: () => {
                const { hasChip, chipInstalled } = get()
                if (!hasChip || chipInstalled) return
                set({ hasChip: false, chipInstalled: true, hasDisc: true, step: 'get_coil', itemToast: { title: 'Data Disc acquired' } })
            },

            grantCoil: () => {
                if (get().step !== 'get_coil') return
                set({ hasCoil: true, step: 'visit_ben', itemToast: { title: 'Signal Coil acquired' } })
            },

            grantHiltAndTip: () => {
                const { hasDisc, hasCoil, hasHilt } = get()
                if (!hasDisc || !hasCoil || hasHilt) return
                set({ hasHilt: true, step: 'find_han', itemToast: { title: 'Hilt acquired', image: hiltImage } })
            },

            meetHan: () => {
                const { hasHilt, metHan } = get()
                if (!hasHilt || metHan) return
                set({ metHan: true, step: 'go_relay' })
            },

            completeChapter1: () => {
                if (!get().metHan) return
                set({ chapter: 2, step: 'epilogue', finalePlaying: false })
            },

            unlockSpeederBoost: () => set({ hasSpeederBoost: true }),

            incrementWattoLosses: () => {
                if (get().step !== 'get_chip') return
                set((s) => ({ wattoLosses: s.wattoLosses + 1 }))
            },

            incrementJawaLosses: () => {
                if (get().step !== 'get_coil') return
                set((s) => ({ jawaLosses: s.jawaLosses + 1 }))
            },

            discoverVaporizer: (id) =>
                set((s) =>
                    s.discoveredVaporizers.includes(id)
                        ? s
                        : { discoveredVaporizers: [...s.discoveredVaporizers, id] }
                ),

            openDialogue: (dialogue) => set({ activeDialogue: dialogue }),
            closeDialogue: () => {
                const dialogue = get().activeDialogue
                if (!dialogue) return
                set({ activeDialogue: null })
                dialogue.onClose?.()
            },
            showItemToast: (toast) => set({ itemToast: toast }),
            clearItemToast: () => set({ itemToast: null }),
            setFinalePlaying: (playing) => set({ finalePlaying: playing }),

            resetStory: () => set((s) => ({
                ...initialState,
                hasSpeederBoost: expoMode ? false : s.hasSpeederBoost,
            })),
        }),
        {
            name: 'story',
            storage: createJSONStorage(() => (expoMode ? noopStorage : localStorage)),
            partialize: (state) => ({
                chapter: state.chapter,
                step: state.step,
                hasChip: state.hasChip,
                chipInstalled: state.chipInstalled,
                hasDisc: state.hasDisc,
                hasCoil: state.hasCoil,
                hasHilt: state.hasHilt,
                metHan: state.metHan,
                hasSpeederBoost: state.hasSpeederBoost,
                wattoLosses: state.wattoLosses,
                jawaLosses: state.jawaLosses,
                discoveredVaporizers: state.discoveredVaporizers,
            }),
        }
    )
)
