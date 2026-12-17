import { getObjectiveText, useStoryStore } from "../store/useStoryStore"

function ObjectiveHUD () {

    const chapter = useStoryStore((state) => state.chapter)
    const step = useStoryStore((state) => state.step)

    const title = getObjectiveText({ chapter, step })

    return (
        <section className="objective-hud">
            <h2>{title}</h2>
        </section>
    )

}

export default ObjectiveHUD