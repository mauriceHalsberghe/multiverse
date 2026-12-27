import { useGLTF } from "@react-three/drei"
import { CylinderCollider, RigidBody } from "@react-three/rapier"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect, useMemo } from "react"

const MODEL_PATH = '/models/mos_espa/house2.glb'

type House2Props = {
    position?: [number, number, number]
    rotation?: [number, number, number]
}

function House2({ position = [0, 0, 0], rotation = [0, 0, 0] }: House2Props) {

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

            <CylinderCollider args={[5, 15]} position={[0, 5, -0.75]}/>
        </RigidBody>
    )
}

export default House2

useGLTF.preload(MODEL_PATH)
