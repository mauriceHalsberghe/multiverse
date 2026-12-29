import { useRef } from "react"
import * as THREE from 'three'
import { useUIStore } from "../../../store/useUIStore"
import { useLoader } from "@react-three/fiber"
import { PositionalAudio } from "@react-three/drei"
import PoiLabel from "../PoiLabel"
import { BallCollider } from "@react-three/rapier"
import { useInteractable } from "../../../utils/interaction/useInteractable"

const INTERACT_ID = "jawa"
const AUDIO_CLIPS = [
    "jawa1.mp3", "jawa2.mp3", "jawa3.mp3", "jawa4.mp3", "jawa5.mp3", "jawa6.mp3", "jawa7.mp3",
].map((c) => `/audio/jawa/${c}`)


function JawaInteraction() {
    const sound = useRef<THREE.PositionalAudio>(null)

    const buffers = useLoader(THREE.AudioLoader, AUDIO_CLIPS)

    const playRandomClip = () => {
        if (sound.current && !sound.current.isPlaying) {
            sound.current.setBuffer(buffers[Math.floor(Math.random() * buffers.length)])
            sound.current.setVolume(4)
            sound.current.play()
        }
    }

    const { prompt, sensorProps } = useInteractable({
        id: INTERACT_ID,
        promptDesktop: "Press E to play Jawas Junk Merge",
        promptMobile: "Press Play to play Jawas Junk Merge",
        buttonLabel: 'Play',
        onEnter: playRandomClip,
        onInteract: () => useUIStore.getState().requestJawasJunkMerge(),
    })

    return (
            <>
                {prompt && <PoiLabel text={prompt} position={[0, 18, 0]} />}

                <PositionalAudio
                    ref={sound}
                    url={AUDIO_CLIPS[0]}
                    distance={10}
                    loop={false}
                    autoplay={false}
                />

                <BallCollider args={[30]} position={[0, 2, 0]} {...sensorProps} />
            </>
    )
}

export default JawaInteraction