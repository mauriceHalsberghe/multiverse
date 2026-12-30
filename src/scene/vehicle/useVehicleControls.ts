import { useKeyboardControls } from '@react-three/drei'
import { useGameStore } from '../../store/useGameStore'
import { useUIStore } from '../../store/useUIStore'

type VehicleControl = 'forward' | 'back' | 'left' | 'right' | 'boost'

const joystickInput = { x: 0, y: 0 }

export function setJoystickInput(x: number | null, y: number | null) {
    joystickInput.x = x ?? 0
    joystickInput.y = y ?? 0
}

function useVehicleControls() {
    const [, getControls] = useKeyboardControls<VehicleControl>()

    const started = useGameStore((state) => state.started)
    const gameMode = useGameStore((state) => state.gameMode)
    const controlsOpen = useGameStore((state) => state.controlsOpen)
    const mapOpen = useUIStore((state) => state.mapOpen)
    const menuOpen = useUIStore((state) => state.menuOpen)


    return () => {

        if (!started) {
            return { throttle: 0, steer: 0, boost: false }
        }

        if (gameMode !== 'explore') {
            return { throttle: 0, steer: 0, boost: false }
        }

        if (controlsOpen || mapOpen || menuOpen) {
            return { throttle: 0, steer: 0, boost: false }
        }

        const controls = getControls()
        const keyboardThrottle = Number(controls.forward) - Number(controls.back)
        const keyboardSteer = Number(controls.left) - Number(controls.right)

        const throttle = keyboardThrottle || joystickInput.y

        return {
            throttle,
            steer: keyboardSteer || -joystickInput.x,
            boost: controls.boost && throttle > 0,
        }
    }
}

export default useVehicleControls
