import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { configureShadows } from '../../../utils/configureShadows'
import { CylinderCollider, RigidBody } from '@react-three/rapier'
import JawaInteraction from './JawaInteraction'

type JawaProps = {
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: number
    interact?: boolean
}

const MODEL_PATH = '/models/jawas/jawa.glb'

function Jawa({ position, rotation = [0,0,0], scale, interact = false }: JawaProps) {
    const { scene } = useGLTF(MODEL_PATH)
    const model = useMemo(() => scene.clone(), [scene])


    useEffect(() => {
        configureShadows({ scene: model })
    }, [model])

    return (
        <RigidBody
            position={position}
            rotation={rotation}
            scale={scale}
            type="fixed"
            colliders={false}
        >
            {interact && <JawaInteraction />}

            <primitive object={model} />

            <CylinderCollider args={[4, 2]} position={[0, 5, 0]} />
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default Jawa
