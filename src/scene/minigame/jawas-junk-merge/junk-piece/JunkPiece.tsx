import { BallCollider, RapierCollider, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { PIECE_LEVELS, type JunkPieceLevel } from "./pieceLevels";
import { readMerge, type MergeRequest } from "./mergeRules";
import { useRef } from "react";
import * as THREE from 'three'
import { useFrame } from "@react-three/fiber";
import { FRAME_CEILING_Y, FRAME_FLOOR_Y, FRAME_INNER_HALF_WIDTH, FRAME_WORLD_POSITION } from "../environment/frameBounds";
import { usePieceModel } from "./usePieceModel";
import { createHitSound } from "../../../../utils/createHitSound";

type JunkPieceProps = {
    id: number;
    position: [number, number, number];
    level: JunkPieceLevel;
    merged?: boolean;
    onMerge: (merge: MergeRequest) => void;
    onEscape: (id: number) => void;
};

const GROW_TIME = 0.15
const MAX_GROW_DELTA = 1 / 30
const MAX_SPEED = 25
const ESCAPE_MARGIN = 1

const LEVEL_1_PITCH = 1.6
const PITCH_STEP = 0.9
const PITCH_VARIATION = 0.05
const MIN_IMPACT = 3
const HIT_COOLDOWN_MS = 200

const playHitSound = createHitSound('/audio/jawa/metal.mp3')

function pitchForLevel(level: JunkPieceLevel) {
    const variation = 1 + (Math.random() * 2 - 1) * PITCH_VARIATION
    return LEVEL_1_PITCH * PITCH_STEP ** (level - 1) * variation
}

function JunkPiece({ id, position, level, merged = false, onMerge, onEscape }: JunkPieceProps) {

    const { radius } = PIECE_LEVELS[level - 1]
    const bodyRef = useRef<RapierRigidBody>(null)
    const meshRef = useRef<THREE.Mesh>(null)
    const colliderRef = useRef<RapierCollider>(null)
    const lastVelocity = useRef<{ x: number; y: number } | null>(null)
    const lastHitTime = useRef(-Infinity)

    const startScale = merged ? PIECE_LEVELS[level - 2].radius / radius : 1
    const scale = useRef(startScale)

    const model = usePieceModel(level)

    // The sudden change in velocity tells how hard the hit was, so rolling and settling stay silent
    const playImpact = () => {
        const velocity = bodyRef.current?.linvel()
        const before = lastVelocity.current
        if (!velocity || !before) return

        const impact = Math.hypot(velocity.x - before.x, velocity.y - before.y)
        const now = performance.now()
        if (impact < MIN_IMPACT || now - lastHitTime.current < HIT_COOLDOWN_MS) return

        lastHitTime.current = now
        playHitSound(pitchForLevel(level))
    }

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

            const { x: vx, y: vy } = body.linvel()
            lastVelocity.current = { x: vx, y: vy }
        }

        if (scale.current >= 1) return
        const dt = Math.min(delta, MAX_GROW_DELTA)
        scale.current = Math.min(1, scale.current + ((1 - startScale) * dt) / GROW_TIME)
        const currentRadius = radius * scale.current
        colliderRef.current?.setRadius(currentRadius)
        meshRef.current?.scale.set(currentRadius, 1, currentRadius)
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
                playImpact()
                const merge = readMerge(payload, id, level)
                if (merge) onMerge(merge)
            }}
        >

            <primitive
                ref={meshRef}
                object={model}
                scale={[radius * startScale, 1, radius * startScale]}
            />

            <BallCollider ref={colliderRef} args={[radius * startScale]} mass={radius} />
        </RigidBody>
    )
}

export default JunkPiece;
