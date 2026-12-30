import { STEP_ORDER, useStoryStore, type StoryStep } from '../store/useStoryStore'
import { GRAFFITI_IDS, useTrophyStore } from '../store/useTrophyStore'
import { useWattosChanceCubesStore } from '../store/useWattosChanceCubesStore'
import { useJawasJunkMergeStore } from '../store/useJawasJunkMergeStore'

export const TROPHY_ICON = 'M7 4h10v6a5 5 0 0 1-10 0V4zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 15v5M8 20h8'

const UNCOUNTED_STEPS: StoryStep[] = ['visit_jabba', 'find_cargo']

const countQuests = (steps: readonly StoryStep[]) =>
    steps.filter((step) => !UNCOUNTED_STEPS.includes(step)).length

const QUEST_COUNT = countQuests(STEP_ORDER.slice(0, -1))

export function useTrophies() {
    const questsDone = useStoryStore((state) => countQuests(STEP_ORDER.slice(0, STEP_ORDER.indexOf(state.step))))
    const graffitiCount = useTrophyStore((state) => state.graffiti.length)
    const mergedPodracers = useTrophyStore((state) => state.mergedPodracers)
    const honkedHorn = useTrophyStore((state) => state.honkedHorn)
    const bestStreak = useWattosChanceCubesStore((state) => state.bestStreak)
    const bestScore = useJawasJunkMergeStore((state) => state.bestScore)

    return [
        { title: 'A Message Delivered', text: 'Complete the story', progress: questsDone, goal: QUEST_COUNT },
        { title: 'Beginner\'s Luck', text: 'Guess 5 colors in a row at Watto\'s Chance Cubes', progress: bestStreak, goal: 5 },
        { title: 'Junk Dealer', text: 'Score 2500 points in Jawas Junk Merge', progress: bestScore, goal: 2500 },
        { title: 'The Phantom Muralist', text: 'Spray all the graffiti', progress: graffitiCount, goal: GRAFFITI_IDS.length },
        { title: 'Road Rage', text: 'Use the landspeeder\'s horn', progress: honkedHorn ? 1 : 0, goal: 1 },
        { title: 'Now This Is Podracing!', text: 'Merge two Podracer Engines in Jawas Junk Merge', progress: mergedPodracers ? 1 : 0, goal: 1 },
        { title: 'Jedi Mind Tricks', text: 'Guess 10 colors in a row at Watto\'s Chance Cubes', progress: bestStreak, goal: 10 },
    ]
}
