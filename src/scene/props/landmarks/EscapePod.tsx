import { useGLTF, useTexture } from '@react-three/drei'
import { BallCollider, CylinderCollider, RigidBody,  } from '@react-three/rapier'
import { useEffect, useState } from 'react'
import PoiLabel from '../../pois/PoiLabel'
import { configureShadows } from '../../../utils/configureShadows'
import { LANDMARKS } from '../../../utils/map/landmarks'
import image from '../../../assets/props/footsteps.webp'
import { SRGBColorSpace } from 'three'

const MODEL_PATH = '/models/props/escape_pod.glb'

const POSITION = LANDMARKS.escape_pod.position
const ROTATION: [number, number, number] = [0, 1.5, 0]

function EscapePod() {
    const { scene } = useGLTF(MODEL_PATH)
    const [showLabel, setShowLabel] = useState(false);

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])
    

    const texture = useTexture(image, (texture) => {
        texture.colorSpace = SRGBColorSpace
    })

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={0.5}
        >
            <CylinderCollider args={[12, 7]} position={[0, 7, 0]} rotation={[2, 0, 0]}/>
            <primitive object={scene} />

            
            <BallCollider
                args={[50]}
                sensor
                onIntersectionEnter={() =>  setShowLabel(true)}
                onIntersectionExit={() => setShowLabel(false)}
            />


            {showLabel && 
                <PoiLabel text="No life forms were aboard this escape pod..." position={[0, 25, 0]}/>
            }

        
        <mesh position={[-2.5, -0.7, -20]} rotation={[-Math.PI/2, 0, 1.9]}>
            <planeGeometry args={[18, 10.6]} />
            <meshBasicMaterial map={texture} transparent />
        </mesh>
            
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default EscapePod
