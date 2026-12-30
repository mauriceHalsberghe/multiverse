import type { StoryStep } from "../../store/useStoryStore"

type position = [number,number, number]

export type Landmark = {
    position: position
    minimapPosition?: position
    label: string
    description?: string
    type: 'poi' | 'prop'
    visibleFrom?: StoryStep
    labelPing?: StoryStep[]
}

export const LANDMARKS = {
    homestead:
    {
        position: [-20, -1.9, 15],
        label: 'Lars Homestead',
        description: "A small moisture farm on Tatooine owned and operated by the Lars family. Luke Skywalker grew up here with his uncle Owen and aunt Beru, who bought the droids R2-D2 and C-3PO from passing Jawas.",
        type: 'poi',
        labelPing: ['talk_beru']
    },
    r2:
    {
        position: [-5, 0, -60],
        label: 'R2-D2',
        type: 'prop',
        labelPing: ['find_r2', 'return_r2']
    },
    mos_espa:
    {
        position: [80, 0, -60],
        label: 'Mos Espa',
        description: "One of the few port cities on Tatooine, and the childhood home of Anakin Skywalker. Watto runs his junk shop here, and huge crowds come to the nearby arena for the Boonta Eve Classic podrace.",
        type: 'poi',
        labelPing: ['get_chip']
    },
    jawa_camp:
    {
        position: [-30, 0, -105],
        label: 'Jawa Camp',
        description: "A stop for the Jawas, small hooded scavengers who cross the desert in giant sandcrawlers. They collect lost droids and scrap, fix them up and sell them, but their repairs don't always last.",
        type: 'poi',
        minimapPosition: [-30, 0, -115],
        labelPing: ['get_vent']
    },
    mos_eisley:
    {
        position: [-140, -0.1, -20],
        label: 'Mos Eisley',
        description: "A busy spaceport full of smugglers and criminals. Obi-Wan called it a \"wretched hive of scum and villainy\". In its famous cantina, he and Luke hired Han Solo and Chewbacca to fly them to Alderaan.",
        type: 'poi',
        minimapPosition: [-120, -0.1, -25],
        labelPing: ['find_han', 'return_vent', 'board_falcon']
    },
    sarlacc:
    {
        position: [117, -5.8, 70],
        label: 'Sarlacc Pit',
        description: "The Great Pit of Carkoon in the Dune Sea, home to a Sarlacc buried beneath the sand. Jabba the Hutt has his enemies thrown in, where they are said to be slowly digested over a thousand years.",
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
        description: "A simple house in the Jundland Wastes, where Obi-Wan Kenobi lives in exile as \"Old Ben\". From here he watches over the young Luke Skywalker, far from the eyes of the Empire.",
        type: 'poi',
        visibleFrom: 'find_han',
        labelPing: ['visit_ben']
    },
    jabbas_palace:
    {
        position: [20, 0, 125],
        label: "Jabba's Palace",
        description: "The desert fortress of the crime lord Jabba the Hutt, run by his majordomo Bib Fortuna. Visitors who displease Jabba risk ending up in the pit below, where he keeps a hungry rancor.",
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

export type LandmarkId = keyof typeof LANDMARKS
