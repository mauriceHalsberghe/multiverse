import { useEffect } from "react"
import { useStoryStore } from "../../store/useStoryStore"
import { useGameStore } from "../../store/useGameStore"
import { useTransitionStore } from "../../store/useTransitionStore"
import { selectActiveInteract, useUIStore } from "../../store/useUIStore"

const DIALOGUE_ADVANCE_DELAY_MS = 150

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

            const { gameMode, started, controlsOpen } = useGameStore.getState()
            if (gameMode !== 'explore' || !started || controlsOpen) return
            const { mapOpen, menuOpen } = useUIStore.getState()
            if (useTransitionStore.getState().active || mapOpen || menuOpen) return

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
