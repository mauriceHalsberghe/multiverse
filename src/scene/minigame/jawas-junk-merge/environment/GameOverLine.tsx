    import { Line } from '@react-three/drei'
    import { CuboidCollider, RigidBody, useRapier, type IntersectionEnterPayload, type IntersectionExitPayload } from '@react-three/rapier'
    import { FRAME_INNER_HALF_WIDTH } from './frameBounds'
    import { useEffect, useRef } from 'react'
    import { useFrame } from '@react-three/fiber'
import { useJawasJunkMergeStore } from '../../../../store/useJawasJunkMergeStore'

    const LINE_Y = 10
    const GAME_OVER_DELAY_MS = 500

    function GameOverLine() {
        const { world } = useRapier()

        const phase = useJawasJunkMergeStore((s) => s.phase)
        const endGame = useJawasJunkMergeStore((s) => s.endGame)

        const inLine = useRef(new Map<number, { since: number; pieceId: number }>())

        useEffect(() => {
            const trackedPieces = inLine.current
            trackedPieces.clear()
            return () => {
                trackedPieces.clear()
            }
        }, [phase])

        const handleEnter = ({ other }: IntersectionEnterPayload) => {
            const body = other.rigidBody
            const handle = body?.handle
            const userData = body?.userData
            if (
                handle === undefined ||
                typeof userData !== 'object' ||
                userData === null ||
                !('pieceId' in userData) ||
                typeof userData.pieceId !== 'number' ||
                inLine.current.has(handle)
            ) return

            const isActivePiece = useJawasJunkMergeStore.getState().pieces.some((piece) => piece.id === userData.pieceId)
            if (!isActivePiece) return

            inLine.current.set(handle, { since: performance.now(), pieceId: userData.pieceId })
        }

        const handleExit = ({ other }: IntersectionExitPayload) => {
            const body = other.rigidBody
            const handle = body?.handle
            const userData = body?.userData
            if (handle === undefined || typeof userData !== 'object' || userData === null || !('pieceId' in userData)) return
            if (inLine.current.get(handle)?.pieceId === userData.pieceId) inLine.current.delete(handle)
        }
    
        useFrame(() => {
            const now = performance.now()

            inLine.current.forEach(({ since, pieceId }, handle) => {
                const body = world.getRigidBody(handle)

                if (
                    !body ||
                    body.userData === null ||
                    typeof body.userData !== 'object' ||
                    !('pieceId' in body.userData) ||
                    body.userData.pieceId !== pieceId ||
                    !useJawasJunkMergeStore.getState().pieces.some((piece) => piece.id === pieceId)
                ) {
                    inLine.current.delete(handle)
                    return
                }

                if (phase === 'playing' && now - since >= GAME_OVER_DELAY_MS && body.isSleeping()) {
                    endGame()
                    inLine.current.delete(handle)
                }
            })
        })

        return (
            <RigidBody type="fixed" colliders={false} position={[0, LINE_Y, 0]}>

                <CuboidCollider
                    position={[0, 0.2, 0]}
                    args={[FRAME_INNER_HALF_WIDTH, 0.2, 1]}
                    sensor
                    onIntersectionEnter={handleEnter}
                    onIntersectionExit={handleExit}
                />
                
                <Line
                    points={[
                        [-FRAME_INNER_HALF_WIDTH, 0, 0.2],
                        [FRAME_INNER_HALF_WIDTH, 0, 0.2],
                    ]}
                    color="darkorange"
                    lineWidth={4}
                />
            </RigidBody>
        )
    }

    export default GameOverLine
