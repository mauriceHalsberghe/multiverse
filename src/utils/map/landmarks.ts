import type { StoryStep } from "../../store/useStoryStore"

type position = [number,number, number]

export type Landmark = {
    position: position
    minimapPosition?: position
    label: string
    type: 'poi' | 'prop'
    visibleFrom?: StoryStep
    labelPing?: StoryStep[]
}

export const LANDMARKS = {
    homestead:
    {
        position: [-20, -1.9, 15],
        label: 'Lars Homestead',
        type: 'poi',
        labelPing: ['talk_beru']
    },
    r2:
    {
        position: [-5, 0, -60],
        label: 'R2 Unit',
        type: 'prop',
        labelPing: ['find_r2', 'return_r2']
    },
    mos_espa:
    {
        position: [80, 0, -60],
        label: 'Mos Espa',
        type: 'poi',
        labelPing: ['get_chip']
    },
    jawa_camp:
    {
        position: [-30, 0, -105],
        label: 'Jawa Camp',
        type: 'poi',
        minimapPosition: [-30, 0, -115],
        labelPing: ['get_vent']
    },
    mos_eisley:
    {
        position: [-140, -0.1, -20],
        label: 'Mos Eisley',
        type: 'poi',
        minimapPosition: [-120, -0.1, -25],
        labelPing: ['find_han', 'return_vent', 'board_falcon']
    },
    sarlacc:
    {
        position: [117, -5.8, 70],
        label: 'Sarlacc Pit',
        type: 'poi',
        labelPing: ['find_cargo']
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
        labelPing: ['visit_ben']
    },
    jabbas_palace:
    {
        position: [20, 0, 125],
        label: "Jabba's Palace",
        type: 'poi',
        labelPing: ['visit_jabba', 'return_cargo']
    },
    tie_fighter:
    {
        position: [-25, 4, 90],
        label: "Broken Tie-Fighter",
        type: 'prop'
    },
} as const satisfies Record<string, Landmark>
