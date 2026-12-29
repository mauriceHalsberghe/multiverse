import { useGLTF } from '@react-three/drei'
import { CuboidCollider, RigidBody,  } from '@react-three/rapier'
import { configureShadows } from '../../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH = '/models/jabbas_palace/jabbas_door.glb'
const POSITION: [number, number, number] = [24, 0, -10]
const ROTATION: [number, number, number] = [0, -0.5, 0]

function Gate() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            rotation={ROTATION}
            position={POSITION}
            scale={1.9}
        >

            <CuboidCollider args={[7, 4, 1]} position={[0, 0, 0]} rotation={[0, 0.1, 0]}/>
            <primitive object={scene} />

        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default Gate
