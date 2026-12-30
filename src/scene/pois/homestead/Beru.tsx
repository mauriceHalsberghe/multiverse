import StoryNPC from '../StoryNPC'
import { useStoryStore } from '../../../store/useStoryStore'

const POSITION: [number, number, number] = [5, 1.85, -12]
const ROTATION: [number, number, number] = [0, 3, 0]

function talkToBeru() {
    const { step, openDialogue, advanceTo } = useStoryStore.getState()

    if (step === 'epilogue') {
        openDialogue({
            speaker: 'Aunt Beru',
            lines: ["There's food on the porch. Whatever you did out there, I'm glad you did it."],
            audio: '/audio/beru/beru_epilogue.mp3',
        })
        return
    }

    if (step === 'talk_beru') {
        openDialogue({
            speaker: 'Aunt Beru',
            lines: [
                'There you are. The droid your uncle bought ran off overnight.',
                "If anything's broken, he says take it to Watto in Mos Espa.",
            ],
            audio: ['/audio/beru/beru_intro_1.mp3', '/audio/beru/beru_intro_2.mp3'],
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

function Beru() {
    return (
        <StoryNPC
            id="beru"
            name="Aunt Beru"
            position={POSITION}
            rotation={ROTATION}
            scale={1.2}
            colliderRadius={8}
            voiceVolume={0.5}
            modelPath="/models/homestead/beru.glb"
            onInteract={talkToBeru}
        />
    )
}

export default Beru
