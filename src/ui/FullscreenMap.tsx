import { useEffect, useRef } from "react"
import { useGameStore } from "../store/useGameStore"
import { useStoryStore } from "../store/useStoryStore"
import { useTransitionStore } from "../store/useTransitionStore"
import { useUIStore } from "../store/useUIStore"
import { toPercent } from "../utils/mapProjection"
import { playerPosition, playerRotation } from "../utils/playerPosition"
import MapLandmarks from "./MapLandmarks"

function MapView({ onClose }: { onClose: () => void }) {
    const playerRef = useRef<HTMLDivElement>(null)

    // The speeder stands still while the map is open, so placing the arrow once is enough
    useEffect(() => {
        const arrow = playerRef.current
        if (!arrow) return

        arrow.style.left = `${toPercent(playerPosition.x)}%`
        arrow.style.top = `${toPercent(playerPosition.z)}%`
        arrow.style.transform = `translate(-50%, -50%) rotate(${-playerRotation.y}rad)`
    }, [])

    return (
        <section className="fullscreen-map" aria-label="Map">
            <div className="fullscreen-map__panel">
                <div className="minimap__world fullscreen-map__world">
                    <MapLandmarks />
                    <div ref={playerRef} className="minimap__player" />
                </div>

                <button className="button fullscreen-map__close" type="button" aria-label="Close map" onClick={onClose}>
                    ✖
                </button>
            </div>
        </section>
    )
}

// Large map as high as the screen, opened with M or with the button on mobile.
// Only usable while driving around: not in a minigame, a dialogue, the finale or a transition.
function FullscreenMap() {
    const isMobile = useUIStore((state) => state.isMobile)
    const mapOpen = useUIStore((state) => state.mapOpen)
    const setMapOpen = useUIStore((state) => state.setMapOpen)

    const exploring = useGameStore((state) =>
        state.started && !state.controlsOpen && state.gameMode === 'explore' && state.playerState === 'alive'
    )
    const inStoryScene = useStoryStore((state) => state.activeDialogue !== null || state.finalePlaying)
    const transitionActive = useTransitionStore((state) => state.active)
    const available = exploring && !inStoryScene && !transitionActive

    useEffect(() => {
        if (!available) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return

            // key instead of code, because the M is in a different place on AZERTY
            if (event.key.toLowerCase() === 'm') {
                setMapOpen(!useUIStore.getState().mapOpen)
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
