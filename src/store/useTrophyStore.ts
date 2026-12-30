import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getSaveStorage } from '../utils/saveStorage'

export const GRAFFITI_IDS = [
    'homestead',
    'jabbas_palace',
    'cantina',
    'landing_bay',
    'mos_espa_house_1_back',
    'mos_espa_house_1_front',
    'mos_espa_house_4',
    'obi_wans_hut',
    'tie_fighter',
] as const

export type GraffitiId = (typeof GRAFFITI_IDS)[number]

type TrophyStore = {
    graffiti: GraffitiId[]
    sprayGraffiti: (id: GraffitiId) => void
    mergedPodracers: boolean
    setMergedPodracers: () => void
    honkedHorn: boolean
    setHonkedHorn: () => void
}

export const useTrophyStore = create<TrophyStore>()(
    persist(
        (set, get) => ({
            graffiti: [],

            sprayGraffiti: (id) => {
                const { graffiti } = get()
                if (!graffiti.includes(id)) set({ graffiti: [...graffiti, id] })
            },

            mergedPodracers: false,
            setMergedPodracers: () => set({ mergedPodracers: true }),

            honkedHorn: false,
            setHonkedHorn: () => set({ honkedHorn: true }),
        }),
        {
            name: 'trophies',
            storage: createJSONStorage(getSaveStorage),
        }
    )
)
