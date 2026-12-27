import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useGLTF, useAnimations, PositionalAudio } from '@react-three/drei'
import { BallCollider, RigidBody } from '@react-three/rapier'

import { configureShadows } from '../../../utils/configureShadows';
import { isPlayer } from '../../../utils/isPlayer';
import { killPlayer } from '../../../utils/killPlayer';
import { useStoryStore } from '../../../store/useStoryStore';

const MODEL_PATH = '/models/sarlacc.glb'
const SCREAM_SOUND = '/audio/sarlacc/sarlacc_scream.mp3'
const EAT_SOUND = '/audio/sarlacc/sarlacc_eat.mp3'
// The player dies when still touching the monster after this long
const KILL_DELAY_MS = 1000

type Actions = Record<string, THREE.AnimationAction | null>
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))


function Monster({ position }: { position?: [number, number, number] }) {
    const group = useRef<THREE.Group>(null!)
    const { scene, animations } = useGLTF(MODEL_PATH)
    const { actions } = useAnimations(animations, group)
    const busy = useRef(false)
    const touching = useRef(false)
    const killTimer = useRef<number | undefined>(undefined)
    const currentAction = useRef<THREE.AnimationAction | null>(null)
    const screamSound = useRef<THREE.PositionalAudio>(null)
    const eatSound = useRef<THREE.PositionalAudio>(null)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    useEffect(() => {
        playClip(actions, currentAction, 'IdleDown', true)
    }, [actions])

    const playAttack = async () => {
        if (busy.current) return
        busy.current = true

        do {
            await wait(playClip(actions, currentAction, 'MouthSnap', false))
            playClip(actions, currentAction, 'Idle', true)
            await wait(1500)
            while (touching.current) await wait(50)
            await wait(playClip(actions, currentAction, 'DropDown', false))
        } while (touching.current)
        playClip(actions, currentAction, 'IdleDown', true)

        busy.current = false
    }

    const startTouching = () => {
        touching.current = true
        playSound(eatSound.current)
        playAttack()
        window.clearTimeout(killTimer.current)
        killTimer.current = window.setTimeout(
            () => killPlayer(useStoryStore.getState().loseCargo),
            KILL_DELAY_MS
        )
    }

    const stopTouching = () => {
        touching.current = false
        window.clearTimeout(killTimer.current)
    }

    return (
        <group ref={group} position={position}>
            <primitive object={scene} />

            <RigidBody type="fixed" colliders={false}>
                <BallCollider
                    args={[80]}
                    sensor
                    onIntersectionEnter={(payload) => {
                        if (isPlayer(payload)) playSound(screamSound.current)
                    }}
                />

                <BallCollider
                    args={[18]}
                    position={[0,15,0]}
                    sensor
                    onIntersectionEnter={(payload) => {
                        if (isPlayer(payload)) startTouching()
                    }}
                    onIntersectionExit={(payload) => {
                        if (isPlayer(payload)) stopTouching()
                    }}
                />
            </RigidBody>

            
            <PositionalAudio
                ref={screamSound}
                url={SCREAM_SOUND}
                distance={10}
                loop={false}
                autoplay={false}
            />

            <PositionalAudio
                ref={eatSound}
                url={EAT_SOUND}
                distance={10}
                loop={false}
                autoplay={false}
            />
        </group>
    )
}

function playSound(sound: THREE.PositionalAudio | null) {
    if (sound && !sound.isPlaying) sound.play()
}

function playClip(
    actions: Actions,
    currentAction: { current: THREE.AnimationAction | null },
    name: string,
    loop: boolean
) {
    const action = actions[name]
    if (!action) return 0

    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1)
    action.clampWhenFinished = !loop

    const previous = currentAction.current
    action.reset().play()
    if (previous && previous !== action) {
        previous.crossFadeTo(action, 0.25, false)
    }
    currentAction.current = action

    return action.getClip().duration * 1000
}


useGLTF.preload(MODEL_PATH)

export default Monster