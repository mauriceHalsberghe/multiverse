import { useEffect } from "react"
import { DEFAULT_VOICE_VOLUME, useStoryStore } from "../../store/useStoryStore"
import { useUIStore } from "../../store/useUIStore"
import beruImage from "../../assets/characters/beru.webp"
import bibFortunaImage from "../../assets/characters/bib_fortuna.webp"
import hanSoloImage from "../../assets/characters/han_solo.webp"
import obiWanImage from "../../assets/characters/obi_wan.webp"
import r2d2Image from "../../assets/characters/r2d2.webp"
import wattoImage from "../../assets/characters/watto.webp"

const PORTRAITS: Partial<Record<string, string>> = {
    'Aunt Beru': beruImage,
    'Bib Fortuna': bibFortunaImage,
    'Han Solo': hanSoloImage,
    'Obi-Wan Kenobi': obiWanImage,
    'Old Ben': obiWanImage,
    'R2-D2': r2d2Image,
    'Watto': wattoImage,
}

function DialogueCard() {
    const dialogue = useStoryStore((state) => state.activeDialogue)
    const advanceDialogue = useStoryStore((state) => state.advanceDialogue)
    const lineIndex = useStoryStore((state) => state.dialogueLine)
    const isMobile = useUIStore((state) => state.isMobile)

    const clipIndex = Array.isArray(dialogue?.audio) ? lineIndex : 0

    useEffect(() => {
        const clip = Array.isArray(dialogue?.audio) ? dialogue.audio[clipIndex] : dialogue?.audio
        if (!clip) return

        const audio = new Audio(clip)
        audio.volume = Math.min(1, Math.max(0, dialogue?.volume ?? DEFAULT_VOICE_VOLUME))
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

    const portrait = PORTRAITS[dialogue.speaker]

    return (
        <section className="dialogue-card">
            {portrait && <img className="dialogue-card__portrait" src={portrait} alt="" />}

            <div className="dialogue-card__content">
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
            </div>
        </section>
    )
}

export default DialogueCard
