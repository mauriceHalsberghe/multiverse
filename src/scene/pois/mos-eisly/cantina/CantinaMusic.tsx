import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { PositionalAudio } from '@react-three/drei'
import cantinaAudioUrl from '../../../../audio/cantina_band.mp3'
import { BallCollider } from '@react-three/rapier'
import { isPlayer } from '../../../../utils/isPlayer'

const REF = 50
const MAX = 80
const ZONE_RADIUS = 60

export default function CantinaMusic() {
    const audio = useRef<THREE.PositionalAudio>(null)
    const playerInside = useRef(false)
    const [shouldLoop, setShouldLoop] = useState(false)

    useEffect(() => {
        const a = audio.current
        if (!a) return
        a.setDistanceModel('linear')
        a.setRefDistance(REF)
        a.setMaxDistance(MAX)
        a.setRolloffFactor(1)
        a.setVolume(0.5)
    }, [])

    const startMusic = () => {
        const a = audio.current
        if (!a) return

        playerInside.current = true
        setShouldLoop(true)
        if (a.context.state === 'suspended') {
            a.context.resume().then(() => {
                if (playerInside.current && !a.isPlaying) a.play()
            }).catch((error: unknown) => {
                console.error('Failed to resume cantina audio:', error)
            })
        } else if (!a.isPlaying) {
            a.play()
        }
    }

    const leaveZone = () => {
        playerInside.current = false
        setShouldLoop(false)
    }

    return (
        <group>
            <PositionalAudio
                ref={audio}
                url={cantinaAudioUrl}
                position={[0, 1, 0]}
                distance={REF}
                loop={shouldLoop}
            />

            <BallCollider
                args={[ZONE_RADIUS]}
                sensor
                onIntersectionEnter={(payload) => {
                    if (isPlayer(payload)) startMusic()
                }}
                onIntersectionExit={(payload) => {
                    if (isPlayer(payload)) leaveZone()
                }}
            />
        </group>
    )
}
