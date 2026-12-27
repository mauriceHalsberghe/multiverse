import type { StoryStep } from '../store/useStoryStore'

type position = [number,number, number]

export type Landmark = {
    position: position
    minimapPosition?: position
    label: string
    type: 'poi' | 'prop'
    // Story step from which the name is shown, leave out to always show it
    visibleFrom?: StoryStep
}

export const LANDMARKS = {
    homestead:
    {
        position: [-20, -1.9, 15],
        label: 'Lars Homestead',
        type: 'poi'
    },
    r2:
    {
        position: [-5, 0, -60],
        label: 'R2 Unit',
        type: 'prop'
    },
    mos_espa:
    {
        position: [95, 0, -50],
        label: 'Mos Espa',
        type: 'poi'
    },
    jawa_camp:
    {
        position: [-30, 0, -105],
        label: 'Jawa Camp',
        type: 'poi',
        minimapPosition: [-30, 0, -115],
    },
    mos_eisley:
    {
        position: [-140, -0.1, -20],
        label: 'Mos Eisley',
        type: 'poi',
        minimapPosition: [-120, -0.1, -25],
    },
    sarlacc:
    {
        position: [117, -5.8, 70],
        label: 'Sarlacc Pit',
        type: 'poi'
    },
    escape_pod:
    {
        position: [40, 0.4, -140],
        label: 'Escape Pod',
        type: 'prop'
    },
    obi_wans_hut: 
    {
        position: [-75, 0, 128],
        label: "Obi-Wan's Hut",
        type: 'poi',
        visibleFrom: 'find_han',
    },
    jabbas_palace:
    {
        position: [20, 0, 125],
        label: "Jabba's Palace",
        type: 'poi'
    },
    tie_fighter:
    {
        position: [-25, 4, 90],
        label: "Broken Tie-Fighter",
        type: 'prop'
    },
} as const satisfies Record<string, Landmark>
