import { useCallback, useEffect, useRef } from "react";
import { useGameStore } from "../../../store/useGameStore";
import * as THREE from 'three'
import ChanceCube from "./chance-cube/ChanceCube";
import WattoVoice from "./WattoVoice";
import WattoEasterEgg from "../../easter-eggs/WattoEasterEgg";
import DiceTray from "./environment/DiceTray";
import Workbench from "./environment/Workbench";
import Cogwheels from "./environment/Cogwheels";
import WattosChanceCubesLogo from "./environment/WattosChanceCubesLogo";
import { useWattosChanceCubesStore } from "../../../store/useWattosChanceCubesStore";
import Credits from "./environment/Credits";
import useMinigameCamera from "../../camera/useMinigameCamera";

const POSITION: [number, number, number] = [500, 0, 0]
const CAMERA_VIEW_OFFSET = [0, 20, 14] as const

function WattosChanceCubes ({ orbitControlsEnabled }: { orbitControlsEnabled: boolean }) {
    const trayRef = useRef<THREE.Group>(null)

    const closing = useWattosChanceCubesStore((state) => state.closing)
    const setClosing = useWattosChanceCubesStore((state) => state.setClosing)
    const setGameMode = useGameStore((s) => s.setGameMode)

    const gameMode = useGameStore((s) => s.gameMode)
    
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
                if (e.code === "Escape") useWattosChanceCubesStore.getState().requestClose()
            }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    
    const handleClosed = useCallback(() => {
        useWattosChanceCubesStore.setState({ phase: "idle", showResult: false })
        setClosing(false)
        setGameMode("explore")
    }, [setClosing, setGameMode])

    useMinigameCamera(
        gameMode === 'wattos-chance-cubes',
        trayRef,
        closing,
        handleClosed,
        CAMERA_VIEW_OFFSET,
        orbitControlsEnabled,
    )

    return (
        <group position={POSITION}>
            <group ref={trayRef}>
                <DiceTray />
            </group>
            <ChanceCube />
            <Workbench />
            <WattosChanceCubesLogo />

            <WattoVoice />
            <WattoEasterEgg />

            < Credits />
            <Cogwheels />
        </group>
    )
}

export default WattosChanceCubes;