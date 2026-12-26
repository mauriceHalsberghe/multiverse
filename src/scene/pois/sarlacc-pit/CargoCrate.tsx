import { useGLTF } from "@react-three/drei";
import { BallCollider, CuboidCollider, RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import * as THREE from 'three'
import PoiLabel from "../PoiLabel";
import { useStoryStore, type CargoId } from "../../../store/useStoryStore";
import { useInteractable } from "../../../utils/useInteractable";

const MODEL_PATH = '/models/cargo_crate.glb'

type CrateProps = {
    id: CargoId
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: number;
}

// Unmounts the crate when it's collected, so it starts fresh if the cargo is lost and it comes back
function CargoCrate(props: CrateProps) {
    const collected = useStoryStore((s) => s.cargoFound.includes(props.id))
    return collected ? null : <Crate {...props} />
}

function Crate({ id, position, scale = 1, rotation = [0, 0, 0] }: CrateProps) {

    const { scene } = useGLTF(MODEL_PATH)
    const questActive = useStoryStore((s) => s.step === 'find_cargo')

    const { prompt, sensorProps } = useInteractable({
        id: `cargo-${id}`,
        promptDesktop: 'Press E to collect cargo crate',
        promptMobile: 'Collect cargo crate',
        buttonLabel: 'Collect',
        enabled: questActive,
        onInteract: () => useStoryStore.getState().collectCargo(id),
    })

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
                mass={0}
                {...sensorProps}
            />

            {prompt && <PoiLabel text={prompt} position={[0, 0.85, 0]} />}
        </RigidBody>
    );
}

useGLTF.preload(MODEL_PATH)

export default CargoCrate;
