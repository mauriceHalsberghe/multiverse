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

    imageHeight?: number
    imageOpacity?: number
    imageTint?: string
    facePlayer?: boolean
    rotationY?: number

    scanLines?: number
    scanSpeed?: number

    showBeam?: boolean
    beamRadius?: number
    beamOpacity?: number
    color?: string
}

const UP = new THREE.Vector3(0, 1, 0)

function createScanLines(count: number) {
    const pixels = new Uint8Array([255, 255, 255, 255, 80, 80, 80, 255])
    const lines = new THREE.DataTexture(pixels, 1, 2)
    lines.wrapT = THREE.RepeatWrapping
    lines.repeat.y = count
    lines.magFilter = THREE.LinearFilter
    lines.minFilter = THREE.LinearMipmapLinearFilter
    lines.generateMipmaps = true
    lines.needsUpdate = true
    return lines
}

export function Hologram({
    imageUrl,
    active = true,
    position,
    target,
    imageHeight = 6,
    imageOpacity = 0.9,
    imageTint = '#ffffff',
    facePlayer = true,
    rotationY = 0,
    scanLines = 60,
    scanSpeed = 1,
    showBeam = true,
    beamRadius = 2,
    beamOpacity = 0.25,
    color = '#4da0ff',
}: HologramProps) {
    const figure = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null)
    const texture = useTexture(imageUrl, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
    })
    const image = texture.image as { width: number; height: number }
    const imageWidth = imageHeight * (image.width / image.height)

    const lines = useMemo(() => (scanLines > 0 ? createScanLines(scanLines) : null), [scanLines])

    const [x, y, z] = target

    const beam = useMemo(() => {
        const toTarget = new THREE.Vector3(x, y, z)
        return {
            length: toTarget.length(),
            rotation: new THREE.Quaternion().setFromUnitVectors(UP, toTarget.normalize().negate()),
        }
    }, [x, y, z])

    useFrame(({ camera }, delta) => {
        if (!figure.current) return

        if (facePlayer) {
            const { y: height } = figure.current.getWorldPosition(new THREE.Vector3())
            figure.current.lookAt(camera.position.x, height, camera.position.z)
        } else {
            figure.current.rotation.set(0, rotationY, 0)
        }

        const { alphaMap } = figure.current.material
        if (alphaMap) alphaMap.offset.y = (alphaMap.offset.y + delta * scanSpeed) % 1
    })

    return (
        <group position={position} visible={active}>
            {showBeam && (
                <mesh position={[x / 2, y / 2, z / 2]} quaternion={beam.rotation}>
                    <coneGeometry args={[beamRadius, beam.length, 32, 1, true]} />
                    <meshBasicMaterial
                        color={color}
                        transparent
                        opacity={beamOpacity}
                        depthWrite={false}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}

            <mesh ref={figure} position={[x, y + imageHeight / 2, z]} renderOrder={1}>
                <planeGeometry args={[imageWidth, imageHeight]} />
                <meshBasicMaterial
                    key={lines ? 'lines' : 'plain'}
                    map={texture}
                    alphaMap={lines}
                    color={imageTint}
                    transparent
                    opacity={imageOpacity}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    )
}