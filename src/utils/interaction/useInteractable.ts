import { useEffect, useState } from 'react'
import type { IntersectionEnterPayload, IntersectionExitPayload } from '@react-three/rapier'
import { selectActiveInteract, useUIStore } from '../../store/useUIStore'
import { useGameStore } from '../../store/useGameStore'
import { isPlayer } from '../player/isPlayer'

type InteractableOptions = {
    id: string
    promptDesktop: string
    promptMobile: string
    buttonLabel: string
    enabled?: boolean
    onInteract: () => void
    onEnter?: () => void
}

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
