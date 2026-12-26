import { useEffect, useState } from 'react'
import type { IntersectionEnterPayload, IntersectionExitPayload } from '@react-three/rapier'
import { useGameStore } from '../store/useGameStore'
import { selectActiveInteract, useUIStore } from '../store/useUIStore'
import { isPlayer } from './isPlayer'

type InteractableOptions = {
    id: string
    promptDesktop: string
    promptMobile: string
    // Text on the mobile interact button
    buttonLabel: string
    // Set to false while there is nothing to do here, even if the player is in the zone
    enabled?: boolean
    onInteract: () => void
    onEnter?: () => void
}

// Makes a sensor collider interactable with E or the mobile button.
// Spread sensorProps on the collider and render prompt in a PoiLabel when it isn't null.
// In overlapping zones only the active one gets a prompt, so the label always matches what E does.
export function useInteractable({
    id,
    promptDesktop,
    promptMobile,
    buttonLabel,
    enabled = true,
    onInteract,
    onEnter,
}: InteractableOptions) {
    const [nearby, setNearby] = useState(false)
    const isMobile = useUIStore((s) => s.isMobile)
    const isActive = useUIStore((s) => selectActiveInteract(s)?.id === id)
    const exploring = useGameStore((s) => s.gameMode === 'explore')

    const available = nearby && enabled

    // Removing is separate from setting, so a changed label or action keeps its place in the list
    useEffect(() => {
        if (!available) return
        return () => useUIStore.getState().removeInteractable(id)
    }, [available, id])

    useEffect(() => {
        if (!available) return
        useUIStore.getState().setInteractable({ id, label: buttonLabel, action: onInteract })
    }, [available, id, buttonLabel, onInteract])

    const sensorProps = {
        sensor: true,
        onIntersectionEnter: (payload: IntersectionEnterPayload) => {
            if (!isPlayer(payload)) return
            setNearby(true)
            onEnter?.()
        },
        onIntersectionExit: (payload: IntersectionExitPayload) => {
            if (isPlayer(payload)) setNearby(false)
        },
    }

    const showPrompt = available && isActive && exploring
    const prompt = showPrompt ? (isMobile ? promptMobile : promptDesktop) : null

    return { prompt, sensorProps }
}
