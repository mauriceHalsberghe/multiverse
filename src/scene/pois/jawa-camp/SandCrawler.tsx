import { useGLTF } from "@react-three/drei"
import { CuboidCollider, RigidBody } from "@react-three/rapier"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect } from "react"

const MODEL_PATH = '/models/jawas/sandcrawler.glb'
const POSITION: [number, number, number] = [-1, -0.2, -26]
const ROTATION: [number, number, number] = [0, 2.1, 0]

function SandCrawler() {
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
                scale={2.5}
            >
                <primitive object={scene} />

                <CuboidCollider args={[2.2, 2, 5.5]} position={[0, 2, 1]}/>

                
            </RigidBody>
        </>
    )
}

export default SandCrawler

useGLTF.preload(MODEL_PATH)