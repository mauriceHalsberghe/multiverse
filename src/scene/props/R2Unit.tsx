import { PositionalAudio, useAnimations, useGLTF } from '@react-three/drei'
import { BallCollider, CapsuleCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import PoiLabel from '../pois/PoiLabel'
import { useEffect, useRef, useState } from 'react'
import R2AudioUrl from '../../audio/R2D2.mp3'
import R2SparksUrl from '../../audio/r2d2_sparks.mp3'
import R2InsertUrl from '../../audio/r2d2_insert.mp3'
import R2HologramUrl from '../../audio/r2d2_hologram.mp3'
import R2HologramBrokenUrl from '../../audio/r2d2_hologram_broken.mp3'
import leiaImage from '../../assets/leia.webp'
import leiaBrokenImage from '../../assets/leia_broken.webp'
import SandPile from './SandPile'
import { isPlayer } from '../../utils/isPlayer'
import { configureShadows } from '../../utils/configureShadows'
import { LANDMARKS } from '../../utils/landmarks'
import { useStoryStore } from '../../store/useStoryStore'
import { useUIStore } from '../../store/useUIStore'
import { useGameStore } from '../../store/useGameStore'
import { Hologram } from './Hologram'

const INTERACT_ID = 'r2d2'
const MODEL_PATH = '/models/r2_unit.glb'

const POSITION = LANDMARKS.r2.position
const ROTATION: [number, number, number] = [-0.6, 4 , -0.45]

const HOLOGRAM_EYE: [number, number, number] = [-0.2, 3.6, -0.2]
const HOLOGRAM_FLOOR: [number, number, number] = [6, -3.4, 3.5]

function showDiscMessage() {
    const { openDialogue, ejectDisc } = useStoryStore.getState()

    openDialogue({
        speaker: 'R2-D2',
        lines: [
            'This data disc is meant for Obi-Wan Kenobi. Find his hut in the desert and ask for help.',
        ],
        onClose: ejectDisc,
    })
}

function interactWithDroid() {
    const { chapter, step, chipInstalled, openDialogue, advanceTo } = useStoryStore.getState()

    if (chapter >= 2) return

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

    if (chipInstalled) {
        openDialogue({
            speaker: 'R2-D2',
            lines: [
                'Find Obi-Wan Kenobi in the desert and ask for help.',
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
    const canInstall = useStoryStore((s) => s.step === 'return_r2' && !s.chipInstalled)
    // True while a sound or hologram is playing, hides the prompt until it's done
    const [busy, setBusy] = useState(false)
    const [hologram, setHologram] = useState<'broken' | 'message' | null>(null)
    const sequenceTimeout = useRef<number | undefined>(undefined)
    const { actions } = useAnimations(animations, scene)
    const sound = useRef<THREE.PositionalAudio>(null)
    const sparksSound = useRef<THREE.PositionalAudio>(null)
    const insertSound = useRef<THREE.PositionalAudio>(null)
    const hologramSound = useRef<THREE.PositionalAudio>(null)
    const hologramBrokenSound = useRef<THREE.PositionalAudio>(null)

    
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

    useEffect(() => () => window.clearTimeout(sequenceTimeout.current), [])

    useEffect(() => {
        if (!nearby || !canInspect || busy) return

        // Plays a sound and calls onDone when it has finished
        const playSound = (audio: THREE.PositionalAudio | null, onDone: () => void) => {
            if (audio && !audio.isPlaying) audio.play()

            setBusy(true)
            sequenceTimeout.current = window.setTimeout(() => {
                setBusy(false)
                onDone()
            }, (audio?.buffer?.duration ?? 4) * 1000)
        }

        // Shows the hologram for as long as its sound lasts
        const playHologram = (type: 'broken' | 'message', onDone: () => void) => {
            setHologram(type)
            playSound(type === 'broken' ? hologramBrokenSound.current : hologramSound.current, () => {
                setHologram(null)
                onDone()
            })
        }

        const installNewChip = () => {
            useStoryStore.getState().installChip()
            playSound(insertSound.current, () => playHologram('message', showDiscMessage))
        }

        useUIStore.getState().setActiveInteract({
            id: INTERACT_ID,
            labelDesktop: canInstall ? 'Press E to install new memory chip' : 'Press E to inspect droid',
            labelMobile: canInstall ? 'Install' : 'Inspect',
            action: () => {
                if (canInstall) {
                    installNewChip()
                    return
                }

                const { step, chipInstalled } = useStoryStore.getState()

                if (step === 'find_r2') {
                    playHologram('broken', interactWithDroid)
                    return
                }

                // Chip is in but the disc was never picked up (e.g. reload during the message)
                if (step === 'return_r2') {
                    playHologram('message', showDiscMessage)
                    return
                }

                const sparks = sparksSound.current
                if (!chipInstalled && sparks && !sparks.isPlaying) {
                    sparks.play()
                }
                interactWithDroid()
            },
        })

        return () => useUIStore.getState().clearActiveInteract(INTERACT_ID)
    }, [nearby, canInspect, canInstall, busy])

    let label = isMobile ? 'Press Inspect to inspect droid' : 'Press E to inspect droid'
    if (canInstall) label = isMobile ? 'Press Install to install new memory chip' : 'Press E to install new memory chip'
    if (chapter >= 2) label = "These are not the droids you're looking for..."

    return (
        <>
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

                <PositionalAudio
                    ref={insertSound}
                    url={R2InsertUrl}
                    distance={10}
                    loop={false}
                    autoplay={false}
                />

                <PositionalAudio
                    ref={hologramSound}
                    url={R2HologramUrl}
                    distance={10}
                    loop={false}
                    autoplay={false}
                />

                <PositionalAudio
                    ref={hologramBrokenSound}
                    url={R2HologramBrokenUrl}
                    distance={10}
                    loop={false}
                    autoplay={false}
                />

                <SandPile position={[0, -0.25, 0]} scale={0.5} rotation={[-0.4, 1, 0]} />

                {nearby && canInspect && !busy && gameMode === 'explore' &&
                    <PoiLabel text={label} position={[0, 8, 0]}/>
                }

                <primitive object={scene} />
            </RigidBody>

            <group position={POSITION}>
                <Hologram
                    imageUrl={leiaImage}
                    active={hologram === 'message'}
                    position={HOLOGRAM_EYE}
                    target={HOLOGRAM_FLOOR}
                    beamRadius={2}
                    imageHeight={6}
                />
                <Hologram
                    imageUrl={leiaBrokenImage}
                    active={hologram === 'broken'}
                    position={HOLOGRAM_EYE}
                    target={HOLOGRAM_FLOOR}
                    beamRadius={2}
                    imageHeight={6}
                />
            </group>
        </>
    )
}

useGLTF.preload(MODEL_PATH)

export default R2Unit
