    import { Line } from '@react-three/drei'
    import { CuboidCollider, RigidBody, useRapier, type IntersectionEnterPayload, type IntersectionExitPayload } from '@react-three/rapier'
    import { FRAME_INNER_HALF_WIDTH } from './frameBounds'
    import { useEffect, useRef } from 'react'
    import { useFrame } from '@react-three/fiber'
import { useSuikaStore } from '../../../../store/useSuikaStore'

    const LINE_Y = 10
    const GAME_OVER_DELAY_MS = 500

    function GameOverLine() {
        const { world } = useRapier()

        const phase = useSuikaStore((s) => s.phase)
        const endGame = useSuikaStore((s) => s.endGame)

        const inLine = useRef(new Map<number, number>())

        const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

        useEffect(() => {
            const active = timers.current
            return () => {
                active.forEach((t) => clearTimeout(t))
                active.clear()
            }
        }, [phase])

        const handleEnter = ({ other }: IntersectionEnterPayload) => {
            const handle = other.rigidBody?.handle
            if (handle === undefined || inLine.current.has(handle)) return
            inLine.current.set(handle, performance.now())
        }

        const handleExit = ({ other }: IntersectionExitPayload) => {
            const handle = other.rigidBody?.handle
            if (handle === undefined) return
            inLine.current.delete(handle)
        }
    
        useFrame(() => {
            const now = performance.now()

            inLine.current.forEach((since, handle) => {
                const body = world.getRigidBody(handle)

                if (!body) {
                    inLine.current.delete(handle)
                    return
                }

                if (now - since >= GAME_OVER_DELAY_MS && body.isSleeping()) {
                    endGame()
                    inLine.current.delete(handle)
                }
            })
        })

        return (
            <RigidBody type="fixed" colliders={false} position={[0, LINE_Y, 0]}>

                <CuboidCollider
                    position={[0, 0.05, 0]}
                    args={[FRAME_INNER_HALF_WIDTH, 0.05, 1]}
                    sensor
                    onIntersectionEnter={handleEnter}
                    onIntersectionExit={handleExit}
                />
                
                <Line
                    points={[
                        [-FRAME_INNER_HALF_WIDTH, 0, 0.2],
                        [FRAME_INNER_HALF_WIDTH, 0, 0.2],
                    ]}
                    color="hotpink"
                    lineWidth={4}
                />
            </RigidBody>
        )
    }

    export default GameOverLine
