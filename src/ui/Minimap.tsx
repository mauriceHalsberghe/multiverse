import { useEffect, useRef } from "react"
import { useUIStore } from "../store/useUIStore"
import { toPercent, WORLD_HALF_SIZE } from "../utils/mapProjection"
import { playerPosition, playerRotation } from "../utils/playerPosition"
import { useMapAvailable } from "../utils/useMapAvailable"
import MapImage from "./MapImage"
import MapLandmarks from "./MapLandmarks"

const VIEW_HALF_SIZE = 50

function Minimap() {
    const worldRef = useRef<HTMLDivElement>(null)
    const playerRef = useRef<HTMLDivElement>(null)
    const setMapOpen = useUIStore((state) => state.setMapOpen)
    const available = useMapAvailable()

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
        <div
            className="minimap"
            aria-hidden="true"
            onClick={available ? () => setMapOpen(true) : undefined}
        >
            <div
                ref={worldRef}
                className="minimap__world"
                style={{ width: `${(WORLD_HALF_SIZE / VIEW_HALF_SIZE) * 100}%` }}
            >
                <MapImage />
                <MapLandmarks />
            </div>

            <div ref={playerRef} className="minimap__player" />
        </div>
    )
}

export default Minimap
