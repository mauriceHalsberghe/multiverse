import { useGLTF } from '@react-three/drei'
import { CylinderCollider, RigidBody,  } from '@react-three/rapier'
import { useEffect } from 'react'
import { configureShadows } from '../../../../utils/configureShadows'


const MODEL_PATH = '/models/mos_eisley/landing_pad.glb'

const POSITION: [number, number, number] = [0, -2.5, 0]
const ROTATION: [number, number, number] = [0, 0, 0]

function LandingPad() {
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
            <CylinderCollider args={[1, 5.5]} position={[0, 1, -1]} />


            <primitive object={scene} />


        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default LandingPad
