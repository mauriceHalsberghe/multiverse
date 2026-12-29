import {  CuboidCollider, RigidBody,  } from '@react-three/rapier'
import { useEffect } from 'react'
import { configureShadows } from '../../../../utils/configureShadows'
import { useGLTF, useTexture } from '@react-three/drei'
import symbolImage from "../../../../assets/minigames/jedi_logo.webp"
import { SRGBColorSpace } from 'three'

const MODEL_PATH = '/models/jawas/jawa_tray.glb'

const POSITION: [number, number, number] = [0, 0, 0]
const ROTATION: [number, number, number] = [0, 0, 0]

function Frame() {

    const { scene } = useGLTF(MODEL_PATH)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])   

    const texture = useTexture(symbolImage, (texture) => {
        texture.colorSpace = SRGBColorSpace
    })

    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={0.1}
        >
            <group scale={50} position={[0, -12.5, 0]}>
                <primitive object={scene}/>
            </group>

            <mesh position={[0,117,-2]}>
                <planeGeometry args={[20,20]} />
                    <meshBasicMaterial
                        map={texture}
                        transparent
                        opacity={0.75}
                        color="#5b5b5b"
                        depthWrite={false}
                    />
            </mesh>

            {/* floor and roof */}
            <CuboidCollider args={[120, 35, 60]} position={[0, -35, 0]} />
            <CuboidCollider args={[120, 35, 60]} position={[0, 165, 0]} />
    

            {/* side walls */}
            <CuboidCollider args={[35, 100, 30]} position={[90, 55, 0]} />
            <CuboidCollider args={[35, 100, 30]} position={[-90, 55, 0]} />
        </RigidBody>
    )
}

useGLTF.preload(MODEL_PATH)


export default Frame
