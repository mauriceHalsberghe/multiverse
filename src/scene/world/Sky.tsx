import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
const skyUrl = new URL('../../assets/sky/sky_map.webp', import.meta.url).href

function Sky() {
  const ref = useRef<THREE.Mesh>(null!)
  const map = useTexture(skyUrl, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.generateMipmaps = false
    t.minFilter = THREE.LinearFilter
  })

  useFrame(({ camera }) => ref.current.position.copy(camera.position))
  return (
    <mesh ref={ref} renderOrder={-1}>
      <sphereGeometry args={[500, 32, 16]} />
      <meshBasicMaterial map={map} side={THREE.BackSide}
        depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  )
}

export default Sky;