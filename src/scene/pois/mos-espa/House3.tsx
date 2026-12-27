import { useGLTF } from "@react-three/drei"
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect, useMemo } from "react"

const MODEL_PATH = '/models/mos_espa/house3.glb'

type House3Props = {
    position?: [number, number, number]
    rotation?: [number, number, number]
}

function House3({ position = [0, 0, 0], rotation = [0, 0, 0] }: House3Props) {
    const { scene } = useGLTF(MODEL_PATH)

    const model = useMemo(() => scene.clone(true), [scene])

    useEffect(() => {
        configureShadows({ scene: model })
    }, [model])

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={position}
            rotation={rotation}
            scale={0.65}
        >
            <primitive object={model} />

            <CylinderCollider args={[5, 15]} position={[27.5, 5, -24.5]}/>
            <CuboidCollider args={[6, 5, 3]} position={[15, 5, -11]} rotation={[0, 0.65, 0]}/>
            <CuboidCollider args={[10, 5, 3]} position={[-30, 5, 21]} rotation={[0, 0.4, 0]}/>
        </RigidBody>
    )
}

export default House3

useGLTF.preload(MODEL_PATH)
