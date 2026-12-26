import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { BallCollider, RigidBody } from '@react-three/rapier'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

import { useStoryStore } from '../../../../store/useStoryStore'
import { useTransitionStore } from '../../../../store/useTransitionStore'
import { useUIStore } from '../../../../store/useUIStore'
import { configureShadows } from '../../../../utils/configureShadows'
import { isPlayer } from '../../../../utils/isPlayer'
import PoiLabel from '../../PoiLabel'

const MODEL_PATH = '/models/falcon.glb'

const POSITION: [number, number, number] = [4, 9.8, -4]
const ROTATION: [number, number, number] = [0, 2, 0]

const INTERACT_ID = 'falcon-data-disc'
const INTERACT_RADIUS = 30

// Finale shot, relative to the parked Falcon in world directions.
// This is the open side of the bay, the other sides are blocked by the canyon wall and houses
const CAMERA_OFFSET = new THREE.Vector3(65, 8, 15)

const FLY_VOLUME = 0.4
const flySound = new Audio('/audio/falcon_fly.mp3')
flySound.preload = 'auto'
flySound.volume = FLY_VOLUME

const parkedPosition = new THREE.Vector3()
const shipPosition = new THREE.Vector3()

// Loudest after about 6 seconds, when the Falcon flies past the camera.
// It isn't stopped after the finale, so the end fades out during the transition
function playFlySound() {
    flySound.currentTime = 0
    flySound.play().catch(() => {})
}

function giveDisc() {
    const { openDialogue, handOverDisc } = useStoryStore.getState()

    openDialogue({
        speaker: 'Han Solo',
        lines: [
            "She's fixed, and nobody's shooting at me. Nice work with Jabba.",
            "Hand me the disc, kid. I'll take it from here.",
        ],
        audio: ['/audio/han_solo/han_finale_1.mp3', '/audio/han_solo/han_finale_2.mp3'],
        onClose: handOverDisc,
    })
}

function MillenniumFalcon() {
    const { scene } = useGLTF(MODEL_PATH)
    const parked = useRef<THREE.Group>(null)
    const ship = useRef<THREE.Group>(null)
    const [nearby, setNearby] = useState(false)

    const isMobile = useUIStore((s) => s.isMobile)
    const step = useStoryStore((s) => s.step)
    const finalePlaying = useStoryStore((s) => s.finalePlaying)

    const canGiveDisc = nearby && step === 'board_falcon' && !finalePlaying

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    useEffect(() => {
        if (!canGiveDisc) return

        useUIStore.getState().setActiveInteract({
            id: INTERACT_ID,
            labelDesktop: 'Press E to hand over the data disc',
            labelMobile: 'Give disc',
            action: giveDisc,
        })

        return () => useUIStore.getState().clearActiveInteract(INTERACT_ID)
    }, [canGiveDisc])

    // Takeoff: lift off, hover, turn, then shoot into the sky (the nose points along +z)
    useEffect(() => {
        const falcon = ship.current
        if (!finalePlaying || !falcon) return

        playFlySound()

        const timeline = gsap.timeline({
            // The Falcon disappears and the camera returns while the screen is black
            onComplete: () => useTransitionStore.getState().play(
                () => useStoryStore.getState().completeChapter1()
            ),
        })

        timeline
            .to(falcon.position, { y: 16, duration: 2.5, ease: 'power2.inOut' }, 0.8)
            .to(falcon.rotation, { z: 0.06, duration: 0.6, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.8)
            .to(falcon.rotation, { x: -0.35, duration: 1.4, ease: 'power2.inOut' }, 3.2)
            .to(falcon.position, { y: 180, z: 420, duration: 3, ease: 'power3.in' }, 4)

        return () => {
            timeline.kill()
            falcon.position.set(0, 0, 0)
            falcon.rotation.set(0, 0, 0)
        }
    }, [finalePlaying])

    useFrame(({ camera }) => {
        if (!finalePlaying || !parked.current || !ship.current) return

        parked.current.getWorldPosition(parkedPosition)
        ship.current.getWorldPosition(shipPosition)
        camera.position.copy(parkedPosition).add(CAMERA_OFFSET)
        camera.lookAt(shipPosition)
    })

    // Gone for good after the finale
    if (step === 'epilogue') return null

    return (
        <group ref={parked} position={POSITION} rotation={ROTATION}>
            <group ref={ship}>
                <primitive object={scene} scale={3} />
            </group>

            <RigidBody type="fixed" colliders={false}>
                <BallCollider
                    args={[INTERACT_RADIUS]}
                    sensor
                    onIntersectionEnter={(payload) => {
                        if (isPlayer(payload)) setNearby(true)
                    }}
                    onIntersectionExit={(payload) => {
                        if (isPlayer(payload)) setNearby(false)
                    }}
                />
            </RigidBody>

            {canGiveDisc && (
                <PoiLabel
                    text={isMobile ? 'Hand over the data disc' : 'Press E to hand over the data disc'}
                    position={[0, 3, 0]}
                />
            )}
        </group>
    )
}

useGLTF.preload(MODEL_PATH)

export default MillenniumFalcon
