import { isStepAtLeast, useStoryStore } from "../../../../store/useStoryStore"
import StoryNPC from "../../StoryNPC"

const POSITION: [number, number, number] = [17, 0, 17]
const ROTATION: [number, number, number] = [0, 0.5, 0]

const AUDIO_PATH = '/audio/han_solo/'

function talkToHan() {
    const { step, hasVent, openDialogue, meetHan, deliverVent } =useStoryStore.getState()

    if (!isStepAtLeast(step, 'find_han')) {
        openDialogue({
            speaker: 'Han Solo',
            lines: ["Scram, kid. Unless you're hiring a pilot with no questions asked, keep walking."],
            audio: `${AUDIO_PATH}han_scram.mp3`,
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
            audio: [`${AUDIO_PATH}han_intro_1.mp3`, `${AUDIO_PATH}han_intro_2.mp3`],
            onClose: meetHan,
        })
        return
    }

    if (step === 'get_vent') {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                "No intake vent, no flight. She's not leaving the ground without one.",
                'Find the Jawas and dig through their scrap. One is bound to turn up.',
            ],
            audio: [`${AUDIO_PATH}han_need_vent_1.mp3`, `${AUDIO_PATH}han_need_vent_2.mp3`],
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
            audio: [`${AUDIO_PATH}han_got_vent_1.mp3`, `${AUDIO_PATH}han_got_vent_2.mp3`],
            onClose: deliverVent,
        })
        return
    }

    if (step === 'visit_jabba') {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                "The vent's in, but I'm not flying with Jabba's hunters on my tail.",
                "Go to Jabba's Palace and find out what he wants. And don't mention I'm hiding here.",
            ],
            audio: [`${AUDIO_PATH}han_visit_jabba_1.mp3`, `${AUDIO_PATH}han_visit_jabba_2.mp3`],
        })
        return
    }

    if (step === 'find_cargo') {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                'Jabba wants his cargo back? Figures. I dropped it near the Sarlacc Pit.',
                "Get every crate, and stay away from that thing's mouth.",
            ],
            audio: [`${AUDIO_PATH}han_find_cargo_1.mp3`, `${AUDIO_PATH}han_find_cargo_2.mp3`],
        })
        return
    }

    if (step === 'return_cargo') {
        openDialogue({
            speaker: 'Han Solo',
            lines: [
                "You got all the crates? Not bad, kid.",
                "Don't bring them here! Take them to Jabba's Palace, then we can fly.",
            ],
            audio: [`${AUDIO_PATH}han_return_cargo_1.mp3`, `${AUDIO_PATH}han_return_cargo_2.mp3`],
        })
    }
}

function HanSolo() {
    const onBoard = useStoryStore((s) => isStepAtLeast(s.step, 'board_falcon'))

    return (
        <StoryNPC
            id="han-solo"
            name="Han Solo"
            position={POSITION}
            rotation={ROTATION}
            scale={0.08}
            colliderRadius={8}
            voiceVolume={1.2}
            modelPath="/models/humanoid.glb"
            visible={!onBoard}
            onInteract={talkToHan}
        />
    )
}

export default HanSolo
