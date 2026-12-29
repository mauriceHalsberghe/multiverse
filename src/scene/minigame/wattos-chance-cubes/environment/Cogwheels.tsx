import { useGLTF } from '@react-three/drei'
import { configureShadows } from '../../../../utils/configureShadows'
import { useEffect } from 'react'

const MODEL_PATH = '/models/mos_espa/cogwheels.glb'
const POSITION: [number, number, number] = [-17, 0, -12]

function Cogwheels() {
    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    return (
        <group
            position={POSITION}
        >
            <primitive object={scene} />
        </group>
    )
}

useGLTF.preload(MODEL_PATH)

export default Cogwheels
