import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const DEFAULT_VIEW_OFFSET: readonly [number, number, number] = [0, 20, 14]
const DEFAULT_LOOK_OFFSET: readonly [number, number, number] = [0, 0, -0.5]
const UP = new THREE.Vector3(0, 1, 0)

const toPosition = new THREE.Vector3()
const toLook = new THREE.Vector3()
const lookMatrix = new THREE.Matrix4()

function useMinigameCamera(
    enabled: boolean,
    objectRef: RefObject<THREE.Object3D | null>,
    closing: boolean,
    onClosed: () => void,
    viewOffset: readonly [number, number, number] = DEFAULT_VIEW_OFFSET,
    externalControlsEnabled = false,
    lookOffset: readonly [number, number, number] = DEFAULT_LOOK_OFFSET,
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

        const object = objectRef.current
        if (!object) return

        if (!start.current) {
            start.current = {
                position: camera.position.clone(),
                quaternion: camera.quaternion.clone(),
            }
        }

        if (closing) {
            if (!externalControlsEnabled) {
                camera.position.copy(start.current.position)
                camera.quaternion.copy(start.current.quaternion)
            }

            if (!closedFired.current) {
                closedFired.current = true
                onClosed()
            }
            return
        }

        if (externalControlsEnabled) return

        object.updateWorldMatrix(true, false)
        toPosition.set(...viewOffset)
        object.localToWorld(toPosition)
        toLook.set(...lookOffset)
        object.localToWorld(toLook)

        camera.position.copy(toPosition)
        lookMatrix.lookAt(toPosition, toLook, UP)
        camera.quaternion.setFromRotationMatrix(lookMatrix)
    })
}

export default useMinigameCamera