import { useEffect, } from "react"
import { useAnimations, useGLTF } from "@react-three/drei"
import { BallCollider, CylinderCollider, RigidBody } from "@react-three/rapier"
import * as THREE from "three"
import PoiLabel from "../PoiLabel"
import { useGameStore } from "../../../store/useGameStore"
import { isPlayer } from "../../../utils/isPlayer"
import { useUIStore } from "../../../store/useUIStore"
import { configureShadows } from "../../../utils/configureShadows"

const INTERACT_ID = "watto"
const MODEL_PATH = "/models/mos_espa/watto.glb"
const POSITION: [number, number, number] = [0, -1, -30]
const ROTATION: [number, number, number] = [0, 2.2, 0]

function Watto() {
    const { scene, animations } = useGLTF(MODEL_PATH)
    const { actions, names } = useAnimations(animations, scene)

    const isWattoNearby = useUIStore((s) => s.isWattoNearby)
    const setIsWattoNearby = useUIStore((s) => s.setIsWattoNearby)
    const isMobile = useUIStore((s) => s.isMobile)
    const gameMode = useGameStore((s) => s.gameMode)

    useEffect(() => {
        return () => {
            setIsWattoNearby(false)
            useUIStore.getState().clearActiveInteract(INTERACT_ID)
        }
    }, [setIsWattoNearby])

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
                <PoiLabel text={isMobile ? 'Press Gamble to gamble with Watto' : 'Press E to gamble with Watto'} position={[0, 8, 0]}/>
            )}

            <BallCollider
                args={[10]}
                sensor
                onIntersectionEnter={(payload) => {
                    if (!isPlayer(payload)) return
                    setIsWattoNearby(true)
                    useUIStore.getState().setActiveInteract({
                        id: INTERACT_ID,
                        labelDesktop: 'Press E to gamble with Watto',
                        labelMobile: 'Gamble',
                        action: () => useUIStore.getState().requestWattoGamble(),
                    })
                }}
                onIntersectionExit={(payload) => {
                    if (!isPlayer(payload)) return
                    setIsWattoNearby(false)
                    useUIStore.getState().clearActiveInteract(INTERACT_ID)
                }}
            />

            <CylinderCollider args={[2 , 1]} position={[0, 3, 0]}/>
        </RigidBody>
    )
}

export default Watto

useGLTF.preload(MODEL_PATH)