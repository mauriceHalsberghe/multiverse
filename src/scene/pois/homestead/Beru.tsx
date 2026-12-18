import StoryNPC from '../StoryNPC'
import { useStoryStore } from '../../../store/useStoryStore'

const POSITION: [number, number, number] = [5, 2.1, -12]
const ROTATION: [number, number, number] = [0, 3, 0]

function talkToBeru() {
    const { chapter, step, openDialogue, advanceTo } = useStoryStore.getState()

    if (chapter >= 2) {
        openDialogue({
            speaker: 'Beru',
            lines: ["There's food on the porch. Whatever you did out there, I'm glad you did it."],
        })
        return
    }

    if (step === 'talk_beru') {
        openDialogue({
            speaker: 'Beru',
            lines: [
                'There you are. The droid your uncle bought ran off overnight.',
                "If anything's broken, he says take it to Watto in Mos Espa.",
            ],
            onClose: () => advanceTo('find_r2'),
        })
        return
    }

    openDialogue({
        speaker: 'Beru',
        lines: [
            step === 'find_r2'
                ? "Still no sign of that droid? Don't come back until you've found it."
                : "Your uncle's waiting on that droid. Watto in Mos Espa is your best bet for parts.",
        ],
    })
}

function Beru() {
    return (
        <StoryNPC
            id="beru"
            name="Beru"
            position={POSITION}
            rotation={ROTATION}
            scale={0.08}
            colliderRadius={8}
            modelPath="/models/humanoid.glb"
            onInteract={talkToBeru}
        />
    )
}

export default Beru
