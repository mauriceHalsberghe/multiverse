import { useGLTF } from "@react-three/drei"
import { configureShadows } from "../../../utils/configureShadows"
import { useEffect } from "react"

const MODEL_PATH = '/models/jabbas_palace/jabbas_palace.glb'
const POSITION: [number, number, number] = [8, 14, 20]
const ROTATION: [number, number, number] = [0, 0, 0]

function Palace() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene, cast: true, receive: false})
    }, [scene])

    return (
        <mesh position={POSITION} rotation={ROTATION} scale={1.5}>

            <primitive object={scene} />
        </mesh>
    )
}

export default Palace

useGLTF.preload(MODEL_PATH)