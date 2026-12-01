const SOUND_URL = '/audio/watto/wood.mp3'
const THROTTLE_MS = 50

let ctx: AudioContext | null = null
let buffer: AudioBuffer | null = null
let lastHit = 0

function getContext() {
    if (!ctx) ctx = new AudioContext()
    return ctx
}

async function loadBuffer() {
    try {
        const res = await fetch(SOUND_URL)
        const data = await res.arrayBuffer()
        buffer = await getContext().decodeAudioData(data)
    } catch (err) {
        console.error('Failed to load hit sound', err)
    }
}

export function unlockAudio() {
    const c = getContext()
    if (c.state === 'suspended') c.resume()
    if (!buffer) loadBuffer()
}

if (typeof window !== 'undefined') {
    const events = ['pointerdown', 'keydown', 'touchstart'] as const
    const onGesture = () => {
        unlockAudio()
        events.forEach(e => window.removeEventListener(e, onGesture))
    }
    events.forEach(e => window.addEventListener(e, onGesture, { passive: true }))
}

export function playHitSound() {
    const now = performance.now()
    if (!ctx || !buffer || ctx.state !== 'running' || now - lastHit < THROTTLE_MS) return
    lastHit = now

    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.playbackRate.value = 1 + Math.random() * 0.5
    src.connect(ctx.destination)
    src.start()
}