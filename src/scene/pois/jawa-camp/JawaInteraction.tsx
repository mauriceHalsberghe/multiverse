import { useEffect, useRef } from "react"
import * as THREE from 'three'
import { useUIStore } from "../../../store/useUIStore"
import { useGameStore } from "../../../store/useGameStore"
import { useLoader } from "@react-three/fiber"
import { PositionalAudio } from "@react-three/drei"
import PoiLabel from "../PoiLabel"
import { BallCollider } from "@react-three/rapier"
import { isPlayer } from "../../../utils/isPlayer"

const INTERACT_ID = "jawa"
const AUDIO_CLIPS = [
    "jawa1.mp3", "jawa2.mp3", "jawa3.mp3", "jawa4.mp3", "jawa5.mp3", "jawa6.mp3", "jawa7.mp3",
].map((c) => `../../../audio/jawa/${c}`)


function JawaInteraction() {
    const sound = useRef<THREE.PositionalAudio>(null)
    const isJawaNearby = useUIStore((s) => s.isJawaNearby)
    const setIsJawaNearby = useUIStore((s) => s.setIsJawaNearby)
    const isMobile = useUIStore((s) => s.isMobile)
    const gameMode = useGameStore((s) => s.gameMode)

    const buffers = useLoader(THREE.AudioLoader, AUDIO_CLIPS)

    useEffect(() => {
        return () => {
            setIsJawaNearby(false)
            useUIStore.getState().clearActiveInteract(INTERACT_ID)
        }
    }, [setIsJawaNearby])

    const startAction = () => {
        setIsJawaNearby(true)
        useUIStore.getState().setActiveInteract({
            id: INTERACT_ID,
            labelDesktop: "Press E to play Jawas Junk Merge",
            labelMobile: 'Play',
            action: () => useUIStore.getState().requestJawasJunkMerge(),
        })

        if (sound.current && !sound.current.isPlaying) {
            sound.current.setBuffer(buffers[Math.floor(Math.random() * buffers.length)])
            sound.current.setVolume(4)
            sound.current.play()
        }
    }

    return (
            <>
                {isJawaNearby && gameMode === 'explore' && (
                    <PoiLabel
                        text={isMobile ? "Press Play to play Jawas Junk Merge" : "Press E to play Jawas Junk Merge"}
                        position={[0, 18, 0]}
                    />
                )}

                <PositionalAudio
                    ref={sound}
                    url={AUDIO_CLIPS[0]}
                    distance={10}
                    loop={false}
                    autoplay={false}
                />

                <BallCollider
                    args={[30]}
                    position={[0, 2, 0]}
                    sensor
                    onIntersectionEnter={(payload) => {
                        if (isPlayer(payload)) startAction()
                    }}
                    onIntersectionExit={(payload) => {
                        if (!isPlayer(payload)) return
                        setIsJawaNearby(false)
                        useUIStore.getState().clearActiveInteract(INTERACT_ID)
                    }}
                />
            </>
    )
}

export default JawaInteraction