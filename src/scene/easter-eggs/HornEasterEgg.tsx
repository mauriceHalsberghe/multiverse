import { useEffect } from "react"
import { useGameStore } from "../../store/useGameStore"
import { useTransitionStore } from "../../store/useTransitionStore"
import { useTrophyStore } from "../../store/useTrophyStore"
import { useUIStore } from "../../store/useUIStore"

const AUDIO_PATH = "/audio/effects/car_horn.mp3"
const HORN_VOLUME = 1
const RELEASE_TIME = 0.05

const LOOP_START = 0.12
const LOOP_END = 0.418957

type Honk = {
    source: AudioBufferSourceNode
    gain: GainNode
}

function canHonk() {
    const { started, controlsOpen } = useGameStore.getState()
    const { mapOpen, menuOpen } = useUIStore.getState()
    return started && !controlsOpen && !mapOpen && !menuOpen && !useTransitionStore.getState().active
}

function HornEasterEgg() {
    useEffect(() => {
        const context = new AudioContext()
        let buffer: AudioBuffer | null = null
        let honk: Honk | null = null
        let cancelled = false

        const loadHorn = async () => {
            try {
                const response = await fetch(AUDIO_PATH)
                const data = await response.arrayBuffer()
                if (cancelled) return
                buffer = await context.decodeAudioData(data)
            } catch (error) {
                if (!cancelled) console.error("sound failed to load", AUDIO_PATH, error)
            }
        }
        loadHorn()

        const startHonk = () => {
            if (!buffer || honk) return
            if (context.state === "suspended") context.resume().catch(() => {})

            const source = context.createBufferSource()
            source.buffer = buffer
            source.loop = true
            source.loopStart = LOOP_START
            source.loopEnd = LOOP_END

            const gain = context.createGain()
            gain.gain.value = HORN_VOLUME
            source.connect(gain).connect(context.destination)
            source.start()

            honk = { source, gain }
            useTrophyStore.getState().setHonkedHorn()
        }

        const stopHonk = () => {
            if (!honk) return
            const { source, gain } = honk
            honk = null

            const now = context.currentTime
            gain.gain.setValueAtTime(HORN_VOLUME, now)
            gain.gain.linearRampToValueAtTime(0, now + RELEASE_TIME)
            source.stop(now + RELEASE_TIME)
        }

        const stopIfBlocked = () => {
            if (!canHonk()) stopHonk()
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code !== "KeyH" || event.repeat) return
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (canHonk()) startHonk()
        }

        const onKeyUp = (event: KeyboardEvent) => {
            if (event.code === "KeyH") stopHonk()
        }

        window.addEventListener("keydown", onKeyDown)
        window.addEventListener("keyup", onKeyUp)
        window.addEventListener("blur", stopHonk)
        const unsubscribers = [
            useGameStore.subscribe(stopIfBlocked),
            useUIStore.subscribe(stopIfBlocked),
            useTransitionStore.subscribe(stopIfBlocked),
        ]

        return () => {
            cancelled = true
            window.removeEventListener("keydown", onKeyDown)
            window.removeEventListener("keyup", onKeyUp)
            window.removeEventListener("blur", stopHonk)
            unsubscribers.forEach((unsubscribe) => unsubscribe())
            context.close().catch(() => {})
        }
    }, [])

    return null
}

export default HornEasterEgg
