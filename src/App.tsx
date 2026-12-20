import { useEffect, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { KeyboardControls, OrbitControls, useProgress } from '@react-three/drei'
import Experience from './scene/Experience'
import JoyStick from './ui/JoyStick'
import { useIsMobile } from './utils/useIsMobile'
import { useGameStore } from './store/useGameStore'
import Transition from './ui/Transition'
import { useDiceStore } from './store/useDiceStore'
import ChanceCubeUI from './ui/ChanceCubeUI'
import { Perf } from 'r3f-perf'
import DebugUI from './ui/DebugUI'
import Loader from './ui/Loader'
import StartScreen from './ui/StartScreen'
import ControlsOverlay from './ui/ControlsOverlay'
import EngineSuikaUI from './ui/EngineSuikaUI'
import { useInteractKey } from './utils/useInteractKey'
import InventoryHUD from './ui/InventoryHUD'
import ItemToast from './ui/ItemToast'
import Minimap from './ui/Minimap'
import DialogueCard from './ui/DialogueCard'
import ObjectiveHUD from './ui/ObjectiveHUD'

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
    const closing = useDiceStore((state) => state.closing)
    const orbitTarget: [number, number, number] = gameMode === 'suika'
        ? [400, 1, 0]
        : gameMode === 'dice'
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


            {gameMode === 'dice' && !closing &&
                <ChanceCubeUI />
            }
            {gameMode === 'suika' && !closing &&
                <EngineSuikaUI />
            }
            <Transition />

            {started && (gameMode === 'explore' || (gameMode === 'dice' && !closing)) &&
                <ObjectiveHUD />
            }
            {started && gameMode === 'explore' &&
                <InventoryHUD />
            }
            {/* Every game mode, so items won in a minigame are announced right away */}
            {started &&
                <ItemToast />
            }

            {started && gameMode === 'explore' && !isMobile &&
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
