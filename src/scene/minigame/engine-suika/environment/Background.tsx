import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'

const POSITION: [number, number, number] = [0, 0, 0]
const ROTATION: [number, number, number] = [0, 0, 0]

function Background({ debugEnabled }: { debugEnabled: boolean }) {

    const light = useRef<THREE.DirectionalLight>(null!)
    const lightTarget = useRef<THREE.Object3D>(null!)
    const sceneRoot = useThree((state) => state.scene)

    useEffect(() => {
        light.current.target = lightTarget.current
    }, [])

    useEffect(() => {
        if (!debugEnabled) return

        const lightHelper = new THREE.DirectionalLightHelper(light.current, 2)
        sceneRoot.add(lightHelper)

        return () => {
            sceneRoot.remove(lightHelper)
            lightHelper.dispose()
        }
    }, [debugEnabled, sceneRoot])

    return (
        <group scale={5} position={POSITION} rotation={ROTATION}>

            <mesh position={[0, 1.5, -1]} receiveShadow>
                <planeGeometry args={[10, 10]}/>
                <meshStandardMaterial color="#84633F" />
            </mesh>

            <mesh position={[0, -0.25, 0]} rotation={[Math.PI / -2, 0, 0]} receiveShadow>
                <planeGeometry args={[10, 2]}/>
                <meshStandardMaterial color="#463522"/>
            </mesh>

            <object3D ref={lightTarget} position={[0, 1.5, -1]} />

            <directionalLight
                ref={light}
                position={[-0.1, 8, 6]}
                intensity={2}
                color="#ffffff"
            />
        </group>
    )
}

export default Background