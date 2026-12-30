import { useGLTF } from "@react-three/drei"
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect } from "react"
import Graffiti from "../../props/Graffiti"
import GraffitiImage1 from '../../../assets/graffiti/graffiti_7.webp'
import GraffitiImage2 from '../../../assets/graffiti/graffiti_8.webp'

const MODEL_PATH = '/models/mos_espa/house1.glb'
const POSITION: [number, number, number] = [10, -0.1, 25]
const ROTATION: [number, number, number] = [0, 0, 0]

function House1() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])
    
    return (
        <>
            <RigidBody
                type="fixed"
                colliders={false}
                position={POSITION}
                rotation={ROTATION}
                scale={0.65}
            >
                <primitive object={scene} />

                <CuboidCollider args={[23.5, 10, 15]} position={[30, 10, 12]}/>
                <CuboidCollider args={[9, 10, 15]} position={[0, 10, 2]} rotation={[0, 1.25 ,0]}/>
                <CuboidCollider args={[15, 10, 16]} position={[-26, 10, 10]}/>
                <CylinderCollider args={[5, 14]} position={[-26, 5, -10]}/>

                <Graffiti id="mos_espa_house_1_back" image={GraffitiImage1} position={[20, 10, -3]} scale={[8,12]} rotateY={Math.PI} colliderPosition={[20,3,-3]}/>

                <Graffiti id="mos_espa_house_1_front" image={GraffitiImage2} position={[42, 10, 27]} scale={[12.5, 15]} colliderScale={12} colliderPosition={[42, 2, 25]} />

                
            </RigidBody>
        </>
    )
}

export default House1

useGLTF.preload(MODEL_PATH)