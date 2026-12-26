import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import memoryChipImage from '../assets/inventory/memory_chip.webp'
import dataDiscImage from '../assets/inventory/data_disc.webp'
import intakeVentImage from '../assets/inventory/intake_vent.webp'
import cargoCrateImage from '../assets/inventory/cargo_crate.webp'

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

export const DEFAULT_VOICE_VOLUME = 0.5

export type ActiveDialogue = {
    speaker: string
    lines: string[]
    audio?: string | string[]
    volume?: number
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
    hasVent: boolean
    cargoFound: CargoId[]
    jabbaSettled: boolean
    hasSpeederBoost: boolean

    activeDialogue: ActiveDialogue | null
    dialogueLine: number
    itemToast: ItemToast | null
    finalePlaying: boolean
    showStoryComplete: boolean
}

type StoryActions = {
    advanceTo: (step: StoryStep) => void

    grantChip: () => void
    installChip: () => void
    ejectDisc: () => void
    meetHan: () => void
    grantVent: () => void
    deliverVent: () => void
    collectCargo: (id: CargoId) => void
    loseCargo: () => void
    settleJabba: () => void
    handOverDisc: () => void
    completeChapter1: () => void

    unlockSpeederBoost: () => void

    openDialogue: (dialogue: ActiveDialogue) => void
    setDialogueVolume: (volume: number) => void
    advanceDialogue: () => void
    closeDialogue: () => void
    clearItemToast: () => void
    hideStoryComplete: () => void

    resetStory: () => void
}

export type StoryStore = StoryState & StoryActions

const STORY_VERSION = 2

const initialState: StoryState = {
    chapter: 1,
    step: 'talk_beru',
    hasChip: false,
    chipInstalled: false,
    hasDisc: false,
    hasVent: false,
    cargoFound: [],
    jabbaSettled: false,
    hasSpeederBoost: false,
    activeDialogue: null,
    dialogueLine: 0,
    itemToast: null,
    finalePlaying: false,
    showStoryComplete: false,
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
        case 'board_falcon': return 'X. Give the data disc to Han at the Falcon'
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
                if (get().step !== 'find_han') return
                set({ step: 'get_vent' })
            },

            grantVent: () => {
                const { step, hasVent } = get()
                if (step !== 'get_vent' || hasVent) return
                set({
                    hasVent: true,
                    step: 'return_vent',
                    itemToast: { title: 'Intake Vent acquired', image: intakeVentImage },
                })
            },

            deliverVent: () => {
                const { step, hasVent } = get()
                if (step !== 'return_vent' || !hasVent) return
                set({ hasVent: false, step: 'visit_jabba' })
            },

            collectCargo: (id) => {
                const { step, cargoFound } = get()
                if (step !== 'find_cargo' || cargoFound.includes(id)) return

                const next = [...cargoFound, id]
                const complete = next.length >= CARGO_IDS.length
                set({
                    cargoFound: next,
                    step: complete ? 'return_cargo' : 'find_cargo',
                    itemToast: { title: `Cargo ${next.length}/${CARGO_IDS.length}`, image: cargoCrateImage },
                })
            },

            // Puts every crate back at the pit, also when all of them were already collected
            loseCargo: () => {
                const { step, cargoFound } = get()
                if (step !== 'find_cargo' && step !== 'return_cargo') return
                if (cargoFound.length === 0) return
                set({ cargoFound: [], step: 'find_cargo' })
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
                set({ hasDisc: false, chapter: 2, step: 'epilogue', finalePlaying: false, showStoryComplete: true })
            },

            unlockSpeederBoost: () => set({ hasSpeederBoost: true }),

            openDialogue: (dialogue) => set({ activeDialogue: dialogue, dialogueLine: 0 }),
            setDialogueVolume: (volume) =>
                set((s) => (s.activeDialogue ? { activeDialogue: { ...s.activeDialogue, volume } } : s)),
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
            clearItemToast: () => set({ itemToast: null }),
            hideStoryComplete: () => set({ showStoryComplete: false }),

            resetStory: () => set((s) => ({
                ...initialState,
                hasSpeederBoost: expoMode ? false : s.hasSpeederBoost,
            })),
        }),
        {
            name: 'story',
            version: STORY_VERSION,
            storage: createJSONStorage(() => (expoMode ? noopStorage : localStorage)),
            migrate: (persisted) => {
                const old = (persisted ?? {}) as Partial<StoryState>
                const keep = { hasSpeederBoost: old.hasSpeederBoost ?? false }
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
                hasVent: state.hasVent,
                cargoFound: state.cargoFound,
                jabbaSettled: state.jabbaSettled,
                hasSpeederBoost: state.hasSpeederBoost,
            }),
        }
    )
)
