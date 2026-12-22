type position = [number,number, number]

export type Landmark = {
    position: position
    // Where the name goes on the minimap, if the visual centre differs from `position`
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
        position: [-15, 0, -90],
        label: 'R2 Unit',
        type: 'story'
    },
    mos_espa:
    {
        position: [75, 0, -75],
        label: 'Mos Espa',
        type: 'poi'
    },
    jawa_camp:
    {
        position: [-80, 0, -70],
        label: 'Jawa Camp',
        type: 'poi'
    },
    cantina:
    {
        position: [-130, -0.1, -10],
        label: 'Cantina',
        type: 'poi'
    },
    sarlacc:
    {
        position: [117, -5.8, 71],
        label: 'Sarlacc Pit',
        type: 'poi'
    },
    escape_pod:
    {
        position: [15, 0.4, -150],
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
    }
} as const satisfies Record<string, Landmark>
