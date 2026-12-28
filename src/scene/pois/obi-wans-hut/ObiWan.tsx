import { isStepAtLeast, useStoryStore, type StoryStep } from '../../../store/useStoryStore'
import StoryNPC from '../StoryNPC'

const POSITION: [number, number, number] = [4, -0.05, -15]
const ROTATION: [number, number, number] = [0, 4, 0]

const KNOWN_NAME = 'Obi-Wan Kenobi'
const UNKNOWN_NAME = 'Old Ben'

// The player only learns who Old Ben is from Leia's message in R2
const knowsObiWan = (step: StoryStep) => isStepAtLeast(step, 'visit_ben')

function talkToObiWan() {
    const { step, openDialogue, advanceTo } = useStoryStore.getState()

    if (step === 'epilogue') {
        openDialogue({
            speaker: KNOWN_NAME,
            lines: ["The disc is safely away, thanks to you. May the Force be with you."],
            audio: '/audio/obi_wan/obi_wan_epilogue.mp3',
        })
        return
    }

    if (!knowsObiWan(step)) {
        openDialogue({
            speaker: UNKNOWN_NAME,
            lines: ["You're far from home, kid. These dunes aren't safe after dark."],
            audio: '/audio/obi_wan/obi_wan_ben.mp3',
        })
        return
    }

    if (step === 'visit_ben') {
        openDialogue({
            speaker: KNOWN_NAME,
            lines: [
                "Now that's a voice I hoped I'd never hear in trouble. This disc must leave Tatooine, and not on any ship the Empire can search.",
                "Go to Mos Eisley and find a smuggler. But be careful who you ask."
            ],
            audio: ['/audio/obi_wan/obi_wan_intro_1.mp3', '/audio/obi_wan/obi_wan_intro_2.mp3',],
            onClose: () => advanceTo('find_han'),
        })
        return
    }

    openDialogue({
        speaker: KNOWN_NAME,
        lines: [
            step === 'find_han'
                ? "Find the smuggler in Mos Eisley. And be careful who you ask."
                : "So you've found your smuggler. Do what he needs, and keep that disc out of sight.",
        ],
        audio: step === 'find_han'
            ? '/audio/obi_wan/obi_wan_find_han.mp3' 
            : '/audio/obi_wan/obi_wan_reminder.mp3',
    })
}

function ObiWan() {
    const known = useStoryStore((state) => knowsObiWan(state.step))

    return (
        <StoryNPC
            id="obi_wan"
            name={known ? KNOWN_NAME : UNKNOWN_NAME}
            position={POSITION}
            rotation={ROTATION}
            scale={1.2}
            colliderRadius={8}
            voiceVolume={1.3}
            modelPath="/models/obi_wan_kenobi.glb"
            onInteract={talkToObiWan}
        />
    )
}

export default ObiWan
