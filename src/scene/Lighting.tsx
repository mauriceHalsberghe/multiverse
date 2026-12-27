import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import Sky from './world/Sky'
import { useQualityStore } from '../store/useQualityStore'

const CHANCE_CUBES_SCENE_TARGET = new THREE.Vector3(500, 0, 0)

const SHADOW_RANGE = 100
const SHADOW_BLUR = 0.6

type LightingProps = {
    target: RefObject<THREE.Vector3>
    chanceCubesMode: boolean
    debugEnabled?: boolean
}

function Lighting({target, chanceCubesMode, debugEnabled = false }: LightingProps) {

    const light = useRef<THREE.DirectionalLight>(null!)
    const helper = useRef<THREE.DirectionalLightHelper | null>(null)
    const scene = useThree((state) => state.scene)

    const quality = useQualityStore((state) => state.quality)
    const shadowQuality = quality === 'low' ? 512 : 1024;
    const shadowPixelSize = 2 * SHADOW_RANGE / shadowQuality
    const shadowNormalBias = (SHADOW_BLUR + shadowPixelSize) * 0.75

    useEffect(() => {
        if (!debugEnabled) return

        const lightHelper = new THREE.DirectionalLightHelper(light.current, 10)
        helper.current = lightHelper
        scene.add(lightHelper)

        return () => {
            scene.remove(lightHelper)
            lightHelper.dispose()
            helper.current = null
        }
    }, [debugEnabled, scene])

    useFrame(() => {
        const activeTarget = chanceCubesMode ? CHANCE_CUBES_SCENE_TARGET : target.current
        light.current.position.set(activeTarget.x - 15, activeTarget.y + 50, activeTarget.z - 20)
        light.current.target.position.copy(activeTarget)
        light.current.target.updateMatrixWorld()
        helper.current?.update()
    })

    return (
        <>
            <Sky />
            <hemisphereLight args={['#fff2dc', '#8a633f', 1]} />
            <directionalLight
                ref={light}
                castShadow
                intensity={2}
                color="#ffffff"
                shadow-mapSize-width={shadowQuality}
                shadow-mapSize-height={shadowQuality}
                shadow-bias={-0.0005}
                shadow-normalBias={shadowNormalBias}
                shadow-camera-left={-SHADOW_RANGE}
                shadow-camera-right={SHADOW_RANGE}
                shadow-camera-top={SHADOW_RANGE}
                shadow-camera-bottom={-SHADOW_RANGE}
                shadow-camera-near={0.1}
                shadow-camera-far={200}
                shadow-radius={SHADOW_BLUR / shadowPixelSize}
            />
        </>
    )
}

export default Lighting
