const THROTTLE_MS = 50

let ctx: AudioContext | null = null

function getContext() {
    if (!ctx) ctx = new AudioContext()
    return ctx
}

function onFirstGesture(callback: () => void) {
    const events = ['pointerdown', 'keydown', 'touchstart'] as const
    const onGesture = () => {
        events.forEach(e => window.removeEventListener(e, onGesture))
        callback()
    }
    events.forEach(e => window.addEventListener(e, onGesture, { passive: true }))
}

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

    return (playbackRate = 1 + Math.random() * 0.5, volume = 1) => {
        const now = performance.now()
        if (!ctx || !buffer || ctx.state !== 'running' || now - lastHit < THROTTLE_MS) return
        lastHit = now

        const src = ctx.createBufferSource()
        src.buffer = buffer
        src.playbackRate.value = playbackRate

        const gain = ctx.createGain()
        gain.gain.value = volume
        src.connect(gain).connect(ctx.destination)
        src.start()
    }
}
