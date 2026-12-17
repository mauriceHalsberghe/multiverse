import { useEffect } from "react"
import { useGameStore } from "../store/useGameStore"
import { useStoryStore } from "../store/useStoryStore"
import { useTransitionStore } from "../store/useTransitionStore"
import { useUIStore } from "../store/useUIStore"

// A dialogue can only be closed by E after it has been open this long
const DIALOGUE_CLOSE_DELAY_MS = 150

// Single global E-key listener. It fires the current activeInteract, or closes the open dialogue card,
// so one press can only ever trigger one action.
export function useInteractKey() {
    useEffect(() => {
        let dialogueOpenedAt = 0

        const unsubscribe = useStoryStore.subscribe((state, prev) => {
            if (state.activeDialogue && state.activeDialogue !== prev.activeDialogue) {
                dialogueOpenedAt = performance.now()
            }
        })

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code !== 'KeyE' || event.repeat) return

            // Never while a minigame (E drops pieces in the Junkyard) or a transition is running
            const { gameMode, started, controlsOpen } = useGameStore.getState()
            if (gameMode !== 'explore' || !started || controlsOpen) return
            if (useTransitionStore.getState().active) return

            // While a dialogue is open, E only closes it and never re-triggers activeInteract
            if (useStoryStore.getState().activeDialogue) {
                if (performance.now() - dialogueOpenedAt >= DIALOGUE_CLOSE_DELAY_MS) {
                    useStoryStore.getState().closeDialogue()
                }
                return
            }

            useUIStore.getState().activeInteract?.action()
        }

        window.addEventListener('keydown', onKeyDown)
        return () => {
            unsubscribe()
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [])
}
