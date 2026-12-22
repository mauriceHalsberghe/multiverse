import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import memoryChipImage from '../assets/inventory/memory_chip.webp'
import dataDiscImage from '../assets/inventory/data_disc.webp'

export const STEP_ORDER = [
    'talk_beru',
    'find_r2',
    'get_chip',
    'return_r2',
    'visit_ben',
    'find_han',
    'get_vent',
    'return_vent',
    'visit_jabba',
    'find_cargo',
    'return_cargo',
    'board_falcon',
    'epilogue',
] as const

export type StoryStep = (typeof STEP_ORDER)[number]

export const CARGO_IDS = ['crate_1', 'crate_2', 'crate_3'] as const
export type CargoId = (typeof CARGO_IDS)[number]

export type ActiveDialogue = {
    speaker: string
    lines: string[]
    image?: string
    audio?: string | string[]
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
    metHan: boolean
    hasVent: boolean
    ventDelivered: boolean
    cargoFound: CargoId[]
    jabbaSettled: boolean
    hasSpeederBoost: boolean

    wattoLosses: number
    jawaLosses: number

    discoveredVaporizers: string[]

    activeDialogue: ActiveDialogue | null
    dialogueLine: number
    itemToast: ItemToast | null
    finalePlaying: boolean
}

type StoryActions = {
    advanceTo: (step: StoryStep) => void

    grantChip: () => void
    installChip: () => void
    ejectDisc: () => void
    meetHan: () => void
    grantVent: (pity?: boolean) => void
    deliverVent: () => void
    collectCargo: (id: CargoId) => void
    settleJabba: () => void
    handOverDisc: () => void
    completeChapter1: () => void

    unlockSpeederBoost: () => void
    incrementWattoLosses: () => void
    incrementJawaLosses: () => void

    discoverVaporizer: (id: string) => void

    openDialogue: (dialogue: ActiveDialogue) => void
    advanceDialogue: () => void
    closeDialogue: () => void
    showItemToast: (toast: ItemToast) => void
    clearItemToast: () => void
    setFinalePlaying: (playing: boolean) => void

    resetStory: () => void
}

export type StoryStore = StoryState & StoryActions

export const WATTO_PITY_LOSSES = 4
export const JAWA_PITY_LOSSES = 3

const STORY_VERSION = 2

