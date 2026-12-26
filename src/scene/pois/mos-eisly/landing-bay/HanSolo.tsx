import { isStepAtLeast, useStoryStore } from "../../../../store/useStoryStore"
import StoryNPC from "../../StoryNPC"

const POSITION: [number, number, number] = [17, 0, 17]
const ROTATION: [number, number, number] = [0, 0.5, 0]

function talkToHan() {
    const { step, hasVent, openDialogue, meetHan, deliverVent } =useStoryStore.getState()

    if (!isStepAtLeast(step, 'find_han')) {
        openDialogue({
            speaker: 'Han Solo',
            lines: ["Scram, kid. Unless you're hiring a pilot with no questions asked, keep walking."],
        })
        return
    }

    if (step === 'find_han') {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                'Get a disc off this rock, no questions asked? Easy.',
                "Except my intake vent is shot. Try the Jawas, they'll trade anything.",
            ],
            onClose: meetHan,
        })
        return
    }

    if (step === 'get_vent' || !hasVent) {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                "No intake vent, no flight. She's not leaving the ground without one.",
                'Find the Jawas and dig through their scrap. One is bound to turn up.',
            ],
        })
        return
    }

    if (step === 'return_vent' && hasVent) {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                "That'll fit, but there is one more thing kid.",
                "I can't leave while Jabba's got hunters on me. I have some unfinished business.",
            ],
            onClose: deliverVent,
        })
        return
    }

    // TODO: lines for visit_jabba and later steps
}

function HanSolo() {
    return (
        <StoryNPC
            id="han-solo"
            name="Han Solo"
            position={POSITION}
            rotation={ROTATION}
            scale={0.08}
            colliderRadius={8}
            modelPath="/models/humanoid.glb"
            onInteract={talkToHan}
        />
    )
}

export default HanSolo
