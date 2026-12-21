import { useStoryStore } from '../../../store/useStoryStore'
import StoryNPC from '../StoryNPC'

const POSITION: [number, number, number] = [9, -1, -10]
const ROTATION: [number, number, number] = [0, 3.5, 0]

function talkToObiWan() {
    const { step, openDialogue, advanceTo } = useStoryStore.getState()


    if (step === 'talk_beru') {
        openDialogue({
            speaker: 'Aunt Beru',
            lines: [
                'There you are. The droid your uncle bought ran off overnight.',
                "If anything's broken, he says take it to Watto in Mos Espa.",
            ],
            audio: '/audio/beru/beru_intro.mp3',
            onClose: () => advanceTo('find_r2'),
        })
        return
    }

    openDialogue({
        speaker: 'Aunt Beru',
        lines: [
            step === 'find_r2'
                ? "Still no sign of that droid? Don't come back until you've found it."
                : "Your uncle's waiting on that droid. Watto in Mos Espa is your best bet for parts.",
        ],
        audio: step === 'find_r2'
            ? '/audio/beru/beru_find_r2.mp3'
            : '/audio/beru/beru_reminder.mp3',
    })
}

function ObiWan() {
    return (
        <StoryNPC
            id="obi_wan"
            name="Obi-Wan Kenobi"
            position={POSITION}
            rotation={ROTATION}
            scale={0.08}
            colliderRadius={8}
            modelPath="/models/humanoid.glb"
            onInteract={talkToObiWan}
        />
    )
}

export default ObiWan
