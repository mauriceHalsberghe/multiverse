import { useRef } from 'react'
import * as THREE from 'three'
import { Physics, RapierRigidBody } from '@react-three/rapier'
import { useFrame } from '@react-three/fiber'
import Lighting from './Lighting'
import Landspeeder from './vehicle/Landspeeder'
import Desert from './world/Desert'
import { Suspense } from 'react'
import Homestead from './pois/homestead/Homestead'
import SarlaccPit from './pois/sarlacc-pit/SarlaccPit'
import R2Unit from './props/R2Unit'
import EscapePod from './props/EscapePod'
import { useGLTF } from '@react-three/drei'
import ShrubScatter from './props/ShrubScatter'
import Effects from './Effects'
import MosEspa from './pois/mos-espa/MosEspa'
import WattoChanceCube from './minigame/watto-chance-cube/WattoChanceCube'
import { useGameStore } from '../store/useGameStore'
import AsciiEasterEgg from './easter-eggs/AsciiEasterEgg'
import useFollowCamera from './camera/useFollowCamera'
import EngineSuika from './minigame/engine-suika/EngineSuika'
import JawaCamp from './pois/jawa-camp/JawaCamp'
import ObiWansHut from './pois/obi-wans-hut/ObiWansHut'
import JabbasPalace from './pois/jabbas-palace/JabbasPalace'
import MosEisley from './pois/mos-eisly/MosEisley'
import TieFighter from './props/TieFighter'

type ExperienceProps = {
    orbitControlsEnabled: boolean
    debugEnabled: boolean
}

function Experience({ orbitControlsEnabled, debugEnabled }: ExperienceProps) {

    const vehiclePosition = useRef(new THREE.Vector3(0, 2, 0))
    const { scene: groundScene } = useGLTF('/models/desert_floor_flat.glb')
    const playerBody = useRef<RapierRigidBody>(null!)
    const gameMode = useGameStore((state) => state.gameMode)
    const currentFov = useRef<number | null>(null)

    useFollowCamera(!orbitControlsEnabled && gameMode === 'explore', playerBody)

    useFrame((state) => {
        const camera = state.camera
        if (!(camera instanceof THREE.PerspectiveCamera)) return

        const fov = gameMode === 'suika' ? 20 : 50
        if (currentFov.current === fov) return

        camera.fov = fov
        camera.updateProjectionMatrix()
        currentFov.current = fov
    })

    return (
        <Suspense fallback={null}>
            <Physics debug={debugEnabled} timeStep='vary'>

                <group visible={gameMode !== 'dice'}>
                    
                    <Desert />
                    
                    <Landspeeder
                        body={playerBody}
                        vehiclePosition={vehiclePosition}
                    />

                    {/* POI's */}
                    <Homestead />
                    <SarlaccPit />
                    <MosEspa />
                    <MosEisley />
                    <JawaCamp />
                    <ObiWansHut />
                    <JabbasPalace />

                    {/* Small landmarks */}
                    <R2Unit />
                    <EscapePod />
                    <TieFighter />

                    <ShrubScatter vehiclePosition={vehiclePosition} ground={groundScene} />
                </group>

                {gameMode === 'dice' && <WattoChanceCube orbitControlsEnabled={orbitControlsEnabled} />}

                {gameMode === 'suika' && <EngineSuika orbitControlsEnabled={orbitControlsEnabled} debugEnabled={debugEnabled} />}
                
            </Physics>

            <Lighting
                target={vehiclePosition}
                diceMode={gameMode === 'dice'}
                debugEnabled={debugEnabled}
            />

            <Effects />

            {gameMode === 'explore' && <AsciiEasterEgg />}

        </Suspense>
    )
}

export default Experience
