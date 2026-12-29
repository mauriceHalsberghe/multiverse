import { useEffect } from 'react'
import { useGameStore } from '../../store/useGameStore'

export function useBlockShortcuts() {
    const started = useGameStore((state) => state.started)

    useEffect(() => {
        if (!started) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() === 'r') return 
            if (event.ctrlKey || event.metaKey) event.preventDefault()
        }

        window.addEventListener('keydown', onKeyDown, { capture: true })
        return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
    }, [started])
}
