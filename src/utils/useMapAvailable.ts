import { useGameStore } from "../store/useGameStore"
import { useStoryStore } from "../store/useStoryStore"
import { useTransitionStore } from "../store/useTransitionStore"

// The large map is only usable while driving around: not in a minigame, a dialogue, the finale or a transition
export function useMapAvailable() {
    const exploring = useGameStore((state) =>
        state.started && !state.controlsOpen && state.gameMode === 'explore' && state.playerState === 'alive'
    )
    const inStoryScene = useStoryStore((state) => state.activeDialogue !== null || state.finalePlaying)
    const transitionActive = useTransitionStore((state) => state.active)

    return exploring && !inStoryScene && !transitionActive
}
