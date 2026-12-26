import { useEffect } from "react"
import { getObjectiveText, useStoryStore } from "../store/useStoryStore"
import { useTransitionStore } from "../store/useTransitionStore"

const STORY_COMPLETE_MS = 5000

function ObjectiveHUD () {

    const chapter = useStoryStore((state) => state.chapter)
    const step = useStoryStore((state) => state.step)

    const cargoFound = useStoryStore((state) => state.cargoFound)

    const showStoryComplete = useStoryStore((state) => state.showStoryComplete)
    const transitionActive = useTransitionStore((state) => state.active)

    // Start counting once the screen is visible again after the finale
    useEffect(() => {
        if (!showStoryComplete || transitionActive) return

        const timeout = window.setTimeout(
            () => useStoryStore.getState().hideStoryComplete(),
            STORY_COMPLETE_MS
        )

        return () => window.clearTimeout(timeout)
    }, [showStoryComplete, transitionActive])

    if (chapter >= 2 && !showStoryComplete) return null

    const title = getObjectiveText({ chapter, step, cargoFound })

    return (
        <section className="objective-hud">
            <h2>{title}</h2>
        </section>
    )

}

export default ObjectiveHUD