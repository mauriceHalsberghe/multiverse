import { useCallback, useEffect, useRef } from "react";
import * as THREE from 'three'
import { Html } from "@react-three/drei";
import Frame from "./environment/Frame";
import { CAMERA_DISTANCE, FRAME_WORLD_POSITION, SPAWN_Y } from "./environment/frameBounds";
import JunkPiece from "./junk-piece/JunkPiece";
import useJawasJunkMergeInput from "./useJawasJunkMergeInput";
import { selectTutorialOpen, useJawasJunkMergeStore } from "../../../store/useJawasJunkMergeStore";
import { useGameStore } from "../../../store/useGameStore";
import useMinigameCamera from "../../camera/useMinigameCamera";
import JunkPiecePreview from "./junk-piece/JunkPiecePreview";
import useJawasJunkMergePointer from "./useJawasJunkMergePointer";
import GameOverLine from "./environment/GameOverLine";
import DropTube from "./environment/DropTube";
import Background from "./environment/Background";

const FRAME_CENTER_Y = 8.5
const CAMERA_VIEW_OFFSET = [0, FRAME_CENTER_Y, CAMERA_DISTANCE] as const
const CAMERA_LOOK_OFFSET = [0, FRAME_CENTER_Y, 0] as const

function MergeScorePopup({ id, points, position }: { id: number; points: number; position: [number, number, number] }) {
    const removeScorePopup = useJawasJunkMergeStore((s) => s.removeScorePopup)

    useEffect(() => {
        const timer = window.setTimeout(() => removeScorePopup(id), 900)
        return () => window.clearTimeout(timer)
    }, [id, removeScorePopup])

    return (
        <Html position={position} center distanceFactor={20} zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
            <div className={`jawas-junk-merge-score-popup ${points === 100 && 'jawas-junk-merge-score-popup--max'}`} role="status">+{points}</div>
        </Html>
    )
}

function JawasJunkMerge({ orbitControlsEnabled, debugEnabled }: { orbitControlsEnabled: boolean; debugEnabled: boolean }) {
    const frameRef = useRef<THREE.Group>(null)
    const gameMode = useGameStore((s) => s.gameMode)
    const setGameMode = useGameStore((s) => s.setGameMode)

    const closing = useJawasJunkMergeStore((s) => s.closing)
    const setClosing = useJawasJunkMergeStore((s) => s.setClosing)
    const pieces = useJawasJunkMergeStore((s) => s.pieces)
    const scorePopups = useJawasJunkMergeStore((s) => s.scorePopups)
    const dropPiece = useJawasJunkMergeStore((s) => s.dropPiece)
    const mergePieces = useJawasJunkMergeStore((s) => s.mergePieces)

    const dropX = useJawasJunkMergeStore((s) => s.dropX)
    const moveDrop = useJawasJunkMergeStore((s) => s.moveDrop)
    const nextLevel = useJawasJunkMergeStore((s) => s.nextLevel)

    const previewVisible = useJawasJunkMergeStore((s) => s.previewVisible)

    const tutorialOpen = useJawasJunkMergeStore(selectTutorialOpen)
    const inputEnabled = gameMode === 'jawas-junk-merge' && !tutorialOpen

    useJawasJunkMergeInput(inputEnabled, dropPiece, (direction) => moveDrop(direction))
    useJawasJunkMergePointer(inputEnabled, moveDrop, dropPiece)

    const handleClosed = useCallback(() => {
        setClosing(false)
        setGameMode('explore')
    }, [setClosing, setGameMode])

    const removePiece = useJawasJunkMergeStore((s) => s.removePiece)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
                if (e.code === "Escape") useJawasJunkMergeStore.getState().requestClose()
            }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    

    useMinigameCamera(
        gameMode === 'jawas-junk-merge',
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
                <JunkPiecePreview position={[dropX, SPAWN_Y, 0]} level={nextLevel}/>
            }

            <DropTube position={[dropX, SPAWN_Y + 0.25, 0.1]} />

            <GameOverLine />
            <Background debugEnabled={debugEnabled} />

            {scorePopups.map((popup) => (
                <MergeScorePopup key={popup.id} {...popup} />
            ))}

            {pieces.map(({ id, level, position, merged }) => (
                <JunkPiece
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

export default JawasJunkMerge;