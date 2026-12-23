type position = [number,number, number]

export type Landmark = {
    position: position
    minimapPosition?: position
    label: string
    type: 'poi' | 'story' | 'vaporizer'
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
        type: 'story'
    },
    mos_espa:
    {
        position: [80, 0, -62],
        label: 'Mos Espa',
        type: 'poi'
    },
    jawa_camp:
    {
        position: [-30, 0, -105],
        label: 'Jawa Camp',
        type: 'poi'
    },
    mos_eisley:
    {
        position: [-140, -0.1, -20],
        label: 'Mos Eisley',
        type: 'poi'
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
        type: 'poi'
    },
    obi_wans_hut: 
    {
        position: [-75, 0, 128],
        label: "Obi Wan's Hut",
        type: 'poi'
    },
    jabbas_palace:
    {
        position: [10, 0, 120],
        label: "Jabba's Palace",
        type: 'poi'
    },
    tie_fighter:
    {
        position: [-25, 4, 90],
        label: "Broken Tie-Fighter",
        type: 'poi'
    },
} as const satisfies Record<string, Landmark>
