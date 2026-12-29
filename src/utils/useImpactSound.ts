import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useBeforePhysicsStep, type RapierRigidBody } from '@react-three/rapier'
import type { createHitSound } from './createHitSound'

type ImpactSoundOptions = {
    minImpact: number // speed lost in the hit, softer hits stay silent
    cooldownMs: number
    pitch?: number
    pitchVariation?: number
    // Makes harder hits louder: minVolume at minImpact, up to maxVolume at maxImpact
    loudness?: { minVolume: number; maxVolume: number; maxImpact: number }
    ignoreVertical?: boolean
}

function useImpactSound(
    body: RefObject<RapierRigidBody | null>,
    playSound: ReturnType<typeof createHitSound>,
    { minImpact, cooldownMs, pitch = 1, pitchVariation = 0, loudness, ignoreVertical = false }: ImpactSoundOptions
) {
    const velocityBefore = useRef<{ x: number; y: number; z: number } | null>(null)
    const lastHitTime = useRef(-Infinity)

    useBeforePhysicsStep(() => {
        if (!body.current) return
        const { x, y, z } = body.current.linvel()
        velocityBefore.current = { x, y, z }
    })

    // The sudden change in velocity tells how hard the hit was, so rolling, scraping and settling stay silent
    return () => {
        const velocity = body.current?.linvel()
        const before = velocityBefore.current
        if (!velocity || !before) return

        const impact = Math.hypot(
            velocity.x - before.x,
            ignoreVertical ? 0 : velocity.y - before.y,
            velocity.z - before.z
        )
        const now = performance.now()
        if (impact < minImpact || now - lastHitTime.current < cooldownMs) return

        lastHitTime.current = now
        const variation = 1 + (Math.random() * 2 - 1) * pitchVariation
        const volume = loudness
            ? THREE.MathUtils.mapLinear(Math.min(impact, loudness.maxImpact), minImpact, loudness.maxImpact, loudness.minVolume, loudness.maxVolume)
            : 1
        playSound(pitch * variation, volume)
    }
}

export default useImpactSound
