import { useCallback, useEffect, useRef } from "react";
import * as THREE from 'three'
import Frame from "./environment/Frame";
import { FRAME_WORLD_POSITION, SPAWN_Y } from "./environment/frameBounds";
import SuikaPiece from "./suika-piece/SuikaPiece";
import useSuikaInput from "./useSuikaInput";
import { useSuikaStore } from "../../../store/useSuikaStore";
import { useGameStore } from "../../../store/useGameStore";
import useMinigameCamera from "../../camera/useMinigameCamera";
import SuikaPiecePreview from "./suika-piece/SuikaPiecePreview";
import useSuikaMouse from "./useSuikaMouse";
import GameOverLine from "./environment/GameOverLine";
import DropTube from "./environment/DropTube";
import Background from "./environment/Background";

const FRAME_CENTER_Y = 8.5
const CAMERA_VIEW_OFFSET = [0, FRAME_CENTER_Y, 60] as const
const CAMERA_LOOK_OFFSET = [0, FRAME_CENTER_Y, 0] as const

function EngineSuika({ orbitControlsEnabled, debugEnabled }: { orbitControlsEnabled: boolean; debugEnabled: boolean }) {
    const frameRef = useRef<THREE.Group>(null)
    const gameMode = useGameStore((s) => s.gameMode)
    const setGameMode = useGameStore((s) => s.setGameMode)

    const closing = useSuikaStore((s) => s.closing)
    const setClosing = useSuikaStore((s) => s.setClosing)
    const pieces = useSuikaStore((s) => s.pieces)
    const dropPiece = useSuikaStore((s) => s.dropPiece)
    const mergePieces = useSuikaStore((s) => s.mergePieces)

    const dropX = useSuikaStore((s) => s.dropX)
    const moveDrop = useSuikaStore((s) => s.moveDrop)
    const nextLevel = useSuikaStore((s) => s.nextLevel)

    const previewVisible = useSuikaStore((s) => s.previewVisible)

    useSuikaInput(gameMode === 'suika', dropPiece, (direction) => moveDrop(direction))
    useSuikaMouse(gameMode === 'suika', moveDrop)

    const handleClosed = useCallback(() => {
        setClosing(false)
        setGameMode('explore')
    }, [setClosing, setGameMode])

    const removePiece = useSuikaStore((s) => s.removePiece)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
                if (e.code === "Escape") useSuikaStore.getState().requestClose()
            }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    

    useMinigameCamera(
        gameMode === 'suika',
        frameRef,
        closing,
        handleClosed,
        CAMERA_VIEW_OFFSET,
        orbitControlsEnabled,
        CAMERA_LOOK_OFFSET,
    )

    return (
        <group position={FRAME_WORLD_POSITION}>
            <group ref={frameRef}>
                <Frame />
            </group>

            { previewVisible &&
                <SuikaPiecePreview position={[dropX, SPAWN_Y, 0]} level={nextLevel}/>
            }

            <DropTube position={[dropX, SPAWN_Y + 0.25, 0.1]} />

            <GameOverLine />
            <Background debugEnabled={debugEnabled} />

            {pieces.map(({ id, level, position, merged }) => (
                <SuikaPiece
                    key={id}
                    id={id}
                    position={position}
                    level={level}
                    merged={merged}
                    onMerge={mergePieces}
                    onEscape={removePiece} 
                />
            ))}
        </group>
    )
}

export default EngineSuika;