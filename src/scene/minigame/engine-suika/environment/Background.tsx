import { useEffect, useRef } from 'react'
import { configureShadows } from '../../../../utils/configureShadows'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'

const MODEL_PATH = '/models/jawa_background.glb'

const POSITION: [number, number, number] = [0, 0, 0]
const ROTATION: [number, number, number] = [0, 0, 0]

function Background({ debugEnabled }: { debugEnabled: boolean }) {
    const { scene } = useGLTF(MODEL_PATH)

    const light = useRef<THREE.DirectionalLight>(null!)
    const sceneRoot = useThree((state) => state.scene)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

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
            <primitive object={scene} />

            <directionalLight
                ref={light}
                position={[-0.1, 8, 6]}
                shadow-mapSize-width={128}
                shadow-mapSize-height={128}
                target={scene}
                intensity={1}
                color="#ffab61"
            />
        </group>
    )
}

useGLTF.preload(MODEL_PATH)

export default Background
