import { BallCollider, RapierCollider, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { Cylinder } from "@react-three/drei";
import { PIECE_HEIGHT, PIECE_LEVELS, type SuikaPieceLevel } from "./pieceLevels";
import { readMerge, type MergeRequest } from "./mergeRules";
import { useRef } from "react";
import * as THREE from 'three'
import { useFrame } from "@react-three/fiber";
import { FRAME_CEILING_Y, FRAME_FLOOR_Y, FRAME_INNER_HALF_WIDTH, FRAME_WORLD_POSITION } from "../environment/frameBounds";

type SuikaPieceProps = {
    id: number;
    position: [number, number, number];
    level: SuikaPieceLevel;
    merged?: boolean;
    onMerge: (merge: MergeRequest) => void;
    onEscape: (id: number) => void;
};

const GROW_TIME = 0.15
const MAX_GROW_DELTA = 1 / 30
const MAX_SPEED = 25
const ESCAPE_MARGIN = 1

function SuikaPiece({ id, position, level, merged = false, onMerge, onEscape }: SuikaPieceProps) {

    const { radius, color } = PIECE_LEVELS[level - 1]
    const bodyRef = useRef<RapierRigidBody>(null)
    const meshRef = useRef<THREE.Mesh>(null)
    const colliderRef = useRef<RapierCollider>(null)

    const startScale = merged ? PIECE_LEVELS[level - 2].radius / radius : 1
    const scale = useRef(startScale)

    useFrame((_, delta) => {
        const body = bodyRef.current
        if (body) {
            const p = body.translation()
            const x = p.x - FRAME_WORLD_POSITION[0]
            const outOfBounds =
                !Number.isFinite(x) || !Number.isFinite(p.y) ||
                Math.abs(x) > FRAME_INNER_HALF_WIDTH + ESCAPE_MARGIN ||
                p.y < FRAME_FLOOR_Y - ESCAPE_MARGIN ||
                p.y > FRAME_CEILING_Y + ESCAPE_MARGIN
            if (outOfBounds) {
                onEscape(id)
                return
            }

            const v = body.linvel()
            const speed = Math.hypot(v.x, v.y)
            if (!Number.isFinite(speed)) {
                body.setLinvel({ x: 0, y: 0, z: 0 }, true)
            } else if (speed > MAX_SPEED) {
                const k = MAX_SPEED / speed
                body.setLinvel({ x: v.x * k, y: v.y * k, z: 0 }, true)
            }
        }

        if (scale.current >= 1) return
        const dt = Math.min(delta, MAX_GROW_DELTA)
        scale.current = Math.min(1, scale.current + ((1 - startScale) * dt) / GROW_TIME)
        colliderRef.current?.setRadius(radius * scale.current)
        meshRef.current?.scale.set(scale.current, 1, scale.current)
    })
    return (
        <RigidBody
            ref={bodyRef}
            colliders={false}
            position={position}
            rotation={[Math.PI / 2, 0, 0]}
            enabledTranslations={[true, true, false]}
            enabledRotations={[false, false, true]}
            userData={{ pieceId: id, pieceLevel: level }}
            onCollisionEnter={(payload) => {
                const merge = readMerge(payload, id, level)
                if (merge) onMerge(merge)
            }}
        >
            <Cylinder ref={meshRef} args={[radius, radius, PIECE_HEIGHT, 16]} scale={[startScale, 1, startScale]}>
                <meshStandardMaterial color={color} />
            </Cylinder>

            <BallCollider ref={colliderRef} args={[radius * startScale]} mass={radius} />
        </RigidBody>
    )
}

export default SuikaPiece;
