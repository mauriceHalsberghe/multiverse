import { useGLTF } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { DESERT_SCALE } from '../../utils/constants'
import { configureShadows } from '../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH = '/models/world/desert_floor_flat.glb'

function Floor() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
            configureShadows({ scene, cast: false, receive: true })
    }, [scene])

    return (
        <group>
            <RigidBody type="fixed" colliders="cuboid" scale={DESERT_SCALE} friction={3}>
                <primitive object={scene} />
            </RigidBody>
        </group>
    )
}

useGLTF.preload(MODEL_PATH)

export default Floor;