import { useEffect, useRef } from "react"
import { LANDMARKS, type Landmark } from "../utils/landmarks"
import { playerPosition, playerRotation } from "../utils/playerPosition"

const WORLD_HALF_SIZE = 260
const VIEW_HALF_SIZE = 80

const toPercent = (value: number) => ((value + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100

function Minimap() {
    const worldRef = useRef<HTMLDivElement>(null)
    const playerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        let frame = 0

        const update = () => {
            const world = worldRef.current
            if (world) {
                world.style.transform =
                    `translate(${-toPercent(playerPosition.x)}%, ${-toPercent(playerPosition.z)}%)`
            }

            const arrow = playerRef.current
            if (arrow) {
                arrow.style.transform = `translate(-50%, -50%) rotate(${-playerRotation.y}rad)`
            }

            frame = requestAnimationFrame(update)
        }

        frame = requestAnimationFrame(update)
        return () => cancelAnimationFrame(frame)
    }, [])

    return (
        <div className="minimap" aria-hidden="true">
            <div
                ref={worldRef}
                className="minimap__world"
                style={{ width: `${(WORLD_HALF_SIZE / VIEW_HALF_SIZE) * 100}%` }}
            >
                {Object.entries<Landmark>(LANDMARKS).map(([id, landmark]) => {
                    const [x, , z] = landmark.minimapPosition ?? landmark.position

                    return (
                    <div
                        key={id}
                        className={`minimap__landmark minimap__landmark--${landmark.type}`}
                        style={{
                            left: `${toPercent(x)}%`,
                            top: `${toPercent(z)}%`,
                        }}
                    >
                        {landmark.label}
                    </div>
                    )
                })}
            </div>

            <div ref={playerRef} className="minimap__player" />
        </div>
    )
}

export default Minimap
