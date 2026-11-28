import { useEffect, } from "react"
import { useAnimations, useGLTF } from "@react-three/drei"
import { BallCollider, RigidBody } from "@react-three/rapier"
import * as THREE from "three"
import PoiLabel from "../PoiLabel"
import { useGameStore } from "../../../store/useGameStore"
import { isPlayer } from "../../../utils/isPlayer"
import { useUIStore } from "../../../store/useUIStore"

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
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() === 'e' && !event.repeat) {
                useUIStore.getState().requestWattoGamble()
            }
        }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    useEffect(() => {
        scene.traverse((object) => {
            if ((object as THREE.Mesh).isMesh) {
                object.castShadow = true
                object.receiveShadow = true
            }
        })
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
                    if (isPlayer(payload)) setIsWattoNearby(true)
                }}
                onIntersectionExit={(payload) => {
                    if (isPlayer(payload)) setIsWattoNearby(false)
                }}
            />
        </RigidBody>
    )
}

export default Watto

useGLTF.preload(MODEL_PATH)