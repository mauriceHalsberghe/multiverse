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
        position: [-10, -1.9, 50],
        label: 'Lars Homestead',
        type: 'poi'
    },
    r2:
    {
        position: [-80, 1.75, -100],
        label: 'R2 Unit',
        type: 'story'
    },
    mos_espa:
    {
        position: [135, -0.6, -150],
        minimapPosition: [147, -0.6, -137],
        label: 'Mos Espa',
        type: 'poi'
    },
    jawa_camp:
    {
        position: [-140, 0, 180],
        label: 'Jawa Camp',
        type: 'poi'
    },
    cantina:
    {
        position: [-240, 1, -80],
        label: 'Cantina',
        type: 'poi'
    },
    sarlacc:
    {
        position: [162, -5.5, 162],
        label: 'Sarlacc Pit',
        type: 'poi'
    },
    escape_pod:
    {
        position: [-25, -1, -200],
        label: 'Escape Pod',
        type: 'poi'
    },
    obi_wans_hut: 
    {
        position: [-10, 0, 250],
        label: "Obi Wan's Hut",
        type: 'poi'
    }
} as const satisfies Record<string, Landmark>
