import { CARGO_IDS, isStepAtLeast, useStoryStore } from "../../../store/useStoryStore"
import StoryNPC from "../StoryNPC"

const POSITION: [number, number, number] = [30, 0, -14]
const ROTATION: [number, number, number] = [0, 3, 0]

const SPEAKER = 'Bib Fortuna'
const AUDIO_PATH = '/audio/bib_fortuna/'
const JABBA_LAUGH = '/audio/jabba/jabba_laugh.mp3'
// Same volume as the dialogue voices
const JABBA_LAUGH_VOLUME = 0.3

// Bib speaks Huttese, the dialogue lines are a loose English translation
const VOICE = {
    ropada: `${AUDIO_PATH}bib_ropada.mp3`,
    conchidumorock: `${AUDIO_PATH}bib_conchidumorock.mp3`,
    kavanaghulmi: `${AUDIO_PATH}bib_kavanaghulmi.mp3`,
    jabamustun: `${AUDIO_PATH}bib_jabamustun.mp3`,
    tiotto: `${AUDIO_PATH}bib_tiotto.mp3`,
    lomaren: `${AUDIO_PATH}bib_lomaren.mp3`,
    lopezula: `${AUDIO_PATH}bib_lopezula.mp3`,
    chubadunaga: `${AUDIO_PATH}bib_chubadunaga.mp3`, 
    amatumi: `${AUDIO_PATH}bib_amatumi.mp3`,
    koneka: `${AUDIO_PATH}bib_koneka.mp3`,
}

function finishJabbaQuest() {
    const laugh = new Audio(JABBA_LAUGH)
    laugh.volume = JABBA_LAUGH_VOLUME
    laugh.play().catch(() => {})

    useStoryStore.getState().settleJabba()
}

function talkToBib() {
    const { step, cargoFound, openDialogue, advanceTo } = useStoryStore.getState()

    if (!isStepAtLeast(step, 'visit_jabba')) {
        openDialogue({
            speaker: SPEAKER,
            lines: [
                'The palace is closed to strangers!',
                'You have no business here. Leave.',
            ],
            audio: [VOICE.ropada, VOICE.conchidumorock],
        })
        return
    }

    if (step === 'visit_jabba') {
        openDialogue({
            speaker: SPEAKER,
            lines: [
                'So, you come to speak for Solo.',
                "He lost Jabba's cargo by the Sarlacc Pit. Return every crate, and Jabba will let him leave.",
                'But beware the monster in the pit. Drive too close, and it will swallow you whole.',
            ],
            audio: [VOICE.kavanaghulmi, VOICE.tiotto, VOICE.jabamustun],
            onClose: () => advanceTo('find_cargo'),
        })
        return
    }

    if (step === 'find_cargo') {
        const missing = CARGO_IDS.length - cargoFound.length

        openDialogue({
            speaker: SPEAKER,
            lines: [`Still ${missing} ${missing === 1 ? 'crate' : 'crates'} missing. Search near the Sarlacc Pit.`],
            audio: VOICE.lomaren,
        })
        return
    }

    if (step === 'return_cargo') {
        openDialogue({
            speaker: SPEAKER,
            lines: [
                'All the cargo. Jabba is pleased.',
                'Solo is not forgiven, but he has bought himself more time.',
                'The hunters are called off. For now.',
            ],
            audio: [VOICE.lopezula, VOICE.chubadunaga, VOICE.amatumi],
            onClose: finishJabbaQuest,
        })
        return
    }

    openDialogue({
        speaker: SPEAKER,
        lines: ['Jabba lets you live today. Do not make him regret it.'],
        audio: VOICE.koneka,
    })
}

function BibFortuna() {
    return (
        <StoryNPC
            id="bib-fortuna"
            name="Bib Fortuna"
            position={POSITION}
            rotation={ROTATION}
            scale={0.08}
            colliderRadius={8}
            voiceVolume={0.7}
            modelPath="/models/humanoid.glb"
            onInteract={talkToBib}
        />
    )
}

export default BibFortuna
