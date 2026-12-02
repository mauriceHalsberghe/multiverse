import { useCallback, useEffect, useRef } from "react";
import { useGameStore } from "../../../store/useGameStore";
import * as THREE from 'three'
import ChanceCube from "./chance-cube/ChanceCube";
import WattoVoice from "./WattoVoice";
import WattoEasterEgg from "../../easter-eggs/WattoEasterEgg";
import DiceTray from "./environment/DiceTray";
import Workbench from "./environment/Workbench";
import Cogwheels from "../../props/Cogwheels";
import ChanceCubeLogo from "./environment/ChanceCubeLogo";
import { useDiceStore } from "../../../store/useDiceStore";
import Credits from "../../props/Credits";
import useDiceCamera from "../../camera/useDiceCamera";

const POSITION: [number, number, number] = [500, 0, 0]

function WattoChanceCube () {
    const trayRef = useRef<THREE.Group>(null)

    const closing = useDiceStore((state) => state.closing)
    const setClosing = useDiceStore((state) => state.setClosing)
    const setGameMode = useGameStore((s) => s.setGameMode)

    const gameMode = useGameStore((s) => s.gameMode)
    
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.code === "Escape") useDiceStore.getState().requestClose()
            }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    
    const handleClosed = useCallback(() => {
        useDiceStore.setState({ phase: "idle", showResult: false })
        setClosing(false)
        setGameMode("explore")
    }, [setClosing, setGameMode])

    useEffect(() => {
        console.log('gameMode', gameMode, 'tray', trayRef.current)
    }, [gameMode])

    useDiceCamera(gameMode === 'dice', trayRef, closing, handleClosed)

    return (
        <group position={POSITION}>
            <group ref={trayRef}>
                <DiceTray />
            </group>
            <ChanceCube />
            <Workbench />
            <ChanceCubeLogo />

            <WattoVoice />
            <WattoEasterEgg />

            < Credits />
            <Cogwheels />
        </group>
    )
}

export default WattoChanceCube;