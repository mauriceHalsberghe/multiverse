import { PIECE_LEVELS, type JunkPieceLevel } from "./pieceLevels";
import { usePieceModel } from "./usePieceModel";

type JunkPiecePreviewProps = {
    position: [number, number, number];
    level: JunkPieceLevel;
};

function JunkPiecePreview({ position, level }: JunkPiecePreviewProps) {
    const { radius } = PIECE_LEVELS[level - 1]
    const model = usePieceModel(level)

    return (
        <primitive
            object={model}
            position={position}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[radius, 1, radius]}
        />
    )
}

export default JunkPiecePreview;