const initialState: StoryState = {
    chapter: 1,
    step: 'talk_beru',
    hasChip: false,
    chipInstalled: false,
    hasDisc: false,
    metHan: false,
    hasVent: false,
    ventDelivered: false,
    cargoFound: [],
    jabbaSettled: false,
    hasSpeederBoost: false,
    wattoLosses: 0,
    jawaLosses: 0,
    discoveredVaporizers: [],
    activeDialogue: null,
    dialogueLine: 0,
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

export const getObjectiveText = (
    state: Pick<StoryState, 'chapter' | 'step'> & Partial<Pick<StoryState, 'cargoFound'>>,
): string => {
    if (state.chapter >= 2) return 'Story complete. Explore Tatooine or head back to the Homestead'

    switch (state.step) {
        case 'talk_beru': return 'I. Talk to Aunt Beru at the Homestead'
        case 'find_r2': return 'II. Find the runaway droid'
        case 'get_chip': return 'III. Obtain a memory chip from Watto in Mos Espa'
        case 'return_r2': return 'IV. Bring the chip back to the droid'
        case 'visit_ben': return "V. Find Obi-Wan's hut and ask for help"
        case 'find_han': return 'VI. Find a smuggler in Mos Eisley'
        case 'get_vent': return 'VII. Get an intake vent from the Jawas'
        case 'return_vent': return 'VIII. Bring the intake vent to Han in Mos Eisley'
        case 'visit_jabba': return "IX. Settle Han's business at Jabba's Palace"
        case 'find_cargo': return `IX. Find Jabba's lost cargo near the Sarlacc Pit (${state.cargoFound?.length ?? 0}/${CARGO_IDS.length})`
        case 'return_cargo': return "IX. Bring the cargo back to Jabba's Palace"
        case 'board_falcon': return 'X. Return to Han in Mos Eisley'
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

            installChip: () => {
                const { hasChip, chipInstalled } = get()
                if (!hasChip || chipInstalled) return
                set({ hasChip: false, chipInstalled: true })
            },

            ejectDisc: () => {
                const { chipInstalled, hasDisc } = get()
                if (!chipInstalled || hasDisc) return
                set({ hasDisc: true, step: 'visit_ben', itemToast: { title: 'Data Disc acquired', image: dataDiscImage } })
            },

            meetHan: () => {
                const { step, metHan } = get()
                if (step !== 'find_han' || metHan) return
                set({ metHan: true, step: 'get_vent' })
            },

            grantVent: (pity = false) => {
                const { step, hasVent } = get()
                if (step !== 'get_vent' || hasVent) return
                set({
                    hasVent: true,
                    step: 'return_vent',
                    itemToast: { title: pity ? 'The Jawas took pity on you: Intake Vent acquired' : 'Intake Vent acquired' },
                })
            },

            deliverVent: () => {
                const { step, hasVent } = get()
                if (step !== 'return_vent' || !hasVent) return
                set({ hasVent: false, ventDelivered: true, step: 'visit_jabba' })
            },

            collectCargo: (id) => {
                const { step, cargoFound } = get()
                if (step !== 'find_cargo' || cargoFound.includes(id)) return

                const next = [...cargoFound, id]
                const complete = next.length >= CARGO_IDS.length
                set({
                    cargoFound: next,
                    step: complete ? 'return_cargo' : 'find_cargo',
                    itemToast: { title: `Jabba's Cargo ${next.length}/${CARGO_IDS.length}` },
                })
            },

            settleJabba: () => {
                const { step, jabbaSettled } = get()
                if (step !== 'return_cargo' || jabbaSettled) return
                set({ jabbaSettled: true, step: 'board_falcon' })
            },

            // Starts the finale. The disc only leaves the inventory in completeChapter1,
            // so a reload during the finale doesn't lose it (finalePlaying isn't saved).
            handOverDisc: () => {
                const { step, hasDisc, finalePlaying } = get()
                if (step !== 'board_falcon' || !hasDisc || finalePlaying) return
                set({ finalePlaying: true })
            },

            completeChapter1: () => {
                if (get().step !== 'board_falcon') return
                set({ hasDisc: false, chapter: 2, step: 'epilogue', finalePlaying: false })
            },

            unlockSpeederBoost: () => set({ hasSpeederBoost: true }),

            incrementWattoLosses: () => {
                if (get().step !== 'get_chip') return
                set((s) => ({ wattoLosses: s.wattoLosses + 1 }))
            },

            incrementJawaLosses: () => {
                if (get().step !== 'get_vent') return
                set((s) => ({ jawaLosses: s.jawaLosses + 1 }))
            },

            discoverVaporizer: (id) =>
                set((s) =>
                    s.discoveredVaporizers.includes(id)
                        ? s
                        : { discoveredVaporizers: [...s.discoveredVaporizers, id] }
                ),

            openDialogue: (dialogue) => set({ activeDialogue: dialogue, dialogueLine: 0 }),
            // Shows the next line, or closes the dialogue after the last one
            advanceDialogue: () => {
                const { activeDialogue, dialogueLine, closeDialogue } = get()
                if (!activeDialogue) return
                if (dialogueLine < activeDialogue.lines.length - 1) {
                    set({ dialogueLine: dialogueLine + 1 })
                } else {
                    closeDialogue()
                }
            },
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
            version: STORY_VERSION,
            storage: createJSONStorage(() => (expoMode ? noopStorage : localStorage)),
            // Old saves can hold steps that no longer exist (get_coil, go_relay): restart the story,
            // but keep the speeder boost and discovered vaporizers.
            migrate: (persisted) => {
                const old = (persisted ?? {}) as Partial<StoryState>
                const keep = {
                    hasSpeederBoost: old.hasSpeederBoost ?? false,
                    discoveredVaporizers: old.discoveredVaporizers ?? [],
                }
                if (old.step && (STEP_ORDER as readonly string[]).includes(old.step)) {
                    return { ...initialState, ...old, ...keep }
                }
                return { ...initialState, ...keep }
            },
            partialize: (state) => ({
                chapter: state.chapter,
                step: state.step,
                hasChip: state.hasChip,
                chipInstalled: state.chipInstalled,
                hasDisc: state.hasDisc,
                metHan: state.metHan,
                hasVent: state.hasVent,
                ventDelivered: state.ventDelivered,
                cargoFound: state.cargoFound,
                jabbaSettled: state.jabbaSettled,
                hasSpeederBoost: state.hasSpeederBoost,
                wattoLosses: state.wattoLosses,
                jawaLosses: state.jawaLosses,
                discoveredVaporizers: state.discoveredVaporizers,
            }),
        }
    )
)
