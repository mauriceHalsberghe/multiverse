import { useGLTF } from "@react-three/drei";
import { BallCollider, CuboidCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useState } from "react";
import * as THREE from 'three'
import PoiLabel from "../PoiLabel";
import { isPlayer } from "../../../utils/isPlayer";
import { useStoryStore, type CargoId } from "../../../store/useStoryStore";
import { useUIStore } from "../../../store/useUIStore";

const MODEL_PATH = '/models/cargo_crate.glb'

type CrateProps = {
    id: CargoId
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: number;
}

function CargoCrate({ id, position, scale = 1, rotation = [0, 0, 0] }: CrateProps) {

    const { scene } = useGLTF(MODEL_PATH)
    const [nearby, setNearby] = useState(false)
    const isMobile = useUIStore((s) => s.isMobile)
    const collected = useStoryStore((s) => s.cargoFound.includes(id))
    const questActive = useStoryStore((s) => s.step === 'find_cargo')

    const canCollect = nearby && questActive && !collected

    useEffect(() => {
        if (!canCollect) return

        const interactId = `cargo-${id}`
        useUIStore.getState().setActiveInteract({
            id: interactId,
            labelDesktop: 'Press E to collect cargo crate',
            labelMobile: 'Collect',
            action: () => {
                setNearby(false)
                useStoryStore.getState().collectCargo(id)
            },
        })

        return () => useUIStore.getState().clearActiveInteract(interactId)
    }, [canCollect, id])

    const crate = useMemo(() => {
        const clone = scene.clone(true)
        clone.traverse((object) => {
            if ((object as THREE.Mesh).isMesh) {
                object.castShadow = true
                object.receiveShadow = true
            }
        })
        return clone
    }, [scene])

    if (collected) return null

    return (
        <RigidBody
            position={position}
            rotation={rotation}
            colliders={false}
            scale={scale}
            gravityScale={2}
            ccd
        >
            <CuboidCollider args={[1.4, 0.85, 0.9]} position={[0, 0.85, 0]} />
            <primitive object={crate} />

            <BallCollider
                args={[4]}
                position={[0, 0.85, 0]}
                sensor
                mass={0}
                onIntersectionEnter={(payload) => {
                    if (isPlayer(payload)) setNearby(true)
                }}
                onIntersectionExit={(payload) => {
                    if (isPlayer(payload)) setNearby(false)
                }}
            />

            {canCollect && (
                <PoiLabel
                    text={isMobile ? 'Collect cargo crate' : 'Press E to collect cargo crate'}
                    position={[0, 0.85, 0]}
                />
            )}
        </RigidBody>
    );
}

useGLTF.preload(MODEL_PATH)

export default CargoCrate;
