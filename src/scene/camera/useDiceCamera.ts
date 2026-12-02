import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const VIEW_OFFSET = new THREE.Vector3(0, 20, 14)
const LOOK_OFFSET = new THREE.Vector3(0, 0, -0.5)
const UP = new THREE.Vector3(0, 1, 0)

const toPosition = new THREE.Vector3()
const toLook = new THREE.Vector3()
const lookMatrix = new THREE.Matrix4()

function useDiceCamera(
    enabled: boolean,
    trayRef: RefObject<THREE.Object3D | null>,
    closing: boolean,
    onClosed: () => void,
) {

    const start = useRef<{ position: THREE.Vector3; quaternion: THREE.Quaternion } | null>(null)
    const closedFired = useRef(false)

    useFrame((state) => {
        const camera = state.camera

        if (!enabled) {
            start.current = null
            closedFired.current = false
            return
        }

        const tray = trayRef.current
        if (!tray) return

        if (!start.current) {
            start.current = {
                position: camera.position.clone(),
                quaternion: camera.quaternion.clone(),
            }
        }

        if (closing) {
            camera.position.copy(start.current.position)
            camera.quaternion.copy(start.current.quaternion)

            if (!closedFired.current) {
                closedFired.current = true
                onClosed()
            }
            return
        }

        tray.updateWorldMatrix(true, false)
        toPosition.copy(VIEW_OFFSET)
        tray.localToWorld(toPosition)
        toLook.copy(LOOK_OFFSET)
        tray.localToWorld(toLook)

        camera.position.copy(toPosition)
        lookMatrix.lookAt(toPosition, toLook, UP)
        camera.quaternion.setFromRotationMatrix(lookMatrix)
    })
}

export default useDiceCamera