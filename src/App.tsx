import { useEffect, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { KeyboardControls, OrbitControls, useProgress } from '@react-three/drei'
import Experience from './scene/Experience'
import JoyStick from './ui/JoyStick'
import { useIsMobile } from './utils/useIsMobile'
import { useGameStore } from './store/useGameStore'
import { useWattosChanceCubesStore } from './store/useWattosChanceCubesStore'
import { useJawasJunkMergeStore } from './store/useJawasJunkMergeStore'
import { Perf } from 'r3f-perf'
import DebugUI from './ui/DebugUI'
import { useStoryStore } from './store/useStoryStore'
import StartScreen from './ui/screens/StartScreen'
import ControlsOverlay from './ui/screens/ControlsOverlay'
import Menu from './ui/screens/Menu'
import TrophyPopup from './ui/screens/TrophyPopup'
import Loader from './ui/screens/Loader'
import WattosChanceCubesUI from './ui/minigame/WattosChanceCubesUI'
import JawasJunkMergeUI from './ui/minigame/JawasJunkMergeUI'
import Transition from './ui/screens/Transition'
import FullscreenMap from './ui/map/FullscreenMap'
import ObjectiveHUD from './ui/story/ObjectiveHUD'
import InventoryHUD from './ui/story/InventoryHUD'
import ItemToast from './ui/story/ItemToast'
import Minimap from './ui/map/Minimap'
import DialogueCard from './ui/story/DialogueCard'
import { useInteractKey } from './utils/interaction/useInteractKey'
import { useBlockShortcuts } from './utils/interaction/useBlockShortcuts'


function ReadySignal({ onReady }: { onReady: () => void }) {
    const frames = useRef(0)
    useFrame(() => {
        frames.current++
        if (frames.current === 3) onReady()
    })
    return null
}

function App() {
    useInteractKey()
    useBlockShortcuts()
    const [orbitControlsEnabled, setOrbitControlsEnabled] = useState(false)
    const [hitBoxEnabled, seHitBoxEnabled] = useState(false)
    const debugEnabled = import.meta.env.DEV && import.meta.env.VITE_DEBUG === 'true'

    const { progress } = useProgress()
    const [sceneReady, setSceneReady] = useState(false)
    const [loaderFinished, setLoaderFinished] = useState(false)
    const [loaderGone, setLoaderGone] = useState(false)

    const loaded = progress === 100 && sceneReady

    useEffect(() => {
        if (!loaded) return

        const timeout = window.setTimeout(() => {
            setLoaderFinished(true)
        }, 1000)

        return () => window.clearTimeout(timeout)
    }, [loaded])

    const started = useGameStore((state) => state.started)
    
    const isMobile = useIsMobile();
    const gameMode = useGameStore((state) => state.gameMode)
    const closing = useWattosChanceCubesStore((state) => state.closing)
    const jawasClosing = useJawasJunkMergeStore((state) => state.closing)
    const finalePlaying = useStoryStore((state) => state.finalePlaying)
    const showObjective = (gameMode === 'explore' && !finalePlaying)
        || (gameMode === 'wattos-chance-cubes' && !closing)
        || (gameMode === 'jawas-junk-merge' && !jawasClosing)
    const orbitTarget: [number, number, number] = gameMode === 'jawas-junk-merge'
        ? [400, 1, 0]
        : gameMode === 'wattos-chance-cubes'
            ? [500, 0, -0.5]
            : [0, 1, 0]

    return (
        <div className="app">

            {!loaderGone && (
                <Loader
                    progress={progress}
                    hidden={loaderFinished}
                    onHidden={() => setLoaderGone(true)}
                />
            )}

            <StartScreen ready={loaded} />

            <ControlsOverlay />
            
            <KeyboardControls
                map={[
                    { name: 'forward', keys: ['ArrowUp', 'KeyW', 'w', 'W'] },
                    { name: 'back', keys: ['ArrowDown', 'KeyS', 's', 'S'] },
                    { name: 'left', keys: ['ArrowLeft', 'KeyA', 'a', 'A'] },
                    { name: 'right', keys: ['ArrowRight', 'KeyD', 'd', 'D'] },
                    { name: 'boost', keys: ['ShiftLeft', 'ShiftRight', 'Shift'] },
                ]}
            >
                <Canvas shadows camera={{ fov: 50, position: [0, 6, 10] }}>
                    {debugEnabled && <Perf position="top-right" />}
                    {debugEnabled && orbitControlsEnabled && (
                        <OrbitControls makeDefault target={orbitTarget} />
                    )}
                    <ReadySignal onReady={() => setSceneReady(true)} />

                    <Experience
                        orbitControlsEnabled={orbitControlsEnabled}
                        debugEnabled={debugEnabled && hitBoxEnabled}
                    />

                </Canvas>
            </KeyboardControls>

            {isMobile && gameMode == 'explore' && started &&
                <JoyStick />
            }


            {gameMode === 'wattos-chance-cubes' && !closing &&
                <WattosChanceCubesUI />
            }
            {gameMode === 'jawas-junk-merge' && !jawasClosing &&
                <JawasJunkMergeUI />
            }

            <Transition />

            {started && gameMode === 'explore' && !finalePlaying &&
                <FullscreenMap />
            }

            {started && gameMode === 'explore' && !finalePlaying &&
                <Menu />
            }

            {started && showObjective &&
                <ObjectiveHUD />
            }
            {started && !finalePlaying && (gameMode === 'explore' || (gameMode === 'jawas-junk-merge' && !jawasClosing)) &&
                <InventoryHUD />
            }

            {started &&
                <ItemToast />
            }

            {started &&
                <TrophyPopup />
            }

            {started && gameMode === 'explore' && !finalePlaying && !isMobile &&
                <Minimap />
            }
            {started && gameMode === 'explore' &&
                <DialogueCard />
            }


            {debugEnabled && (
                <DebugUI
                    orbitControlsEnabled={orbitControlsEnabled}
                    onToggleOrbit={() => setOrbitControlsEnabled((value) => !value)}
                    hitBoxEnabled={hitBoxEnabled}
                    onToggleHitBox={() => seHitBoxEnabled((value) => !value)}
                />
            )}

            
        </div>
    )
}

export default App
