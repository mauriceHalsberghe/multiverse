import { useEffect, useRef } from "react"
import { LANDMARKS } from "../utils/landmarks"
import { playerPosition, playerRotation } from "../utils/playerPosition"

// Half the width of the whole world, in world units
const WORLD_HALF_SIZE = 260
// Half the width of the part of the world visible in the minimap, in world units
const VIEW_HALF_SIZE = 100

// World coordinate -> percentage of the world layer (0% = west/north edge, 100% = east/south edge)
const toPercent = (value: number) => ((value + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100

function Minimap() {
    const worldRef = useRef<HTMLDivElement>(null)
    const playerRef = useRef<HTMLDivElement>(null)

    // The player stays in the centre. The world layer slides under it and the arrow rotates.
    // Both are written straight to the DOM every frame, so React never re-renders for them.
    useEffect(() => {
        let frame = 0

        const update = () => {
            const world = worldRef.current
            if (world) {
                // The world layer's top-left sits at the minimap centre, so shifting it back by the player's
                // position (as a % of the layer's own size) puts the player under the centre.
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
                {Object.entries(LANDMARKS).map(([id, landmark]) => (
                    <div
                        key={id}
                        className={`minimap__landmark minimap__landmark--${landmark.type}`}
                        style={{
                            left: `${toPercent(landmark.position[0])}%`,
                            top: `${toPercent(landmark.position[2])}%`,
                        }}
                        title={landmark.label}
                    />
                ))}
            </div>

            <div ref={playerRef} className="minimap__player" />
        </div>
    )
}

export default Minimap
