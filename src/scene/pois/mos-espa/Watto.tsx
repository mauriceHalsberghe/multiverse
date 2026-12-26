import { useEffect, } from "react"
import { useAnimations, useGLTF } from "@react-three/drei"
import { BallCollider, CylinderCollider, RigidBody } from "@react-three/rapier"
import * as THREE from "three"
import PoiLabel from "../PoiLabel"
import { useGameStore } from "../../../store/useGameStore"
import { isPlayer } from "../../../utils/isPlayer"
import { useUIStore } from "../../../store/useUIStore"
import { useStoryStore } from "../../../store/useStoryStore"
import { configureShadows } from "../../../utils/configureShadows"

const INTERACT_ID = "watto"
const MODEL_PATH = "/models/mos_espa/watto.glb"
const POSITION: [number, number, number] = [0, -1, -30]
const ROTATION: [number, number, number] = [0, 2.2, 0]

function interactWithWatto() {
    const { step, openDialogue } = useStoryStore.getState()
    const { requestWattosChanceCubes } = useUIStore.getState()

    if (step === 'get_chip') {
        openDialogue({
            speaker: 'Watto',
            lines: ["A memory chip? Get a score of three in a row on the cube and it's yours."],
            audio: '/audio/watto/watto_get_chip.mp3',
            onClose: requestWattosChanceCubes,
        })
        return
    }

    requestWattosChanceCubes()
}

function Watto() {
    const { scene, animations } = useGLTF(MODEL_PATH)
    const { actions, names } = useAnimations(animations, scene)

    const isWattoNearby = useUIStore((s) => s.isWattoNearby)
    const setIsWattoNearby = useUIStore((s) => s.setIsWattoNearby)
    const isMobile = useUIStore((s) => s.isMobile)
    const gameMode = useGameStore((s) => s.gameMode)
    const needsChip = useStoryStore((s) => s.step === 'get_chip')

    const labelDesktop = needsChip ? 'Press E to talk with Watto' : 'Press E to gamble with Watto'
    const labelMobile = needsChip ? 'Talk' : 'Gamble'

    useEffect(() => {
        return () => setIsWattoNearby(false)
    }, [setIsWattoNearby])

    useEffect(() => {
        if (!isWattoNearby) return

        useUIStore.getState().setActiveInteract({
            id: INTERACT_ID,
            labelDesktop,
            labelMobile,
            action: interactWithWatto,
        })

        return () => useUIStore.getState().clearActiveInteract(INTERACT_ID)
    }, [isWattoNearby, labelDesktop, labelMobile])

    useEffect(() => {
        configureShadows({scene})
    }, [scene])

    useEffect(() => {
        const action = actions["idle_fly"]
        if (!action) return

        action
            .reset()
            .setLoop(THREE.LoopRepeat, Infinity)
            .play()

        return () => {
            action.stop()
        }
    }, [actions, names])

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={1.5}
        >
            <primitive object={scene} />

            {isWattoNearby && gameMode === 'explore' && (
                <PoiLabel text={isMobile ? `Press ${labelMobile} to ${labelMobile.toLowerCase()} with Watto` : labelDesktop} position={[0, 8, 0]}/>
            )}

            <BallCollider
                args={[10]}
                sensor
                onIntersectionEnter={(payload) => {
                    if (!isPlayer(payload)) return
                    setIsWattoNearby(true)
                }}
                onIntersectionExit={(payload) => {
                    if (!isPlayer(payload)) return
                    setIsWattoNearby(false)
                }}
            />

            <CylinderCollider args={[2 , 1]} position={[0, 3, 0]}/>
        </RigidBody>
    )
}

export default Watto

useGLTF.preload(MODEL_PATH)