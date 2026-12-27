import { useEffect } from "react"
import { useGameStore } from "../store/useGameStore"
import { useStoryStore } from "../store/useStoryStore"
import { useTransitionStore } from "../store/useTransitionStore"
import { selectActiveInteract, useUIStore } from "../store/useUIStore"

// A dialogue can only be advanced by E after it has been open this long
const DIALOGUE_ADVANCE_DELAY_MS = 150

// Single global E-key listener. It fires the active interactable, or advances the open dialogue card,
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

            // Never while a minigame (E drops pieces in Jawas Junk Merge) or a transition is running, or behind the fullscreen map
            const { gameMode, started, controlsOpen } = useGameStore.getState()
            if (gameMode !== 'explore' || !started || controlsOpen) return
            if (useTransitionStore.getState().active || useUIStore.getState().mapOpen) return

            // While a dialogue is open, E only advances it (closing after the last line) and never re-triggers the interactable
            if (useStoryStore.getState().activeDialogue) {
                if (performance.now() - dialogueOpenedAt >= DIALOGUE_ADVANCE_DELAY_MS) {
                    useStoryStore.getState().advanceDialogue()
                }
                return
            }

            selectActiveInteract(useUIStore.getState())?.action()
        }

        window.addEventListener('keydown', onKeyDown)
        return () => {
            unsubscribe()
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [])
}
