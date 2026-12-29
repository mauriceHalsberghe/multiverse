import { useTexture } from '@react-three/drei'
import logo from '../../../../assets/minigames/wattos_chance_cubes.webp'
import { SRGBColorSpace } from 'three'
import { useUIStore } from '../../../../store/useUIStore'

const POSITION: [number, number, number] = [0, 2, -12]
const ROTATION: [number, number, number] = [-0.95, 0, 0]

const POSITION_MOBILE: [number, number, number] = [0, 2, -10.5]

const SCALE : [number, number] = [19, 6]
const SCALE__MOBILE : [number, number] = [12.5, 4]

function WattosChanceCubesLogo() {
    const isMobile = useUIStore((state) => state.isMobile)

    const texture = useTexture(logo, (texture) => {
        texture.colorSpace = SRGBColorSpace
    })

    return (
        <mesh position={isMobile ? POSITION_MOBILE : POSITION} rotation={ROTATION}>
            <planeGeometry args={isMobile ? SCALE__MOBILE :  SCALE}/>
            <meshBasicMaterial map={texture} transparent />
        </mesh>
    )
}

export default WattosChanceCubesLogo
