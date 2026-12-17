import { useEffect } from "react"
import { useStoryStore } from "../store/useStoryStore"
import { useUIStore } from "../store/useUIStore"

function DialogueCard() {
    const dialogue = useStoryStore((state) => state.activeDialogue)
    const closeDialogue = useStoryStore((state) => state.closeDialogue)
    const isMobile = useUIStore((state) => state.isMobile)

    useEffect(() => {
        if (!dialogue) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.repeat) return
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault()
                closeDialogue()
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [dialogue, closeDialogue])

    if (!dialogue) return null

    return (
        <section className="dialogue-card" onClick={closeDialogue}>
            <h3 className="dialogue-card__speaker">{dialogue.speaker}</h3>

            <div className="dialogue-card__lines">
                {dialogue.lines.slice(0, 2).map((line) => (
                    <p key={line}>{line}</p>
                ))}
            </div>

            <button
                className="dialogue-card__continue"
                type="button"
                onClick={(event) => {
                    event.stopPropagation()
                    closeDialogue()
                }}
            >
                {isMobile ? 'Continue' : 'Continue [E]'}
            </button>
        </section>
    )
}

export default DialogueCard
