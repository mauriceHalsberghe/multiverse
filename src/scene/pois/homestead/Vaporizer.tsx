import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { CylinderCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

const MODEL_PATH = '/models/homestead/vaporizer.glb'

type VaporizerProps = {
    position: [number, number, number]
}

function Vaporizer({ position }: VaporizerProps) {
    const { scene } = useGLTF(MODEL_PATH)
    const vaporizer = useMemo(() => {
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
        <RigidBody
            type="fixed"
            colliders={false}
            position={position}
            scale={0.9}
        >   
            <CylinderCollider args={[8, 2.5]} position={[0, 8, 0]} />
            <primitive object={vaporizer} />
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)

export default Vaporizer
