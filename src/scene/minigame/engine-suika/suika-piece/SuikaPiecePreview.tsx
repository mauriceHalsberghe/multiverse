import { Cylinder } from "@react-three/drei";
import { PIECE_HEIGHT, PIECE_LEVELS, type SuikaPieceLevel } from "./pieceLevels";

type SuikaPieceProps = {
    position: [number, number, number];
    level: SuikaPieceLevel;
};

function SuikaPiecePreview({ position, level }: SuikaPieceProps) {

    const { radius, color } = PIECE_LEVELS[level - 1]

    return (
        <Cylinder 
            position={position} 
            args={[radius, radius, PIECE_HEIGHT, 16]}
            rotation={[Math.PI / 2, 0, 0]}
        >
            <meshStandardMaterial color={color} />
        </Cylinder>
    )
}

export default SuikaPiecePreview;
