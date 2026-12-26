import { useGLTF } from '@react-three/drei'
import { RigidBody,  } from '@react-three/rapier'

import { useEffect } from 'react'
import { configureShadows } from '../../../../utils/configureShadows'


const MODEL_PATH = '/models/falcon.glb'

const POSITION: [number, number, number] = [4, 9.8, -4]
const ROTATION: [number, number, number] = [0, 2, 0]

function MillenniumFalcon() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({scene})
    }, [scene])


    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={3}
        >

            <primitive object={scene} />


        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default MillenniumFalcon
