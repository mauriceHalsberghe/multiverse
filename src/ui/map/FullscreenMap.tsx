import { useEffect, useRef, useState } from "react"
import MapImage from "./MapImage"
import MapInfo from "./MapInfo"
import MapLandmarks from "./MapLandmarks"
import type { LandmarkId } from "../../utils/map/landmarks"
import { toPercent } from "../../utils/map/mapProjection"
import { playerPosition, playerRotation } from "../../utils/player/playerPosition"
import { useUIStore } from "../../store/useUIStore"
import { useMapAvailable } from "../../utils/map/useMapAvailable"

function MapView({ onClose }: { onClose: () => void }) {
    const playerRef = useRef<HTMLDivElement>(null)
    const [selectedId, setSelectedId] = useState<LandmarkId | null>(null)

    useEffect(() => {
        const arrow = playerRef.current
        if (!arrow) return

        arrow.style.left = `${toPercent(playerPosition.x)}%`
        arrow.style.top = `${toPercent(playerPosition.z)}%`
        arrow.style.transform = `translate(-50%, -50%) rotate(${-playerRotation.y}rad)`
    }, [])

    return (
        <section
            className="fullscreen-map"
            aria-label="Map"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div className="fullscreen-map__panel">
                <div className="minimap__world fullscreen-map__world">
                    <MapImage />
                    <MapLandmarks selectedId={selectedId} onSelect={setSelectedId} />
                    <div ref={playerRef} className="minimap__player" />
                </div>

                <button className="button fullscreen-map__close" type="button" aria-label="Close map" onClick={onClose}>
                    ✖
                </button>
            </div>

            <MapInfo landmarkId={selectedId} onClose={() => setSelectedId(null)} />
        </section>
    )
}

function FullscreenMap() {
    const isMobile = useUIStore((state) => state.isMobile)
    const mapOpen = useUIStore((state) => state.mapOpen)
    const setMapOpen = useUIStore((state) => state.setMapOpen)

    const available = useMapAvailable()

    useEffect(() => {
        if (!available) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return

            const { mapOpen, menuOpen } = useUIStore.getState()
            if (menuOpen) return

            if (event.key.toLowerCase() === 'm') {
                setMapOpen(!mapOpen)
            } else if (event.key === 'Escape') {
                setMapOpen(false)
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown)
            setMapOpen(false)
        }
    }, [available, setMapOpen])

    return (
        <>
            {isMobile && !mapOpen &&
                <button
                    className="map-button"
                    type="button"
                    aria-label="Open map"
                    disabled={!available}
                    onClick={() => setMapOpen(true)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4zM9 4v13.5M15 6.5V20" />
                    </svg>
                </button>
            }

            {available && mapOpen && <MapView onClose={() => setMapOpen(false)} />}
        </>
    )
}

export default FullscreenMap
