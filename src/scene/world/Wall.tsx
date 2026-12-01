import { useGLTF } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { DESERT_SCALE } from '../../utils/constants'
import { configureShadows } from '../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH = '/models/desert_wall.glb'

function Wall() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
            configureShadows({ scene, cast: false, receive: true })
    }, [scene])

    return (
        <group>
            <RigidBody type="fixed" colliders="trimesh" scale={DESERT_SCALE}>
                <primitive object={scene} />
            </RigidBody>
        </group>
    )
}

useGLTF.preload(MODEL_PATH)

export default Wall;