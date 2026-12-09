import { PIECE_LEVELS, type SuikaPieceLevel } from "./pieceLevels";
import { usePieceModel } from "./usePieceModel";

type SuikaPiecePreviewProps = {
    position: [number, number, number];
    level: SuikaPieceLevel;
};

function SuikaPiecePreview({ position, level }: SuikaPiecePreviewProps) {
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

export default SuikaPiecePreview;