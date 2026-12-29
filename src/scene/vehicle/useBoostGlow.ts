import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useVehicleControls from './useVehicleControls'

// ignore tiny joystick offsets, so driving roughly straight counts as straight
const INPUT_DEADZONE = 0.2

function useBoostGlow(scene: THREE.Object3D) {
    const getControls = useVehicleControls()
    const boostCenter = useRef<THREE.Object3D | null>(null)
    const boostLeft = useRef<THREE.Object3D | null>(null)
    const boostRight = useRef<THREE.Object3D | null>(null)

    useEffect(() => {
        boostCenter.current = scene.getObjectByName('Boost_center') ?? null
        boostLeft.current = scene.getObjectByName('Boost_left') ?? null
        boostRight.current = scene.getObjectByName('Boost_right') ?? null

        ;[boostCenter.current, boostLeft.current, boostRight.current].forEach(object => {
            object?.traverse(child => {
                if ((child as THREE.Mesh).isMesh) {
                    const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
                    material.toneMapped = false
                }
            })
        })
    }, [scene])

    useFrame((_, delta) => {
        if (!boostCenter.current || !boostLeft.current || !boostRight.current) return

        const { throttle, steer, boost } = getControls()

        const fade = (object: THREE.Object3D, visible: boolean) => {
            object.traverse(child => {
                if ((child as THREE.Mesh).isMesh) {
                    const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
                    material.transparent = true
                    material.opacity = THREE.MathUtils.damp(
                        material.opacity,
                        visible ? 1 : 0,
                        8,
                        delta
                    )
                }
            })
        }
        
        const steeringLeft = steer > INPUT_DEADZONE
        const steeringRight = steer < -INPUT_DEADZONE
        const boostingStraight = boost && !steeringLeft && !steeringRight

        fade(boostCenter.current, Math.abs(throttle) > INPUT_DEADZONE)
        fade(boostLeft.current, steeringLeft || boostingStraight)
        fade(boostRight.current, steeringRight || boostingStraight)
    })
}

export default useBoostGlow