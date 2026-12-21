import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

type Vec3 = [number, number, number]

type HologramProps = {
    imageUrl: string
    active?: boolean
    position: Vec3
    target: Vec3
    beamRadius?: number
    imageHeight?: number
    color?: string
}

const UP = new THREE.Vector3(0, 1, 0)

export function Hologram({
    imageUrl,
    active = true,
    position,
    target,
    beamRadius = 2,
    imageHeight = 6,
    color = '#4da0ff',
}: HologramProps) {
    const figure = useRef<THREE.Mesh>(null)
    const texture = useTexture(imageUrl, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
    })
    const image = texture.image as { width: number; height: number }
    const imageWidth = imageHeight * (image.width / image.height)

    const [x, y, z] = target

    const beam = useMemo(() => {
        const toTarget = new THREE.Vector3(x, y, z)
        return {
            length: toTarget.length(),
            rotation: new THREE.Quaternion().setFromUnitVectors(UP, toTarget.normalize().negate()),
        }
    }, [x, y, z])

    useFrame(({ camera }) => {
        if (!figure.current) return
        const { y: height } = figure.current.getWorldPosition(new THREE.Vector3())
        figure.current.lookAt(camera.position.x, height, camera.position.z)
    })

    return (
        <group position={position} visible={active}>
            <mesh position={[x / 2, y / 2, z / 2]} quaternion={beam.rotation}>
                <coneGeometry args={[beamRadius, beam.length, 32, 1, true]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.25}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>

            <mesh ref={figure} position={[x, y + imageHeight / 2, z]} renderOrder={1}>
                <planeGeometry args={[imageWidth, imageHeight]} />
                <meshBasicMaterial map={texture} transparent opacity={0.9} depthWrite={false} />
            </mesh>
        </group>
    )
}
