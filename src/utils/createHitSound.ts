const THROTTLE_MS = 50

let ctx: AudioContext | null = null

function getContext() {
    if (!ctx) ctx = new AudioContext()
    return ctx
}

// Browsers only allow audio after a user gesture, so loading waits for the first one
function onFirstGesture(callback: () => void) {
    const events = ['pointerdown', 'keydown', 'touchstart'] as const
    const onGesture = () => {
        events.forEach(e => window.removeEventListener(e, onGesture))
        callback()
    }
    events.forEach(e => window.addEventListener(e, onGesture, { passive: true }))
}

/** Returns a function that plays the sound, throttled per sound. Pitch is random unless a playback rate is given. */
export function createHitSound(url: string) {
    let buffer: AudioBuffer | null = null
    let lastHit = 0

    onFirstGesture(async () => {
        const context = getContext()
        if (context.state === 'suspended') context.resume()
        try {
            const res = await fetch(url)
            buffer = await context.decodeAudioData(await res.arrayBuffer())
        } catch (err) {
            console.error(`Failed to load hit sound ${url}`, err)
        }
    })

    return (playbackRate = 1 + Math.random() * 0.5) => {
        const now = performance.now()
        if (!ctx || !buffer || ctx.state !== 'running' || now - lastHit < THROTTLE_MS) return
        lastHit = now

        const src = ctx.createBufferSource()
        src.buffer = buffer
        src.playbackRate.value = playbackRate
        src.connect(ctx.destination)
        src.start()
    }
}
