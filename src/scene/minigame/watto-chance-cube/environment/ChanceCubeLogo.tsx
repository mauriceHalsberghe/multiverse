import { useGLTF, useTexture } from '@react-three/drei'
import logo from '../../../../assets/watto_chance_cube.png'
import { SRGBColorSpace } from 'three'
import { useUIStore } from '../../../../store/useUIStore'

const MODEL_PATH = '/models/mos_espa/worktable.glb'

const POSITION: [number, number, number] = [0, 2, -12]
const ROTATION: [number, number, number] = [-0.95, 0, 0]

const POSITION_MOBILE: [number, number, number] = [0, 2, -10.5]

const SCALE : [number, number] = [19, 6]
const SCALE__MOBILE : [number, number] = [12.5, 4]

function ChanceCubeLogo() {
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

useGLTF.preload(MODEL_PATH)

export default ChanceCubeLogo
