import { useGLTF } from '@react-three/drei'
import { useEffect } from 'react'
import { configureShadows } from '../../../utils/configureShadows'
import SandPile from '../SandPile'
import { LANDMARKS } from '../../../utils/map/landmarks'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import Graffiti from '../Graffiti'
import GraffitiImage from '../../../assets/graffiti/graffiti_3.webp'

const MODEL_PATH = '/models/props/tiefighter.glb'

const POSITION= LANDMARKS.tie_fighter.position
const ROTATION: [number, number, number] = [0.4, 3, 0.25]

function TieFighter() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])
    

    return (
        <RigidBody
            type="fixed"
            position={POSITION}
            rotation={ROTATION}
            scale={2}
            colliders={false}
        >
            <primitive object={scene} />

            <CuboidCollider args={[0.2, 4, 3.5]} position={[3,0,0]} />
            <CuboidCollider args={[0.2, 4, 3.5]} position={[-3,0,0]} />
            <CuboidCollider args={[3, 1, 1]} position={[0,0,0]} />

            <SandPile position={[-1,-3,0]} scale={0.6} rotation={[0.4, 3, 0.25]}/>

            <Graffiti id="tie_fighter" colliderScale={4} colliderPosition={[4, -2, 0]} image={GraffitiImage} scale={[5, 5]} position={[3.05, 0, 0]} rotateY={Math.PI/2}/>
            
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default TieFighter
