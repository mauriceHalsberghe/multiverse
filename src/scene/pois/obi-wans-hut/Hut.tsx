import { useGLTF } from "@react-three/drei"
import { CuboidCollider, RigidBody } from "@react-three/rapier"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect } from "react"
import Graffiti from "../../props/Graffiti"
import graffitiImage from '../../../assets/graffiti/graffiti_5.webp'

const MODEL_PATH = '/models/obi_wans_hut/obi_wans_hut.glb'
const POSITION: [number, number, number] = [0, -0.25, 0]
const ROTATION: [number, number, number] = [0, 3.5, 0]

function Hut() {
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
                scale={1}
            >
                <primitive object={scene} />

                <CuboidCollider args={[11, 8, 7]} position={[0, 0, 0]}/>


                <Graffiti 
                    id="obi_wans_hut"
                    position={[10.5, 4, 0]} 
                    scale={[4, 8]} 
                    colliderScale={8} 
                    colliderPosition={[14, 5, 0]}
                    rotateY={Math.PI / 2} 
                    image={graffitiImage}
                />
                
            </RigidBody>
        </>
    )
}

export default Hut

useGLTF.preload(MODEL_PATH)