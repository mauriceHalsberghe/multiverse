import { useGameStore } from '../store/useGameStore'
import { useTransitionStore } from '../store/useTransitionStore'

const SCREAM_VOLUME = 0.4
const scream = new Audio('/audio/effects/wilhelm_scream.mp3')
scream.preload = 'auto'
scream.volume = SCREAM_VOLUME

// onRespawn runs while the screen is black
export function killPlayer(onRespawn?: () => void) {
    const { gameMode, playerState, setPlayerState } = useGameStore.getState()
    if (gameMode !== 'explore' || playerState !== 'alive') return
    if (useTransitionStore.getState().active) return

    setPlayerState('dead')
    scream.currentTime = 0
    scream.play().catch(() => {})
    useTransitionStore.getState().play(() => {
        setPlayerState('respawning')
        onRespawn?.()
    })
}
