import { Line, useGLTF } from '@react-three/drei'
import { useEffect } from 'react'
import { configureShadows } from '../../../../utils/configureShadows'

type DropTubeProps = {
    position: [number, number, number]
}

const MODEL_PATH = '/models/jawas/jawa_tube.glb'

function DropTube({position} : DropTubeProps) {

    const { scene } = useGLTF(MODEL_PATH)
    
    useEffect(() => {
        configureShadows({ scene })
    }, [scene])   


    return (
        <mesh
            position={position}
            rotation={[0, Math.PI / 2,0]}
            scale={1.2}
        >
            <primitive object={scene}/>

            <Line 
                color="lightgray"
                lineWidth={4}
                dashed={true}
                dashScale={3}
                points={[
                    [0, 0, 0],
                    [0, -5, 0],
                ]}
            />


        </mesh>
    )
}

useGLTF.preload(MODEL_PATH)

export default DropTube
