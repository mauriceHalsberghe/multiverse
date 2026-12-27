import { useKeyboardControls } from '@react-three/drei'
import { useGameStore } from '../../store/useGameStore'
import { useUIStore } from '../../store/useUIStore'

type VehicleControl = 'forward' | 'back' | 'left' | 'right'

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


    return () => {

        if (!started) {
            return { throttle: 0, steer: 0 }
        }

        if (gameMode !== 'explore') {
            return { throttle: 0, steer: 0 }
        }

        if (controlsOpen || mapOpen) {
            return { throttle: 0, steer: 0 }
        }

        const controls = getControls()
        const keyboardThrottle = Number(controls.forward) - Number(controls.back)
        const keyboardSteer = Number(controls.left) - Number(controls.right)

        return {
            throttle: keyboardThrottle || joystickInput.y,
            steer: keyboardSteer || -joystickInput.x,
        }
    }
}

export default useVehicleControls
