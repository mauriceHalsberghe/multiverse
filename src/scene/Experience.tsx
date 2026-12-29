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
import WattosChanceCubes from './minigame/wattos-chance-cubes/WattosChanceCubes'
import { useGameStore } from '../store/useGameStore'
import { useStoryStore } from '../store/useStoryStore'
import AsciiEasterEgg from './easter-eggs/AsciiEasterEgg'
import useFollowCamera from './camera/useFollowCamera'
import JawasJunkMerge from './minigame/jawas-junk-merge/JawasJunkMerge'
import { CAMERA_DISTANCE, CAMERA_MIN_FOV, FRAME_OUTER_HALF_WIDTH } from './minigame/jawas-junk-merge/environment/frameBounds'
import JawaCamp from './pois/jawa-camp/JawaCamp'
import ObiWansHut from './pois/obi-wans-hut/ObiWansHut'
import JabbasPalace from './pois/jabbas-palace/JabbasPalace'
import MosEisley from './pois/mos-eisley/MosEisley'
import TieFighter from './props/TieFighter'

type ExperienceProps = {
    orbitControlsEnabled: boolean
    debugEnabled: boolean
}

// Widens the view on narrow (portrait) screens so the whole frame stays visible
function getJunkMergeFov(aspect: number) {
    const fovToFitWidth = 2 * Math.atan(FRAME_OUTER_HALF_WIDTH / CAMERA_DISTANCE / aspect)
    return Math.max(CAMERA_MIN_FOV, THREE.MathUtils.radToDeg(fovToFitWidth))
}

function Experience({ orbitControlsEnabled, debugEnabled }: ExperienceProps) {

    const vehiclePosition = useRef(new THREE.Vector3(0, 2, 0))
    const { scene: groundScene } = useGLTF('/models/desert_floor_flat.glb')
    const playerBody = useRef<RapierRigidBody>(null!)
    const gameMode = useGameStore((state) => state.gameMode)
    const currentFov = useRef<number | null>(null)

    // The Falcon controls the camera during the finale
    const finalePlaying = useStoryStore((state) => state.finalePlaying)

    useFollowCamera(!orbitControlsEnabled && gameMode === 'explore' && !finalePlaying, playerBody)

    useFrame((state) => {
        const camera = state.camera
        if (!(camera instanceof THREE.PerspectiveCamera)) return

        const fov = gameMode === 'jawas-junk-merge' ? getJunkMergeFov(state.size.width / state.size.height) : 50
        if (currentFov.current === fov) return

        camera.fov = fov
        camera.updateProjectionMatrix()
        currentFov.current = fov
    })

    return (
        <>
        <Suspense fallback={null}>
            <Physics debug={debugEnabled} timeStep='vary'>

                <group visible={gameMode !== 'wattos-chance-cubes'}>
                    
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

                {gameMode === 'wattos-chance-cubes' && <WattosChanceCubes orbitControlsEnabled={orbitControlsEnabled} />}

                {gameMode === 'jawas-junk-merge' && <JawasJunkMerge orbitControlsEnabled={orbitControlsEnabled} debugEnabled={debugEnabled} />}
                
            </Physics>

            <Lighting
                target={vehiclePosition}
                chanceCubesMode={gameMode === 'wattos-chance-cubes'}
                debugEnabled={debugEnabled}
            />

            {gameMode === 'explore' && <AsciiEasterEgg />}

        </Suspense>

        {/* Keep outside Suspense: when a minigame suspends to load its models, React runs the
            layout effect cleanups inside the boundary, which permanently empties the EffectGroup passes */}
        <Effects />
        </>
    )
}

export default Experience
