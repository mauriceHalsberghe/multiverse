import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, } from "react";
import * as THREE from 'three';
import { configureShadows } from "../../utils/configureShadows";


const MODEL_PATH =  "/models/humanoid.glb"

type CrateProps = {
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: number;
}

function Humanoid({ position, scale = 1, rotation = [0, 0, 0] }: CrateProps) {

    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])
    
    const crate = useMemo(() => {
        const clone = scene.clone(true)
        clone.traverse((object) => {
            if ((object as THREE.Mesh).isMesh) {
                object.castShadow = true
                object.receiveShadow = true
            }
        })
        return clone
    }, [scene])

    return (
        <mesh
            position={position}
            rotation={rotation}
            scale={scale}
        >
            <primitive object={crate} />
        </mesh>
    );
}

useGLTF.preload(MODEL_PATH)

export default Humanoid;
