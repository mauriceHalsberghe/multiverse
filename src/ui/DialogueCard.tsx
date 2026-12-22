import { useEffect } from "react"
import { useStoryStore } from "../store/useStoryStore"
import { useUIStore } from "../store/useUIStore"

const VOICE_VOLUME = 0.3

function DialogueCard() {
    const dialogue = useStoryStore((state) => state.activeDialogue)
    const advanceDialogue = useStoryStore((state) => state.advanceDialogue)
    const lineIndex = useStoryStore((state) => state.dialogueLine)
    const isMobile = useUIStore((state) => state.isMobile)

    // A single file keeps playing across lines, a list switches clip with each line
    const clipIndex = Array.isArray(dialogue?.audio) ? lineIndex : 0

    useEffect(() => {
        const clip = Array.isArray(dialogue?.audio) ? dialogue.audio[clipIndex] : dialogue?.audio
        if (!clip) return

        const audio = new Audio(clip)
        audio.volume = VOICE_VOLUME
        audio.play().catch(() => {})

        return () => audio.pause()
    }, [dialogue, clipIndex])

    useEffect(() => {
        if (!dialogue) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.repeat) return
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault()
                advanceDialogue()
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [dialogue, advanceDialogue])

    if (!dialogue) return null

    return (
        <section className="dialogue-card">
            <h3 className="dialogue-card__speaker">{dialogue.speaker}</h3>

            <div className="dialogue-card__lines">
                <p>{dialogue.lines[lineIndex]}</p>
            </div>

            <button
                className="dialogue-card__continue"
                type="button"
                onClick={(event) => {
                    event.stopPropagation()
                    advanceDialogue()
                }}
            >
                {isMobile ? 'Continue' : 'Continue [E]'}
            </button>
        </section>
    )
}

export default DialogueCard
