import { PositionalAudio, useAnimations, useGLTF } from '@react-three/drei'
import { BallCollider, CapsuleCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import PoiLabel from '../pois/PoiLabel'
import { useEffect, useRef, useState } from 'react'
import R2AudioUrl from '../../audio/R2D2.mp3'
import R2SparksUrl from '../../audio/r2d2_sparks.mp3'
import SandPile from './SandPile'
import { isPlayer } from '../../utils/isPlayer'
import { configureShadows } from '../../utils/configureShadows'
import { LANDMARKS } from '../../utils/landmarks'
import { useStoryStore } from '../../store/useStoryStore'
import { useUIStore } from '../../store/useUIStore'
import { useGameStore } from '../../store/useGameStore'

const INTERACT_ID = 'r2d2'
const MODEL_PATH = '/models/r2_unit.glb'

const POSITION = LANDMARKS.r2.position
const ROTATION: [number, number, number] = [-0.6, 4 , -0.45]

function interactWithDroid() {
    const { chapter, step, chipInstalled, openDialogue, advanceTo } = useStoryStore.getState()

    if (chapter >= 2) return

    // First encounter: the broken message sends the player to Watto
    if (step === 'find_r2') {
        openDialogue({
            speaker: 'R2-D2',
            lines: [
                "The droid's memory chip is cracked. Watto in Mos Espa might have a new one."
            ],
            onClose: () => advanceTo('get_chip'),
        })
        return
    }

    if (step === 'get_chip') {
        openDialogue({
            speaker: 'R2-D2',
            lines: [
                "The droid's memory chip is cracked. Watto in Mos Espa might have a new one."
            ],
        })
        return
    }

    // After the chip is installed: recap the plea and point to the next stop
    if (chipInstalled) {
        openDialogue({
            speaker: 'R2-D2',
            lines: [
                '*Beep!* The woman asks again for her message to reach the hermit in the desert.',
                step === 'get_coil'
                    ? 'Sending it takes a signal coil. The Jawas trade in that kind of scrap.'
                    : 'The hermit will know how to send it.',
            ],
        })
    }
}

function R2Unit() {
    const { scene, animations } = useGLTF(MODEL_PATH)
    const [nearby, setNearby] = useState(false)
    const isMobile = useUIStore((s) => s.isMobile)
    const gameMode = useGameStore((s) => s.gameMode)
    const chapter = useStoryStore((s) => s.chapter)

    const canInspect = useStoryStore((s) => s.step !== 'talk_beru')
    const canInstall = useStoryStore((s) => s.step === 'return_r2')
    const { actions } = useAnimations(animations, scene)
    const sound = useRef<THREE.PositionalAudio>(null)
    const sparksSound = useRef<THREE.PositionalAudio>(null)

    
    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    const startAction = () => {
        const action = actions["Rotate_head"]
        setNearby(true)
        
        if (action && !action.isRunning()) {
            action.reset().setLoop(THREE.LoopOnce, 1)
            action.play()
        }
        if (sound.current && !sound.current.isPlaying) {
            sound.current.play()
        }
    }
    
    useEffect(() => {
        if (!nearby || !canInspect) return

        useUIStore.getState().setActiveInteract({
            id: INTERACT_ID,
            labelDesktop: canInstall ? 'Press E to install new memory chip' : 'Press E to inspect droid',
            labelMobile: canInstall ? 'Install' : 'Inspect',
            action: () => {
                // The droid stays broken, and sparks, until the new chip is in
                const sparks = sparksSound.current
                if (!useStoryStore.getState().chipInstalled && sparks && !sparks.isPlaying) {
                    sparks.play()
                }
                interactWithDroid()
            },
        })

        return () => useUIStore.getState().clearActiveInteract(INTERACT_ID)
    }, [nearby, canInspect, canInstall])

    let label = isMobile ? 'Press Inspect to inspect droid' : 'Press E to inspect droid'
    if (canInstall) label = isMobile ? 'Press Install to install new memory chip' : 'Press E to install new memory chip'
    if (chapter >= 2) label = "These are not the droids you're looking for..."

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={0.8}
        >

            <CapsuleCollider args={[1, 2]} position={[0, 2, 0]}/>
            <BallCollider
                args={[20]}
                sensor
                onIntersectionEnter={(payload) => {
                    if (isPlayer(payload)) startAction()
                }}
                onIntersectionExit={(payload) => {
                    if (isPlayer(payload)) setNearby(false)
                }}
            />

            <PositionalAudio
                ref={sound}
                url={R2AudioUrl}
                distance={10}
                loop={false}
                autoplay={false}
            />

            <PositionalAudio
                ref={sparksSound}
                url={R2SparksUrl}
                distance={10}
                loop={false}
                autoplay={false}
            />

            <SandPile position={[0, -0.25, 0]} scale={0.5} rotation={[-0.4, 1, 0]} />

            {nearby && canInspect && gameMode === 'explore' &&
                <PoiLabel text={label} position={[0, 8, 0]}/>
            }

            <primitive object={scene} />
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default R2Unit
