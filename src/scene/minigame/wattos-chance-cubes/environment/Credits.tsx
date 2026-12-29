import { useGLTF } from "@react-three/drei";
import { useEffect, } from "react";
import { configureShadows } from "../../../../utils/configureShadows";

const MODEL_PATH =  "/models/mos_espa/watto_credits.glb"

const POSITION : [number, number, number] = [14, 0, 4.5]
const ROTATION : [number, number, number] = [0, 3, 0]


function Credits() {

    const { scene } = useGLTF(MODEL_PATH)
    
    useEffect(() => {
        configureShadows({ scene })
    }, [scene])
    
    return (
        <mesh
            position={POSITION}
            rotation={ROTATION}
            scale={0.25}
        >
            <primitive object={scene} />
        </mesh>
    );
}

useGLTF.preload(MODEL_PATH)

export default Credits;
