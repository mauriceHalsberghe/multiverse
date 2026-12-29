import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { CAMERA_BLOCKER_NAME } from '../../utils/collisionGroups'
import { useRapier, type RapierRigidBody } from '@react-three/rapier'

const CAMERA_OFFSET = new THREE.Vector3(0, 20, -35)
const CAMERA_LOOK_AHEAD = 15
const CAMERA_LOOK_HEIGHT = 2.5
const CAMERA_SMOOTHING = 5
const CAMERA_SNAP_DISTANCE = 100
const CAMERA_RADIUS = 1 
const CAMERA_CAST_HEIGHT = 3
const CAMERA_RETURN_SPEED = 3 
const cameraTarget = new THREE.Vector3()
const cameraLookTarget = new THREE.Vector3()
const targetPosition = new THREE.Vector3()
const cameraPosition = new THREE.Vector3()
const cameraOffset = new THREE.Vector3()
const up = new THREE.Vector3(0, 1, 0)
const forward = new THREE.Vector3()
const rotation = new THREE.Quaternion()
const cameraRotation = new THREE.Quaternion()
const castOrigin = new THREE.Vector3()
const castPath = new THREE.Vector3()
const NO_ROTATION = { x: 0, y: 0, z: 0, w: 1 }

function useFollowCamera(enabled: boolean, body: RefObject<RapierRigidBody>) {
    const initializeCamera = useRef(true)
    const reach = useRef(1) 
    const { world, rapier, rigidBodyStates } = useRapier()
    const cameraShape = useMemo(() => new rapier.Ball(CAMERA_RADIUS), [rapier])

    useFrame((state, dt) => {
        if (!enabled) {
            initializeCamera.current = true
            return
        }

        const rb = body.current
        if (!rb) return

        const position = rb.translation()
        targetPosition.set(position.x, position.y, position.z)

        const r = rb.rotation()
        rotation.set(r.x, r.y, r.z, r.w)
        if (initializeCamera.current || cameraTarget.distanceTo(targetPosition) > CAMERA_SNAP_DISTANCE) {
            cameraTarget.copy(targetPosition)
            cameraRotation.copy(rotation)
            reach.current = 1
            initializeCamera.current = false
        } else {
            const smoothing = 1 - Math.exp(-CAMERA_SMOOTHING * dt)
            cameraTarget.lerp(targetPosition, smoothing)
            cameraRotation.slerp(rotation, smoothing)
        }

        up.set(0, 1, 0)
        cameraOffset.copy(CAMERA_OFFSET).applyQuaternion(cameraRotation)
        cameraPosition.copy(cameraTarget).add(cameraOffset)
        forward.set(0, 0, 1).applyQuaternion(cameraRotation)
        forward.y = 0
        forward.normalize()
        cameraLookTarget
            .copy(cameraTarget)
            .addScaledVector(forward, CAMERA_LOOK_AHEAD)
            .addScaledVector(up, CAMERA_LOOK_HEIGHT)

        castOrigin.copy(targetPosition).addScaledVector(up, CAMERA_CAST_HEIGHT)
        castPath.copy(cameraPosition).sub(castOrigin)
        const hit = world.castShape(
            castOrigin,
            NO_ROTATION,
            castPath,
            cameraShape,
            0,
            1,
            false,
            undefined,
            undefined,
            undefined,
            undefined,
            (collider) => {
                const parent = collider.parent()
                return !!parent && rigidBodyStates.get(parent.handle)?.object.name === CAMERA_BLOCKER_NAME
            }
        )
        const maxReach = hit ? Math.max(hit.time_of_impact, 0.01) : 1

        const easedReach = THREE.MathUtils.damp(reach.current, 1, CAMERA_RETURN_SPEED, dt)
        reach.current = Math.min(easedReach, maxReach)

        cameraPosition.copy(castOrigin).addScaledVector(castPath, reach.current)
        cameraLookTarget.sub(targetPosition).multiplyScalar(reach.current).add(targetPosition)

        state.camera.up.copy(up)
        state.camera.position.copy(cameraPosition)
        state.camera.lookAt(cameraLookTarget)
    })
}

export default useFollowCamera
