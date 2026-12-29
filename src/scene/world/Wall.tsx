import { useGLTF } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { DESERT_SCALE } from '../../utils/constants'
import { CAMERA_BLOCKER_NAME, CAMERA_ONLY_GROUPS } from '../../utils/collisionGroups'
import { configureShadows } from '../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH_1 = '/models/world/desert_wall_2.glb'
const MODEL_PATH_2 = '/models/world/desert_wall_top_2.glb'

function Wall() {
    const { scene: wallScene } = useGLTF(MODEL_PATH_1)
    const { scene: topScene } = useGLTF(MODEL_PATH_2)

    useEffect(() => {
        configureShadows({ scene: wallScene, cast: false, receive: true })
        configureShadows({ scene: topScene, cast: false, receive: true })
    }, [wallScene, topScene])

    return (
        <group>
            <RigidBody name={CAMERA_BLOCKER_NAME} type="fixed" colliders="trimesh" scale={DESERT_SCALE}>
                <primitive object={wallScene} />
            </RigidBody>

            <RigidBody name={CAMERA_BLOCKER_NAME} type="fixed" colliders="trimesh" collisionGroups={CAMERA_ONLY_GROUPS}>
                <primitive object={topScene} scale={DESERT_SCALE} />
            </RigidBody>
        </group>
    )
}

useGLTF.preload(MODEL_PATH_1)
useGLTF.preload(MODEL_PATH_2)

export default Wall;