import { useGLTF } from '@react-three/drei'
import { CuboidCollider, CylinderCollider, RigidBody,  } from '@react-three/rapier'
import * as THREE from 'three'
import graffitiImage from '../../../assets/graffiti/graffiti_4.png'
import Graffiti from '../../props/Graffiti'
import { configureShadows } from '../../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH = '/models/house.glb'
const POSITION: [number, number, number] = [-10, -1.9, 50]
const ROTATION: [number, number, number] = [0, THREE.MathUtils.degToRad(-20), 0]

function House() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={0.75}
        >
            <CylinderCollider args={[9, 12]} position={[0, 10, 0]} />
            <CuboidCollider args={[4, 4, 6]} position={[11, 6, 0]} />
            <CuboidCollider args={[4, 4, 6]} position={[-11, 6, 0]} />
            <CuboidCollider args={[6, 4, 4]} position={[0, 6, -11]} />

            <primitive object={scene} />

             <Graffiti 
                position={[14.5, 7.5, 0]} 
                scale={[7, 7]} 
                colliderScale={11} 
                colliderPosition={[20, 7, 0]}
                rotateY={- Math.PI / 2} 
                image={graffitiImage}
            />

        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default House
